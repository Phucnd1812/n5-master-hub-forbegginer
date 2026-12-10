import {HAS_HAN, HAS_JAPANESE, IS_KANA, fold, hiragana, plain} from './text.js';
import {createSearchClient} from './search-client.js';
import {directionFor,localTranslation,looksLikeSentence} from '../translation/rules.js';
import {acceptsAutomatic,splitDocument} from '../translation/document.js';
import {escapeResult as esc, sentenceHeader, sentenceReading, readingDifferences} from './result-ui.js';
import {readAnnotations,saveAnnotations} from '../ui/reading.js';
import {loadingMarkup} from '../ui/loading.js';
import {getMode} from '../translation/client.js';
import {readReports,writeReports,buildReport,exportReports,mountQualityReport} from '../ui/quality-report.js';
import {collocationsFor} from './context-senses.js';
import {bindSheetGesture} from '../ui/sheet-gesture.js';
import {verifiedRuby} from '../ui/furigana.js';

const TYPES = {vocab:'Từ vựng', kanji:'Kanji', grammar:'Ngữ pháp', lesson:'Giáo trình'};
const MATCH_LABELS = {
  exact:'Khớp chính xác', alternate:'Cách viết khác đã đối chiếu', inflection:'Dạng tạo theo quy tắc',
  prefix:'Khớp đầu từ', partial:'Khớp một phần', inferred:'Suy luận từ ngữ cảnh',
  grammar:'Ngữ pháp gợi ý', fuzzy:'Gợi ý gần đúng',
};
const CHUNK = 14;
const DIALOG_RESULTS = 6;
const LOOKUP_DELAY = 240;
const RESULT_CAP = 300;
const GROUP_LABELS = {
  I:'Động từ nhóm I (godan)', II:'Động từ nhóm II (ichidan)', III:'Động từ nhóm III (bất quy tắc)',
  i:'Tính từ い', na:'Tính từ な',
};
const BASIC_VERB_FORMS = ['masu','te','past','negative'];
const KNOWLEDGE_TABS = [['overview','Tổng hợp'],['vocab','Từ vựng'],['grammar','Ngữ pháp'],['particles','Trợ từ'],
  ['checker','Kiểm tra câu'],['expression','Cách diễn đạt'],['detail','Phân tích chi tiết']];

function button(action, value, label, attributes = '') {
  return `<button type="button" data-lookup="${action}" data-value="${esc(value)}" ${attributes}>${label}</button>`;
}

function list(values) {
  return `<ul>${values.map(value => `<li>${esc(value)}</li>`).join('')}</ul>`;
}

function labelLine(name, value) {
  return value ? `<p><strong>${name}</strong> ${esc(value)}</p>` : '';
}

function highlighted(value, query) {
  const text = String(value ?? '');
  if (!query || query.length > text.length + 2) return esc(text);
  const normalize = HAS_JAPANESE.test(query) ? hiragana : fold;
  const haystack = normalize(text);
  const needle = normalize(query);
  const match = needle && haystack.length === text.length ? haystack.indexOf(needle) : -1;
  if (match < 0) return esc(text);
  return esc(text.slice(0, match)) + '<mark>' + esc(text.slice(match, match + needle.length)) + '</mark>' +
    esc(text.slice(match + needle.length));
}

function japanese(value, reading, showReading, query) {
  const text = highlighted(value,query);
  return `<span lang="ja" class="n5-lookup-jp">${showReading && IS_KANA.test(reading) && HAS_HAN.test(value)
    ? `<ruby>${text}<rt>${highlighted(reading,query)}</rt></ruby>` : text}</span>`;
}

function tokenClass(part) {
  if (part.kind === 'function') return 'particle';
  if (/Tính từ/i.test(part.pos || '') || ['i','na'].includes(part.lemma?.group)) return 'adjective';
  if (/Động từ/i.test(part.pos || '') || /^(I|II|III)$/.test(part.lemma?.group || '')) return 'verb';
  if (/Danh từ/i.test(part.pos || '')) return 'noun';
  return 'word';
}

function pendingLookup(query) {
  return `<div class="n5-lookup">
    <h1>Kết quả cho “${esc(query)}”</h1>
    ${loadingMarkup('Đang tra cứu…')}
  </div>`;
}

export function createLookupUI(app) {
  const settings = readAnnotations();
  document.addEventListener('n5-annotations',event=>Object.assign(settings,event.detail));
  const workerURL = new URL('./search-worker.js', import.meta.url);
  workerURL.search = new URL(import.meta.url).search;
  let guides;
  let guideById;
  let grammarModule;
  let grammarView;
  let translationView;
  let translationModule;
  let client;
  let revision;
  let serial = 0;
  let searchController;
  let rendered = null;
  let limits = {};
  let activeArea;
  let dialog;
  let previousFocus;
  let resizeDetailSheet;
  let resetSheetGesture;
  let frames = [];
  let composing = false;
  let dialogTimer;
  let nextTabsId = 0;
  let previewRequest, previewModel;
  const workspaceModels=new WeakMap();

  let catalog;
  const getCatalog = () => catalog ??= import('./dictionary-catalog.js').then(module=>module.getDictionaryCatalog()).catch(()=>null);
  const studyLabel = entry => entry.studySource || (entry.dictionaryLevel ? entry.dictionaryLevel+' tham khảo' :
    entry.catalog || entry.kanjiInfo ? 'Từ điển mở rộng' : '');
  const englishReference = entry => entry.referenceMeanings?.length ?
    '<p class="n5-lookup-meta">Tham chiếu tiếng Anh · <span lang="en">'+esc(entry.referenceMeanings.join(' · '))+'</span></p>' : '';

  const getGuides = () => guides ??= import('./grammar-data.js').then(module => guideById = module.GRAMMAR_BY_ID);
  const grammarTitle = id => grammarModule?.grammarName(id) || guideById?.get(id)?.title ||
    (frames.at(-1)?.model || rendered?.model)?.results.find(entry => entry.type === 'grammar' && entry.id === id)?.title ||
    plain(app.item('grammar',id)?.title) || 'Ngữ pháp liên quan';
  const rubric = (value, reading, query) => japanese(value, reading, settings.furigana, query);
  const savePersonalButton=entry=>detailButton('save-personal',JSON.stringify(entry),'Lưu vào từ điển cá nhân');

  function getClient() {
    const current = app.dictionaryRevision();
    if (!client || current !== revision) {
      client?.close();
      client = createSearchClient(app.sources(), workerURL);
      revision = current;
    }
    return client;
  }

  function resultCard(entry, query, action = entry.type) {
    const {type, id, title, reading, romaji, description, location, source} = entry;
    return `<article class="n5-lookup-card n5-result-card" data-result-tone="${type}" ${action==='homophone-entry' ? 'data-homophone-id="'+esc(id)+'"' : 'data-result-type="'+type+'" data-result-id="'+esc(id)+'"'}>
      <h3>${button(action,id,type === 'lesson' ? highlighted(title,query) : rubric(title,reading,query), 'class="n5-lookup-title"')}</h3>
      ${settings.furigana && reading && reading !== title ? `<p class="n5-lookup-meta" lang="ja">${highlighted(reading,query)}</p>` : ''}
      ${settings.roman && romaji ? `<p class="n5-lookup-meta">${highlighted(romaji,query)}</p>` : ''}
      ${description ? `<p class="n5-result-meaning">${highlighted(description,query)}</p>` :
        type==='vocab'?'<p class="n5-lookup-meta">Chưa có nghĩa tiếng Việt trong mục này.</p>':''}
      ${entry.pos || entry.group ? `<p class="n5-lookup-meta">${esc(entry.pos || GROUP_LABELS[entry.group])}</p>` : ''}
      ${!description ? englishReference(entry) : ''}
      ${studyLabel(entry) || source || location ? '<div class="n5-lookup-meta">' + esc(studyLabel(entry) || source || location) + '</div>' : ''}
      ${entry.match ? '<small class="n5-lookup-meta" data-match="' + entry.match + '">' + MATCH_LABELS[entry.match] + '</small>' : ''}
    </article>`;
  }

  function mountTranslation(container,text,analysis,submitted,automatic=true) {
    const slot=container.querySelector('[data-n5-translation-slot]');
    if (!slot) return;
    if (submitted) slot.dataset.translationSubmitted='true';
    if (slot.dataset.translationMounted) {
      if (submitted && translationView?.submit(slot)) delete slot.dataset.translationSubmitted;
      return;
    }
    slot.dataset.translationMounted='true';
    getTranslationView().then(view=>{
      if (slot.isConnected && (container!==activeArea || app.current(text))) {
        const sentence=slot.closest('[data-result-sentence]');
        const commit=slot.dataset.translationSubmitted==='true';
        delete slot.dataset.translationSubmitted;
        view.inline(slot,{text,analysis,submitted:commit,settings,automatic,technical:(reading,sections)=>{
          sentence.querySelector('[data-result-reading-detail]').innerHTML=readingDifferences(reading);
          for (const [key,html] of Object.entries(sections)) {
            sentence.querySelector('[data-result-ai-'+key+']').innerHTML=html;
          }
        }});
      } else {
        delete slot.dataset.translationMounted;
      }
    }).catch(()=>{delete slot.dataset.translationMounted;});
  }

  function getTranslationView() {
    return translationModule ??= import('../translation/view.js').then(({createTranslationView})=>translationView=createTranslationView({
      analyze:async (text,signal)=>(await getClient().search(text,{signal,limit:1}))?.analysis,
      send:app.translateAI,account:app.translationAccount,audio:app.audio,openAnalysis:(text,origin)=>
        openDetail('dialog-search',text,origin,{translationAllowed:false}),open:(text,direction)=>{
        closeDetail();app.openTranslation(text,direction);
      },check:(text,origin)=>openDetail('checker',text,origin,{sentence:text}),
      addCard:analysis=>{
        closeDetail();
        app.addCard({title:analysis.japanese,reading:analysis.readings,description:analysis.translation,
          pos:'Câu mẫu',source:'N5 Master Hub'});
      },
    })).catch(error=>{translationModule=undefined;throw error;});
  }

  function knowledgeTabs(label,tabs,selected) {
    const id='n5-knowledge-'+ ++nextTabsId;
    return `<div data-n5-knowledge-tabs>
      <div class="n5-result-tabs" role="tablist" aria-label="${label}">${tabs.map(([key,title])=>
        `<button type="button" class="n5-lookup-chip" role="tab" id="${id}-${key}" aria-controls="${id}-${key}-panel"
          aria-selected="${key===selected}" tabindex="${key===selected?0:-1}" data-result-tab="${key}">${title}</button>`).join('')}</div>
      ${tabs.map(([key,,content])=>`<div class="n5-result-tabpanel" role="tabpanel" tabindex="0" data-result-panel="${key}"
        id="${id}-${key}-panel" aria-labelledby="${id}-${key}" ${key===selected?'':'hidden'}>${content}</div>`).join('')}
    </div>`;
  }

  function sentencePanel(analysis,query,selected='overview',expanded=false,workspace=false) {
    const parts=analysis?.parts || [];
    const term=(part,index)=>{
      if (!part.lemma && !part.grammar) return '<span lang="ja">'+esc(part.text || part.jp)+'</span>';
      const ambiguous=part.alternatives?.some(option=>option.lemma.jp===part.lemma?.jp && option.lemma.kana!==part.lemma?.kana);
      const display=(workspace || settings.furigana) && !ambiguous?verifiedRuby(part.jp,part.kana,settings.furigana):esc(part.jp);
      return button('part',index,'<span lang="ja">'+display+'</span>',
        'class="n5-token '+tokenClass(part)+'" aria-label="'+esc(part.jp)+'"');
    };
    const phrases=(analysis?.phrases || []).map(({label,indices,tentative,gloss})=>
      '<div class="n5-insight-phrase"><div><strong>'+esc(label)+'</strong>'+(tentative?'<small>Tùy ngữ cảnh</small>':'')+
      '</div><div>'+indices.map(index=>term(parts[index],index)).join('')+
      (gloss?'<p>'+esc(gloss)+'</p>':'')+'</div></div>').join('');
    const grammarIds=analysis?.grammar || [];
    const patterns=(analysis?.patterns || []).reduce((map,pattern)=>map.set(pattern.id,pattern.indices),new Map());
    const patternIds=[...patterns.keys(),...grammarIds.filter(id=>!patterns.has(id))];
    const grammar=grammarIds.map(key=>detailButton('grammar',key,grammarTitle(key))).join('');
    const grammarShortcuts=grammarIds.length?'<div class="n5-context-path"><h3>Ngữ pháp trong câu</h3><div class="n5-lookup-actions">'+
      patternIds.slice(0,4).map(key=>{
        const indices=patterns.get(key);
        const match=indices?.map((index,i)=>(i && index>indices[i-1]+1?'…':'')+parts[index].jp).join('');
        return button('open-grammar',key,esc(grammarTitle(key))+
          (match?' <span class="n5-pattern-match" lang="ja">'+esc(match)+'</span>':''),'class="n5-lookup-chip"');
      }).join('')+'</div></div>':'';
    const forms=parts.map((part,index)=>part.form ?
      '<div>'+formSummary(part.form)+detailButton('part',index,'Xem từng bước chia')+'</div>':'').join('');
    const vocabulary=parts.map((part,index)=>part.kind==='word'?
      '<div class="n5-insight-word">'+term(part,index)+'<div>'+labelLine('',part.vi || 'Chưa có nghĩa tiếng Việt trong kho.')+
      (part.sense?labelLine('Cụm dùng theo ngữ cảnh',part.sense.phrase):'')+
      (workspace && part.lemma?'<div class="n5-lookup-actions">'+savePersonalButton({kind:'vocab',sourceId:part.lemma.id,
        title:part.lemma.jp,reading:part.lemma.kana,meaning:part.lemma.vi,source:'Không gian học câu'})+'</div>':'')+
      '</div></div>':'').join('');
    const details=parts.map((part,index)=>part.kind==='punct'?'':part.kind==='unknown'?
      '<div class="n5-lookup-term"><span lang="ja">'+esc(part.text)+'</span><p>Chưa nhận diện</p></div>':
      '<div class="n5-lookup-term">'+term(part,index)+'<div>'+labelLine('Vai trò',part.role)+
      labelLine('Cấu trúc',part.ending)+labelLine('Dạng chia',part.form?.label)+
      (part.alternatives?.length?detailButton('part',index,'Xem cách phân tích khác'):'')+'</div></div>').join('');
    const clauses=(analysis?.clauses || []).map(({text,label})=>'<li><strong>'+esc(label)+'</strong> '+
      '<span lang="ja" data-n5-tappable tabindex="0">'+esc(text)+'</span></li>').join('');
    const overview=phrases?'<div class="n5-lookup-phrases"><h3>Phân tích cụm từ</h3>'+phrases+'</div>':(parts.length?
      '<div class="n5-lookup-terms">'+parts.map(term).join('')+'</div>':'');
    const mainForm=parts.findLast(part=>part.form);
    const quickForm=mainForm ? formSummary(mainForm.form) +
      detailButton('part',parts.indexOf(mainForm),'Xem từng bước chia') : '';
    const particles=parts.flatMap((part,index)=>part.kind==='function' && part.role?
      ['<li>'+term(part,index)+'<p>'+esc(part.vi || part.role)+'</p>'+detailButton('learn-particle',part.jp,'Luyện '+part.jp)+'</li>']:[]);
    const sentence=analysis?.japanese || query;
    const japanese=HAS_JAPANESE.test(sentence);
    const sections={
      overview:overview+(quickForm?'<section class="n5-insight-forms"><h3>Từ gốc và dạng chia</h3>'+quickForm+'</section>':'')+
        grammarShortcuts+'<div data-result-ai-overview></div>',
      vocab:'<div class="n5-insight-lexicon">'+vocabulary+'</div><div data-result-ai-vocab></div>',
      grammar:(grammar?'<div class="n5-lookup-actions">'+grammar+'</div>':'')+
        '<div class="n5-result-knowledge-grid">'+forms+'</div><div data-result-ai-grammar></div>',
      particles:(particles.length?'<ul class="n5-particle-roles">'+particles.join('')+'</ul>':
        '<p>Chưa nhận diện được vai trò trợ từ trong câu này.</p>')+detailButton('particle-studio','','Luyện trợ từ'),
      checker:japanese?'<div data-workspace-checker="'+esc(sentence)+'"></div>':'<p>Nhập một câu tiếng Nhật để kiểm tra.</p>',
      expression:japanese?'<div data-workspace-expression></div>'+detailButton('grammar','compare:register','Cách nói lịch sự và thông thường'):
        '<p>Nhập một câu tiếng Nhật để đối chiếu cách diễn đạt.</p>',
      detail:(analysis?.notes || []).map(note=>'<p class="n5-result-note">'+esc(note)+'</p>').join('')+
        '<div data-result-reading-detail>'+readingDifferences(sentenceReading(query,analysis))+'</div>'+
        '<details class="n5-insight-detail" data-insight-detail'+(expanded?' open':'')+'><summary>Cấu trúc và vai trò từng từ</summary>'+
        (clauses?'<section><h3>Các mệnh đề nhận diện được</h3><ol>'+clauses+'</ol></section>':'')+details+'</details>'+
        '<div data-result-ai-detail></div>',
    };
    return `<section class="n5-result-composite n5-insight" data-lookup-analysis data-result-sentence="${esc(query)}" data-sentence-workspace>
      <div data-n5-translation-slot>${sentenceHeader(sentenceReading(query,analysis),settings)}</div>
      <div class="n5-lookup-actions">${workspace?detailButton('workspace-save','','Lưu câu vào từ điển cá nhân')+
        detailButton('workspace-card','','Tạo Flashcard'):
        detailButton('open-workspace',query,'Mở không gian học câu')}</div>
      <section class="n5-result-surface n5-result-knowledge">
        ${knowledgeTabs('Kiến thức liên quan',KNOWLEDGE_TABS.map(([key,label])=>[key,label,sections[key]]),selected)}
      </section>
    </section>`;
  }

  function selectKnowledge(tab,focus=false) {
    const tabs=tab.closest('[data-n5-knowledge-tabs]');
    for (const item of tabs.querySelectorAll('[data-result-tab]')) {
      item.setAttribute('aria-selected',String(item===tab));
      item.tabIndex=item===tab?0:-1;
    }
    for (const panel of tabs.querySelectorAll('[data-result-panel]')) {
      panel.hidden=panel.dataset.resultPanel!==tab.dataset.resultTab;
      if (!panel.hidden) activateWorkspacePanel(panel);
    }
    if (focus) tab.focus({preventScroll:true});
  }

  function activateWorkspacePanel(panel) {
    const checker=panel.querySelector('[data-workspace-checker]');
    const expression=panel.querySelector('[data-workspace-expression]');
    if (checker && !checker.hasChildNodes()) {
      checker.textContent='Đang mở bộ kiểm tra câu…';
      import('../learning/checker-view.js').then(({mountGrammarChecker})=>{
        if (!checker.isConnected) return;
        mountGrammarChecker(checker,{sentence:checker.dataset.workspaceChecker},learningHooks());
      }).catch(()=>{checker.textContent='Chưa mở được bộ kiểm tra câu.';});
    }
    if (expression && !expression.hasChildNodes()) {
      const model=workspaceModels.get(panel.closest('[data-n5-workspace]')) ||
        (dialog?.contains(panel)?frames.at(-1)?.model:rendered?.model);
      expression.textContent='Đang đối chiếu cách diễn đạt…';
      import('./sentence-register.js').then(({equivalentRegister})=>{
        if (!expression.isConnected) return;
        const suggestion=equivalentRegister(model?.analysis);
        expression.innerHTML=suggestion?'<p>'+esc(suggestion.label)+'</p><p lang="ja">'+esc(suggestion.text)+'</p>'+
          detailButton('dialog-search',suggestion.text,'Phân tích cách nói này'):
          '<p>Chưa đủ căn cứ để đề xuất câu tương đương. Có thể xem quy tắc và ví dụ bên dưới.</p>';
      }).catch(()=>{expression.textContent='Chưa mở được phần diễn đạt.';});
    }
  }

  function learningHooks() {
    return {open:(type,id,payload)=>openDetail(type,id,document.activeElement,payload),
      mistake:app.mistake, audio:app.audio, lessonFor:id=>app.item('grammar',id)?.lesson,
      check:(sentence,options)=>getClient().check(sentence,options)};
  }

  function mountSentenceWorkspace(root,{sentence=''}={}) {
    root.innerHTML=`<header class="n5-learning-header"><h1>Không gian học câu</h1></header>
      <form class="n5-workspace-form"><label for="n5SentenceText">Câu hoặc đoạn văn</label>
        <textarea id="n5SentenceText" name="sentence" rows="4" maxlength="3000" spellcheck="false"></textarea>
        <div class="n5-lookup-actions"><button class="n5-lookup-chip n5-workspace-primary" type="submit">Phân tích</button>
          ${detailButton('workspace-translate','','Dịch')}${detailButton('workspace-listen','','Nghe')}
          ${detailButton('workspace-clear','','Xóa')}
          ${button('workspace-reading','','Furigana',`class="n5-lookup-chip" aria-pressed="${settings.furigana}"`)}
        </div><div class="n5-workspace-examples"></div></form>
      <p class="n5-result-note" role="status" data-workspace-status></p><span data-usagi-slot="thinking"></span><div data-workspace-results></div>`;
    const form=root.querySelector('form');
    const input=form.elements.sentence;
    const results=root.querySelector('[data-workspace-results]');
    const status=root.querySelector('[data-workspace-status]');
    let request, query='', analyzed, initialSeedPending=Boolean(sentence);
    input.value=sentence;
    function examples() {
      const history=app.recent().filter(text=>text.length>5).slice(0,3);
      form.querySelector('.n5-workspace-examples').innerHTML='<details><summary>Ví dụ và tra cứu gần đây</summary><div class="n5-lookup-actions">'+
        [...new Set(['本を読みました。','駅で切符を買いました。',...history])].map(text=>detailButton('workspace-example',text,text)).join('')+'</div></details>';
    }
    examples();
    function selectedTab() { return results.querySelector('[data-result-tab][aria-selected=true]')?.dataset.resultTab; }
    async function run(submitted) {
      initialSeedPending=false;
      const text=input.value.trim();
      if (!text) { input.focus(); return; }
      if (text===query) {
        mountTranslation(results,text,analyzed,submitted,false);
        return;
      }
      request?.abort();
      translationView?.cancelScope(results);
      const current=new AbortController();
      request=current;
      status.textContent='Đang phân tích…';
      results.setAttribute('aria-busy','true');
      const finishThinking=window.n5Usagi?.thinking(root.querySelector('[data-usagi-slot=thinking]'),current.signal);
      try {
        const lead=splitDocument(text)[0]?.text || text;
        const model=await getClient().search(lead,{signal:current.signal,limit:14});
        if (current.signal.aborted) return;
        analyzed=model?.analysis;
        query=text;
        workspaceModels.set(root,model);
        results.innerHTML=sentencePanel(analyzed,text,selectedTab(),false,true);
        results.querySelectorAll('[data-result-panel]:not([hidden])').forEach(activateWorkspacePanel);
        mountTranslation(results,text,analyzed,submitted,false);
        status.textContent=lead!==text?'Phần kiến thức phân tích câu đầu. Phần dịch dùng toàn bộ văn bản.':'';
        (app.recordQuery || app.remember)(text);
        examples();
      } catch {
        if (!current.signal.aborted) status.textContent='Chưa phân tích được câu. Hãy thử lại.';
      } finally {
        finishThinking?.();
        if (request===current) results.removeAttribute('aria-busy');
      }
    }
    form.addEventListener('submit',event=>{event.preventDefault();void run(false);});
    input.addEventListener('input',()=>{
      request?.abort();
      translationView?.cancelScope(results);
      status.textContent='';
      results.removeAttribute('aria-busy');
    });
    root.addEventListener('click',event=>{
      const tab=event.target.closest('[data-result-tab]');
      if (tab) {selectKnowledge(tab);return;}
      const control=event.target.closest('button[data-lookup]');
      if (!control) return;
      const {lookup:action,value}=control.dataset;
      switch (action) {
        case 'workspace-translate': void run(true); break;
        case 'workspace-listen': if (input.value.trim()) app.audio(input.value.trim()===query?(analyzed?.japanese || query):input.value.trim()); break;
        case 'workspace-reading':
          toggleDisplay('furigana');
          results.querySelectorAll('rt').forEach(node=>{node.hidden=!settings.furigana;});
          control.setAttribute('aria-pressed',String(settings.furigana));break;
        case 'workspace-card':
        case 'workspace-save': {
          const meaning=results.querySelector('.n5-translation-output')?.textContent || analyzed?.translation;
          const item={kind:'sentence',title:query,meaning,reading:query===analyzed?.original?analyzed.readings:'',source:'Không gian học câu'};
          if (action==='workspace-card') app.personalFlashcard(item);
          else app.savePersonal(item);
          break;
        }
        case 'save-personal': app.savePersonal(JSON.parse(value));break;
        case 'workspace-clear':
          request?.abort();translationView?.cancelScope(results);workspaceModels.delete(root);
          input.value=query=status.textContent='';analyzed=null;results.replaceChildren();results.removeAttribute('aria-busy');input.focus();break;
        case 'workspace-example': input.value=value;void run(false);break;
        case 'learn-particle':
        case 'particle-studio': app.openWorkspace('particleStudio',value?{particle:value}:undefined);break;
        case 'open-workspace':
        case 'dialog-search': app.openWorkspace('sentenceWorkspace',{sentence:value});break;
        default: openDetail(action==='open-grammar'?'grammar':action,value,control,{model:workspaceModels.get(root)});
      }
    });
    root.addEventListener('keydown',resultKeys);
    root.n5SuspendWorkspace=()=>{
      request?.abort();
      translationView?.cancelScope(results);
      status.textContent=results.getAttribute('aria-busy')==='true'?'':status.textContent;
      results.removeAttribute('aria-busy');
    };
    root.n5ResumeWorkspace=()=>{
      examples();
      results.querySelectorAll('rt').forEach(node=>{node.hidden=!settings.furigana;});
      form.querySelector('[data-lookup=workspace-reading]').setAttribute('aria-pressed',String(settings.furigana));
      if (initialSeedPending) void run(false);
      if (query && !results.querySelector('[data-translation-result]')) mountTranslation(results,query,analyzed,false,false);
    };
    if (sentence && root.isConnected) void run(false);
  }

  async function mountParticleWorkspace(root,options={}) {
    root.innerHTML='<header class="n5-learning-header"><h1>Luyện trợ từ <span lang="ja">助詞</span></h1></header><div data-particle-workspace></div>';
    const {mountParticleWorkspace:mount}=await import('../grammar/particle-workspace.js');
    const surface=root.querySelector('[data-particle-workspace]');
    mount(surface,{...options,
      ruby:(text,kana)=>verifiedRuby(text,kana,settings.furigana),reading:()=>settings.furigana,
      toggleReading:()=>toggleDisplay('furigana'),review:app.review,mistake:app.mistake,message:app.message,
      courseItem:id=>app.item('grammar',id),save:app.savePersonal,
      feedback:(state,slot)=>window.n5Usagi?.show(slot,state),
      open:(type,id,origin)=>['mistakes','smartStudy'].includes(type)?app.openCourse(()=>app.goModule(type)):openDetail(type,id,origin)});
    root.n5ResumeWorkspace=()=>surface.n5RefreshReading?.();
  }

  function analysisPanel(analysis, expanded, kanaSuggestion, query, selected) {
    if (looksLikeSentence(query,analysis)) return sentencePanel(analysis,query,selected);
    if (!analysis) {
      if (kanaSuggestion) return `<section class="n5-lookup-card">
        <p>Gợi ý cách gõ Kana</p>${button('search',kanaSuggestion,rubric(kanaSuggestion,''),'class="n5-lookup-chip"')}
        <p class="n5-lookup-meta">Chưa xác định được từ hoặc nghĩa từ cách gõ này.</p></section>`;
      return expanded ? '<section class="n5-lookup-card"><p>Nhập từ đã chia hoặc một câu tiếng Nhật để xem các thành phần nhận diện được.</p></section>' : '';
    }
    const {parts, grammar, phrases, original, notes, japanese:written, readings, romaji, translation} = analysis;
    const words = parts.filter(part => part.kind === 'word' || part.kind === 'function');
    if (!expanded && !words.some(part => part.form || part.alternatives.length) &&
        !grammar.length && !translation && !notes.length && words.length <= 1) return '';
    const terms = parts.map((part, index) => {
      if (part.kind === 'punct') return `<span class="n5-lookup-punct">${esc(part.text)}</span>`;
      if (part.kind === 'unknown') return `<span class="n5-lookup-unknown" lang="ja">${esc(part.text)}</span>`;
      const word = part.text === part.jp || /^[a-z0-9]+$/i.test(part.text) ? part.jp : part.text;
      const type = part.ending ? 'structure' : tokenClass(part);
      const content = rubric(word,part.kana);
      return part.lemma || part.grammar ? button('part',String(index),content,`class="n5-token ${type}"`)
        : `<span class="n5-token ${type}">${content}</span>`;
    }).join('');
    const mainForm = words.find(part => part.form);
    const showPhrases = expanded && phrases?.length > 0 && parts.filter(part => part.kind !== 'punct').length > 1;
    const phraseCards = showPhrases ? '<div class="n5-lookup-phrases">' + phrases.map(({label,indices,tentative,gloss}) =>
      '<div><span class="n5-lookup-meta">' + esc(label) + (tentative ? ' · theo ngữ cảnh' : '') + '</span><div>' +
      indices.map(index => {
        const part = parts[index];
        return part.lemma || part.grammar ? button('part',index,rubric(part.jp,part.kana),'class="n5-token ' + tokenClass(part) + '"') :
          '<span lang="ja">' + esc(part.text) + '</span>';
      }).join('') + '</div>' + (gloss ? '<p class="n5-lookup-meta">' + esc(gloss) + '</p>' : '') + '</div>').join('') + '</div>' : '';
    return `<section class="n5-lookup-card n5-lookup-analysis" data-lookup-analysis>
      <h2>${words.length === 1 && mainForm ? 'Phân tích dạng chia' : 'Phân tích câu / cụm từ'}</h2>
      ${expanded ? `<p class="n5-lookup-sentence" ${written === original ? 'lang="ja"' : ''}>${esc(original)}</p>` : ''}
      ${words.length === 1 && mainForm ? formSummary(mainForm.form) : ''}
      ${written && written !== original ? `<p class="n5-lookup-sentence" lang="ja">${esc(written)}</p>` : ''}
      ${settings.furigana && readings ? labelLine('Cách đọc',readings) : ''}
      ${settings.roman && romaji ? labelLine('Romaji',romaji) : ''}
      ${written && (words.length || HAS_JAPANESE.test(original)) ? `<div class="n5-lookup-actions">
        ${words.length ? button('sentence-audio','','Nghe tiếng Nhật','class="n5-lookup-chip"') : ''}
        ${HAS_JAPANESE.test(original) ? detailButton('checker',original,'Kiểm tra câu') : ''}
        ${translation ? button('sentence-card','','Thêm câu vào Flashcard','class="n5-lookup-chip"') : ''}
      </div>` : ''}
      ${showPhrases ? phraseCards : `<div class="n5-lookup-terms">${terms}</div>`}
      ${expanded && words.length > 0 ? `<div class="n5-lookup-analysis-list">${parts.map((part, index) => {
        if (part.kind === 'punct') return '';
        if (part.kind === 'unknown') return `<div class="n5-lookup-term"><span lang="ja">${esc(part.text)}</span><span class="n5-lookup-meta">Chưa nhận diện</span></div>`;
        const content = rubric(part.jp,part.kana);
        return `<div class="n5-lookup-term">
          ${part.lemma || part.grammar ? button('part',index,content,'class="n5-lookup-title"') : content}
          <div>${labelLine(part.form ? 'Từ gốc' : '',part.form?.lemma.jp || '')}
          ${labelLine('',part.form?.label || part.pos || 'Thành phần ngữ pháp')}
          ${labelLine('',part.role || part.vi)}
          ${part.ending ? labelLine('Phần cấu trúc',part.ending) : ''}
          ${part.form ? button('part',index,'Xem từng bước chia','class="n5-lookup-chip"') : ''}
          ${part.alternatives.length ? button('part',index,'Xem cách phân tích khác','class="n5-lookup-chip"') : ''}</div>
        </div>`;
      }).join('')}</div>` : ''}
      ${grammar.length ? `<div class="n5-lookup-actions">${grammar.map(id =>
        button('grammar',id,esc(grammarTitle(id)),'class="n5-lookup-chip"')).join('')}</div>` : ''}
      ${(notes || []).map(note => `<p class="n5-lookup-meta">${esc(note)}</p>`).join('')}
      ${!expanded ? button('filter','sentence','Xem toàn bộ phân tích','class="n5-lookup-chip"') : ''}
    </section>`;
  }

  const displayMeaning = value => value ? value[0].toLocaleUpperCase('vi')+value.slice(1) : '';
  const rootLabel = lemma => [lemma.jp,...(lemma.aliases || [])].join(' / ');

  function completionCards(model) {
    const forms=model.forms || [];
    if (!forms.length) return '';
    const primary=model.analysis?.parts.filter(part=>part.kind!=='punct');
    const shown=forms.map((row,index)=>({row,index})).filter(({row})=>!(primary?.length===1 &&
      primary[0].form?.key===row.form.key && primary[0].form.lemma.jp===row.form.lemma.jp));
    if (!shown.length) return '';
    return `<section class="n5-lookup-group" data-lookup-completions>
      <h2>${shown.some(({row})=>row.match==='completion')?'Dạng có thể tra tiếp':'Cách phân tích theo quy tắc'}</h2>
      <div class="n5-lookup-grid">${shown.map(({row:{match,form},index})=>
        `<article class="n5-result-surface" data-result-tone="vocab" data-lookup-form-surface="${esc(form.jp)}">
          ${button('form-result',index,rubric(form.jp,form.kana),'class="n5-lookup-title"')}
          <p class="n5-result-meaning">${esc(displayMeaning(form.meaning))}</p>
          <p class="n5-lookup-meta">${esc(form.kana)}${settings.roman?' · '+esc(form.romaji):''}</p>
          <p class="n5-lookup-meta">Từ gốc · ${esc(rootLabel(form.lemma))}</p>
          <p class="n5-lookup-meta">${match==='completion'?'Gợi ý hoàn thành':'Dạng khớp theo quy tắc'} · ${esc(form.label)}</p>
        </article>`).join('')}</div></section>`;
  }

  function openCompletion(model,index,control) {
    const form=model?.forms?.[Number(index)]?.form;
    if (!form) return;
    openDetail('inflection',JSON.stringify([form.lemma.id,form.key]),control,{lemma:form.lemma,form,model});
  }

  function previewContent(model,query) {
    const analysis=model.analysis;
    if (looksLikeSentence(query,analysis)) {
      const result=localTranslation(query,directionFor(query,'auto',analysis),analysis);
      const main=analysis?.parts.findLast(part=>part.form)?.form;
      return `<div class="n5-instant-sentence">
        <p class="n5-instant-query" ${HAS_JAPANESE.test(query)?'lang="ja"':''}>${esc(query)}</p>
        ${result?`<p class="n5-result-meaning">${esc(result.translatedText)}</p>`:''}
        ${analysis?.coverage===1 && analysis.readings?`<p class="n5-lookup-meta" lang="ja">${esc(analysis.readings)}</p>`:''}
        ${main?`<p class="n5-lookup-meta">${esc(main.label)} · ${esc(main.lemma.jp)}</p>`:''}
        ${button('dialog-search',query,'Xem câu và phân tích','class="n5-lookup-chip"')}</div>`;
    }
    const dictionary=model.results.filter(entry=>entry.type==='vocab' && entry.description);
    const exact=dictionary.filter(entry=>entry.match==='exact' || entry.match==='alternate');
    const homophones = [...new Map((model.homophones || []).filter(entry=>entry.description)
      .slice().reverse().map(entry=>[entry.title,entry])).values()].reverse();
    const showHomophones = homophones.length>1 && !model.forms?.some(row=>row.match==='inflection');
    const entries = dictionary.length ? dictionary : model.results;
    const compact=(title,meaning,reading,roman,pos)=>
      `<span lang="ja">${esc(title)}</span><strong>${esc(meaning)}</strong>
       <small>${[reading,settings.roman?roman:'',pos].filter(Boolean).map(esc).join(' · ')}</small>`;
    if (showHomophones) return homophones.slice(0,3).map(entry=>button('vocab',entry.id,
      compact(entry.title,entry.description,entry.reading,entry.romaji,entry.pos),'class="n5-instant-item"')).join('');
    return [
      ...exact.slice(0,1).map(entry=>button(entry.type,entry.id,compact(entry.title,entry.description || (entry.catalog?'Chờ nghĩa tiếng Việt':''),entry.reading,entry.romaji,entry.pos),'class="n5-instant-item"')),
      ...(model.forms || []).slice(0,exact.length?2:3).map(({form,match},index)=>
        button('form-result',index,compact(form.jp,displayMeaning(form.meaning),form.kana,form.romaji,
          match==='completion'?'Gợi ý hoàn thành · '+form.label:form.label),'class="n5-instant-item"')),
      ...entries.filter(entry=>entry!==exact[0]).slice(0,Math.max(0,3-Math.min(exact.length,1)-(model.forms?.length || 0)))
        .map(entry=>button(entry.type,entry.id,compact(entry.title,entry.description || (entry.catalog?'Chờ nghĩa tiếng Việt':''),entry.reading,entry.romaji,entry.pos),'class="n5-instant-item"')),
    ].join('');
  }

  function formSummary(form) {
    return `<div class="n5-lookup-form n5-result-surface" data-result-tone="grammar">
      <h3>${esc(form.jp)} · ${esc(form.label)}</h3>
      ${form.meaning?`<p class="n5-result-meaning">${esc(displayMeaning(form.meaning))}</p>`:''}
      ${labelLine('Từ gốc',rootLabel(form.lemma)+' — '+form.lemma.vi)}
      ${settings.furigana ? labelLine('Kana',form.kana) : ''}
      ${settings.roman ? labelLine('Romaji',form.romaji) : ''}
      ${labelLine('Cách viết dạng này',form.spellings.filter(spelling => spelling!==form.jp).join(' · '))}
      ${labelLine('Cách dùng',form.context)}
      <p class="n5-lookup-path" lang="ja">${form.steps.map(step => '<span>' + esc(step.jp) + '</span>').join(' → ')}</p>
      ${labelLine('Sắc thái',form.register)}
    </div>`;
  }

  function formSteps(form) {
    return `<ol class="n5-lookup-steps">${form.steps.map(step => `<li>
      <strong>${rubric(step.jp,step.kana)}</strong> ${esc(step.label)}
      ${step.changed ? labelLine('Biến đổi cách đọc',(step.changed.removed || '∅') + ' → ' + (step.changed.added || '∅')) : ''}
      ${labelLine('Quy tắc',step.rule)}${labelLine('Ý nghĩa',step.meaning)}
      </li>`).join('')}</ol>`;
  }

  function draw(container, query, filter, model) {
    const {results, counts, analysis, kanaSuggestion} = model;
    const sentence=looksLikeSentence(query,analysis);
    const lead=!sentence && filter==='all' && model.forms?.length ?
      results.find(entry=>entry.type==='vocab' && ['exact','alternate'].includes(entry.match)) : null;
    const extraKanji = /^\p{Script=Han}$/u.test(query) && !results.some(entry=>entry.type==='kanji' && entry.title===query) &&
      ['all','kanji'].includes(filter) ? detailButton('kanji-char',query,'Xem nét viết chữ '+query) : '';
    const group = (type) => {
      const title = TYPES[type];
      const limit = limits[type] || CHUNK;
      const entries = results.filter(entry => entry.type === type && entry!==lead);
      if (!entries.length) return '';
      return `<section class="n5-lookup-group">
        <header><h2>${title}</h2><span class="n5-lookup-meta">${counts[type]} kết quả</span></header>
        <div class="n5-lookup-grid">${entries.slice(0,limit).map(entry => resultCard(entry,query)).join('')}</div>
        ${moreButton(type,counts[type],limit)}
        ${counts[type] > RESULT_CAP ? `<p class="n5-lookup-meta">Hiển thị tối đa ${RESULT_CAP} kết quả. Nhập thêm để thu hẹp.</p>` : ''}
      </section>`;
    };
    const total = Object.values(counts).reduce((sum, value) => sum + value, 0);
    const filters = [['all','Tất cả',total],['vocab','Từ vựng',counts.vocab],['kanji','Kanji',counts.kanji],
      ['grammar','Ngữ pháp',counts.grammar],['sentence','Phân tích câu']];
    const rankedTypes = [...new Set(results.map(entry => entry.type))];
    const previous=rendered?.sentence;
    const selected=previous?.querySelector('[aria-selected="true"][data-result-tab]')?.dataset.resultTab;
    const preview=sentence && ['all','sentence'].includes(filter) ?
      sentencePanel(analysis,query,selected,previous?.querySelector('[data-insight-detail]')?.open) : '';
    const legacy=expanded=>sentence?'':analysisPanel(analysis,expanded,results.length && !expanded?'':kanaSuggestion,query);
    const visible = filter === 'sentence' ? legacy(true) :
      filter === 'all' ? (lead?resultCard(lead,query):'') + legacy(false) + completionCards(model) +
        rankedTypes.map(group).join('') : group(filter);
    const history = app.saved();
    const recent = app.recent().filter(entry => entry !== query);
    container.innerHTML = `<div class="n5-lookup" data-lookup-state="ready" data-lookup-query="${esc(query)}">
      <header class="n5-lookup-heading">
        <h1>${sentence?"Kết quả tra cứu":`Kết quả cho “${esc(query)}”`}</h1>
        <div class="n5-lookup-actions">
          ${button('save','','Lưu tra cứu','class="n5-lookup-chip"')}
          ${button('clear','','Xóa tìm kiếm','class="n5-lookup-chip"')}
        </div>
      </header>
      ${preview}
      <div class="n5-lookup-actions n5-lookup-filters" aria-label="Lọc loại kết quả" role="group">
        ${filters.map(([key,title,count]) => button('filter',key,
          title + (count ? ` <small>${count}</small>` : ''),`class="n5-lookup-chip" aria-pressed="${filter === key}"`)).join('')}
      </div>
      <div class="n5-lookup-actions n5-lookup-settings">
        ${button('setting','roman','Romaji',`class="n5-lookup-chip" aria-pressed="${settings.roman}"`)}
        ${button('setting','furigana','Furigana',`class="n5-lookup-chip" aria-pressed="${settings.furigana}"`)}
      </div>
      ${extraKanji ? '<div class="n5-lookup-actions">'+extraKanji+'</div>' : ''}
      ${!sentence && ['all','vocab'].includes(filter) && model.homophones?.length>1 ? homophoneGroup(model,query) : ''}
      ${visible || (preview?'':'<p class="n5-lookup-status">Chưa thấy kết quả phù hợp. Thử cách đọc, nghĩa hoặc một phần của từ.</p>')}
      <footer class="n5-lookup-footer">
        ${recent.length ? historyList('Tra cứu gần đây',recent,'clear-recent') : ''}
        ${history.length ? historyList('Lịch sử đã lưu',history,'clear-history') : ''}
        <div class="n5-lookup-actions">
          ${button('dictionary','','Quản lý kho từ điển','class="n5-lookup-chip"')}
          ${button('translate','ja-vi','Dịch Nhật → Việt (Google)','class="n5-lookup-chip"')}
          ${button('translate','vi-ja','Dịch Việt → Nhật (Google)','class="n5-lookup-chip"')}
        </div>
      </footer>
    </div>`;
    const displayed=container.querySelector('[data-result-sentence]');
    if (displayed) {
      const preferences=JSON.stringify(settings);
      if (previous && preferences===rendered.sentencePreferences) displayed.replaceWith(previous);
      else {
        rendered.sentence=displayed;
        rendered.sentencePreferences=preferences;
      }
    }
    mountTranslation(container,query,analysis,app.consumeTranslation?.(query),!app.translationPending?.());
  }

  function homophoneGroup(model,query) {
    const initial = model.homophones.slice(0,6);
    return `<details class="n5-lookup-card" data-homophones>
      <summary>Xem tất cả từ đồng âm (${model.homophones.length})</summary>
      <div class="n5-lookup-grid" data-homophone-list data-shown="${initial.length}">
        ${initial.map(entry=>resultCard(entry,query,'homophone-entry')).join('')}</div>
      ${model.homophones.length>initial.length ? detailButton('more-homophones','','Hiện thêm từ đồng âm') : ''}
    </details>`;
  }

  function moreButton(type, count, limit) {
    const additional = Math.min(CHUNK,Math.min(count,RESULT_CAP) - limit);
    return additional > 0 ? detailButton('more',type,'Hiện thêm ' + additional + ' kết quả') : '';
  }

  function historyList(title, entries, action) {
    return `<details class="n5-lookup-card n5-lookup-history">
      <summary>${title} (${entries.length})</summary>
      <div class="n5-lookup-actions">${entries.map(entry =>
        button('search',entry,esc(entry),'class="n5-lookup-chip"')).join('')}
        ${button(action,'','Xóa danh sách','class="n5-lookup-chip"')}</div>
    </details>`;
  }

  function render(container, query, filter) {
    if (!activeArea) {
      activeArea = container;
      activeArea.addEventListener('click', handlePageAction);
      activeArea.addEventListener('keydown', resultKeys);
    }
    if (rendered?.query === query && rendered.revision === app.dictionaryRevision()) {
      draw(container,query,filter,rendered.model);
      app.rendered(query);
      return;
    }
    if (rendered?.query !== query) limits = {};
    const ticket = ++serial;
    const epoch = app.dictionaryRevision();
    const controller = startSearch();
    container.innerHTML = pendingLookup(query);
    const slot=document.createElement('span');
    container.querySelector('[role=status]')?.after(slot);
    const finishThinking=window.n5Usagi?.thinking(slot,controller.signal);
    getClient().search(query,{signal:controller.signal,limit:CHUNK}).then(model => {
      if (!model || serial !== ticket || !app.current(query) || epoch !== app.dictionaryRevision()) return;
      rendered = {query, revision:epoch, model};
      draw(container,query,app.filter(),model);
      app.rendered(query);
    }).catch(() => {
      if (!controller.signal.aborted && serial === ticket && app.current(query)) {
        container.innerHTML = `<div class="n5-lookup"><h1>Kết quả cho “${esc(query)}”</h1>
          <p role="status">Chưa mở được công cụ tra cứu. Hãy thử tải lại trang.</p></div>`;
      }
    }).finally(()=>finishThinking?.());
  }

  function startSearch() {
    searchController?.abort();
    searchController = new AbortController();
    return searchController;
  }

  async function showMore(type, control) {
    const current = rendered;
    const previous = limits[type] || CHUNK;
    const limit = Math.min(previous + CHUNK,RESULT_CAP);
    const section = control.closest('.n5-lookup-group');
    const controller = startSearch();
    control.disabled = true;
    try {
      const need = current.model.results.filter(entry => entry.type === type).length < limit;
      const model = need ? await getClient().search(current.query,
        {signal:controller.signal,limit:Math.max(limit,...Object.values(limits))}) : current.model;
      if (!model || rendered !== current || !control.isConnected || !app.current(current.query)) return;
      current.model = model;
      limits[type] = limit;
      const entries = model.results.filter(entry => entry.type === type).slice(previous,limit);
      section.querySelector('.n5-lookup-grid').insertAdjacentHTML('beforeend',
        entries.map(entry => resultCard(entry,current.query)).join(''));
      const follow = moreButton(type,model.counts[type],limit);
      if (follow) control.outerHTML = follow;
      else control.remove();
      const first = section.querySelectorAll('.n5-lookup-title')[previous];
      first?.focus({preventScroll:true});
    } catch {
      if (!controller.signal.aborted) app.message('Chưa tải được phần kết quả tiếp theo.');
    } finally {
      if (control.isConnected) control.disabled = false;
    }
  }

  function resultKeys(event) {
    const tab=event.target.closest?.('[data-result-tab]');
    if (tab && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      const tabs=[...tab.parentElement.querySelectorAll('[data-result-tab]')];
      const index=event.key==='Home'?0:event.key==='End'?tabs.length-1:
        (tabs.indexOf(tab)+tabs.length+(event.key==='ArrowLeft'?-1:1))%tabs.length;
      event.preventDefault();selectKnowledge(tabs[index],true);return;
    }
    if (event.isComposing || !['ArrowDown','ArrowUp'].includes(event.key) ||
        !event.target.matches('button.n5-lookup-title')) return;
    const buttons = [...event.currentTarget.querySelectorAll('button.n5-lookup-title')];
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    const next = buttons[buttons.indexOf(event.target) + offset];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  function focusFirstResult() {
    const first = activeArea?.querySelector('[data-lookup-state="ready"] button.n5-lookup-title');
    first?.focus();
    return Boolean(first);
  }

  function preserveButton(action, value) {
    const control = [...activeArea.querySelectorAll('button[data-lookup]')].find(candidate =>
      candidate.dataset.lookup === action && candidate.dataset.value === value);
    control?.focus({preventScroll:true});
  }

  function toggleDisplay(key) {
    if (key !== 'roman' && key !== 'furigana') return;
    settings[key] = !settings[key];
    saveAnnotations(settings);
  }

  function handlePageAction(event) {
    const tab=event.target.closest('[data-result-tab]');
    if (tab) {selectKnowledge(tab);return;}
    const control = event.target.closest('button[data-lookup]');
    if (!control) return;
    const {lookup:action, value} = control.dataset;
    if (action==='learn-particle' || action==='particle-studio') {app.openWorkspace('particleStudio',value?{particle:value}:undefined);return;}
    if (action==='open-workspace') {app.openWorkspace('sentenceWorkspace',{sentence:value});return;}
    if (action==='save-personal') {app.savePersonal(JSON.parse(value));return;}
    if (action === 'filter') { app.setFilter(value); preserveButton(action,value); return; }
    if (action === 'setting') {
      toggleDisplay(value);
      app.refresh();
      preserveButton(action,value);
      return;
    }
    if (action === 'form-result') {openCompletion(rendered?.model,value,control);return;}
    if (action === 'more') { showMore(value,control); return; }
    if (action === 'more-homophones') {
      const list = control.parentElement.querySelector('[data-homophone-list]');
      const count = Number(list.dataset.shown);
      const entries = rendered.model.homophones.slice(count,count+CHUNK);
      list.insertAdjacentHTML('beforeend',entries.map(entry=>resultCard(entry,rendered.query,'homophone-entry')).join(''));
      list.dataset.shown = count+entries.length;
      if (Number(list.dataset.shown)>=rendered.model.homophones.length) control.remove();
      return;
    }
    if (action === 'homophone-entry') {
      openDetail('vocab',value,control,{model:{...rendered.model,results:[...rendered.model.homophones,...rendered.model.results]}});
      return;
    }
    if (action === 'search') { app.query(value); return; }
    if (action === 'clear') { app.clear(); return; }
    if (action === 'save') { app.save(rendered.query); preserveButton(action,value); return; }
    if (action === 'clear-history') { app.clearSaved(); return; }
    if (action === 'clear-recent') { app.clearRecent(); return; }
    if (action === 'dictionary') { app.openCourse(() => app.openDictionary()); return; }
    if (action === 'translate') {
      app.translate(value === 'ja-vi' ? rendered.model.analysis?.japanese || rendered.query : rendered.query,value);
      return;
    }
    if (action === 'sentence-audio') { app.audio(rendered.model.analysis.japanese); return; }
    if (action === 'sentence-card') {
      const {japanese, readings, translation} = rendered.model.analysis;
      app.addCard({title:japanese,reading:readings,description:translation,pos:'Câu mẫu',source:'N5 Master Hub'});
      return;
    }
    app.remember(rendered?.query);
    openDetail(action==='open-grammar'?'grammar':action,value,control);
  }

  async function getGrammarView() {
    grammarModule ??= await import('../grammar/grammar-ui.js');
    grammarView ??= grammarModule.createGrammarView({esc,button,detailButton,settings,toggleDisplay,app,
      open:(type,id,payload) => openDetail(type,id,document.activeElement,payload),
      search:query => getClient().search(query), entryLemma});
    return grammarView;
  }

  function makeDialog() {
    dialog = document.createElement('dialog');
    dialog.className = 'n5-lookup-dialog';
    dialog.setAttribute('aria-labelledby','n5-lookup-dialog-title');
    dialog.innerHTML = `<div class="n5-lookup-sheet">
      <button type="button" class="n5-sheet-grab" aria-label="Mở rộng chi tiết" aria-expanded="false"></button>
      <header class="n5-lookup-dialog-head">
        <h2 id="n5-lookup-dialog-title"></h2>
        ${button('detail-back','','Quay lại','class="n5-lookup-chip" hidden')}
        ${button('detail-appearance','','Giao diện','class="n5-lookup-chip"')}
        ${button('detail-close','','Đóng','class="n5-lookup-chip" autofocus')}
      </header>
      <form class="n5-lookup-dialog-search" role="search" aria-label="Tra cứu trong cửa sổ" data-dialog-search>
        <input name="query" type="search" aria-label="Từ, mẫu hoặc câu cần tra" placeholder="Từ, mẫu hoặc câu cần tra" maxlength="320" required autocomplete="off">
        <button type="submit" class="n5-lookup-chip">Tra cứu</button>
      </form>
      <div class="n5-lookup-detail"></div>
    </div>`;
    document.body.append(dialog);
    const handle=dialog.querySelector('.n5-sheet-grab');
    function resizeSheet(expand) {
      dialog.toggleAttribute('data-expanded',expand);
      handle.setAttribute('aria-expanded',String(expand));
      handle.setAttribute('aria-label',expand?'Thu gọn chi tiết':'Mở rộng chi tiết');
    }
    resizeDetailSheet=resizeSheet;
    resetSheetGesture=bindSheetGesture({dialog,handle,content:dialog.querySelector('.n5-lookup-detail'),
      dismiss:()=>{if (!backDetail()) closeDetail();},resize:resizeSheet});
    dialog.addEventListener('click', event => {
      const tab=event.target.closest('[data-result-tab]');
      if (tab) {selectKnowledge(tab);return;}
      if (event.target === dialog) { closeDetail(); return; }
      const control = event.target.closest('button[data-lookup]');
      if (control) handleDetailAction(control);
    });
    const input = dialog.querySelector('[data-dialog-search] input');
    function submitContext(submitted=false) {
      clearTimeout(dialogTimer);
      const query=input.value.trim();
      if (!query || composing || !dialog.open) return;
      const frame=frames.at(-1);
      if (submitted) app.remember(query);
      if (frame?.type==='dialog-search' && frame.payload?.live) {
        if (frame.ready && frame.id===query) {
          if (submitted) {
            frame.payload.live=false;
            mountTranslation(dialog.querySelector('.n5-lookup-detail'),query,frame.model?.analysis,true);
          }
          return;
        }
        frame.controller?.abort();
        const next={type:'dialog-search',id:query,input:query,scroll:0,payload:{...frame.payload,live:!submitted,translationSubmitted:submitted}};
        frames[frames.length-1]=next;
        showFrame(next);
        return;
      }
      openDetail('dialog-search',query,input,{live:!submitted,translationSubmitted:submitted});
    }
    function scheduleContext() {
      clearTimeout(dialogTimer);
      const frame=frames.at(-1);
      if (frame?.type==='dialog-search' && frame.id!==input.value.trim()) {
        frame.controller?.abort();
        translationView?.cancelScope(dialog.querySelector('.n5-lookup-detail'));
      }
      if (input.value.trim() && !input.dataset.n5PastePending) dialogTimer=setTimeout(submitContext,LOOKUP_DELAY);
    }
    input.addEventListener('compositionstart',()=>{
      composing=true;
      clearTimeout(dialogTimer);
      frames.at(-1)?.controller?.abort();
      translationView?.cancelScope(dialog.querySelector('.n5-lookup-detail'));
    });
    input.addEventListener('compositionend',()=>{composing=false;scheduleContext();});
    input.addEventListener('input',event=>{if (!composing && !event.isComposing) scheduleContext();});
    input.addEventListener('n5-paste-resolved',()=>{if (!composing) scheduleContext();});
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter' && (composing || event.isComposing || event.keyCode === 229)) event.preventDefault();
      if (event.key === 'ArrowDown' && !composing) {
        const first = dialog.querySelector('.n5-lookup-grid button.n5-lookup-title,[data-palette] button');
        if (first) { event.preventDefault(); first.focus(); }
      }
    });
    dialog.addEventListener('keydown',event=>{
      const control=event.target.closest('[data-palette] button');
      if (!control || !['ArrowDown','ArrowUp'].includes(event.key)) return;
      const items=[...control.closest('[data-palette]').querySelectorAll('button')];
      const next=items[items.indexOf(control)+(event.key==='ArrowDown'?1:-1)];
      event.preventDefault();
      (next || input).focus({preventScroll:true});
    });
    dialog.addEventListener('keydown',resultKeys);
    dialog.addEventListener('cancel', event => { if (composing) event.preventDefault(); });
    dialog.addEventListener('submit', event => {
      if (!event.target.matches('[data-dialog-search]')) { grammarView?.submit(event); return; }
      event.preventDefault();
      submitContext(true);
    });
    dialog.addEventListener('change', event => grammarView?.change(event));
    dialog.addEventListener('close', () => {
      if (!dialog.open && (frames.length || previousFocus)) resetDetail();
    });
  }

  function resetDetail() {
    clearTimeout(dialogTimer);
    frames.at(-1)?.controller?.abort();
    frames=[];
    resetSheetGesture();
    resizeDetailSheet(false);
    composing=false;
    const body=dialog.querySelector('.n5-lookup-detail');
    translationView?.cancelScope(body);
    body.replaceChildren();
    app.toolFrame?.('');
    const origin=previousFocus;
    previousFocus=null;
    origin?.focus({preventScroll:true});
  }

  function closeDetail() {
    if (!dialog?.open) return;
    dialog.close();
    resetDetail();
  }

  function backDetail() {
    if (frames.length<2) return false;
    clearTimeout(dialogTimer);
    frames.pop().controller?.abort();
    void showFrame(frames.at(-1));
    return true;
  }

  function suspendDetail() {
    const current=frames.at(-1);
    if (!dialog?.open || !current) return null;
    if (current.type==='palette') { closeDetail(); return null; }
    const body=dialog.querySelector('.n5-lookup-detail');
    const input=dialog.querySelector('[data-dialog-search] input');
    const expanded=dialog.hasAttribute('data-expanded');
    const saved=frames;
    const origin=previousFocus;
    current.controller?.abort();
    current.input=input.value;
    current.scroll=body.scrollTop;
    if (current.ready) {
      current.elements=[...body.childNodes];
      current.heading=dialog.querySelector('h2').textContent;
      current.control=document.activeElement;
    }
    frames=[];
    previousFocus=null;
    closeDetail();
    return {origin,resume(focus){
      if (dialog.open) return;
      previousFocus=focus;
      frames=saved;
      dialog.showModal();
      resizeDetailSheet(expanded);
      void showFrame(current);
    }};
  }

  function openDetail(type, id, origin, payload) {
    clearTimeout(dialogTimer);
    if (!dialog) makeDialog();
    if (!dialog.open) {
      previousFocus = origin || document.activeElement;
      frames = [];
      dialog.showModal();
    }
    const body = dialog.querySelector('.n5-lookup-detail');
    translationView?.cancelScope(body);
    const previous = frames.at(-1);
    const input = dialog.querySelector('[data-dialog-search] input');
    if (previous) {
      previous.controller?.abort();
      previous.scroll = body.scrollTop;
      if (previous.ready) {
        previous.elements = [...body.childNodes];
        previous.heading = dialog.querySelector('h2').textContent;
      }
      previous.control = origin || document.activeElement;
      if (type !== 'dialog-search') previous.input = input.value;
    }
    const current = rendered && app.current(rendered.query) ? rendered : null;
    const frame = {type,id,scroll:0,payload,model:payload?.model || previous?.model || current?.model,
      input:type === 'dialog-search' ? id : previous?.input || current?.query || ''};
    frames.push(frame);
    showFrame(frame);
  }

  const detailButton = (action, value, label) => button(action,value,esc(label),'class="n5-lookup-chip"');

  async function showFrame(frame) {
    const title = dialog.querySelector('h2');
    const body = dialog.querySelector('.n5-lookup-detail');
    app.toolFrame?.(frames.findLast(frame=>['builder','checker'].includes(frame.type) || frame.payload?.workspace)?.type || '');
    dialog.querySelector('[data-lookup="detail-back"]').hidden = frames.length < 2;
    dialog.querySelector('[data-lookup="detail-appearance"]').hidden=frame.type==='palette';
    const search=dialog.querySelector('[data-dialog-search] input');
    dialog.toggleAttribute('data-native-sheet',['vocab','kanji','kanji-char','grammar','part','inflection','related-item','alternative','word-knowledge','dialog-search'].includes(frame.type));
    if (search.value!==frame.input) search.value=frame.input;
    if (frame.elements) {
      title.textContent = frame.heading;
      body.replaceChildren(...frame.elements);
      grammarView?.refreshReading(body);
      body.scrollTop = frame.scroll;
      frame.control?.focus({preventScroll:true});
      return;
    }
    const entry = frame.model?.results.find(entry => entry.type === frame.type && entry.id === frame.id);
    const parts = frame.model?.analysis?.parts || [];
    const partIndex = frame.type === 'part' ? Number(frame.id) :
      frame.type === 'vocab' && !frame.payload?.root ? parts.findIndex(part => part.lemma?.id === frame.id && part.form) : -1;
    const part = parts[partIndex];
    const alternative = frame.type === 'alternative' ? frame.id.split(':').map(Number) : null;
    const option = alternative ? parts[alternative[0]]?.alternatives[alternative[1]] : null;
    if (frame.type === 'palette') {
      const modules=[['translator','Dịch Nhật – Việt'],['vocab','Từ vựng'],['kanji','Kanji'],['grammar','Ngữ pháp'],
        ['reading','Luyện đọc'],['flashcard','Flashcards'],['appearance','Giao diện & Cá nhân hóa'],['backup','Sao lưu & khôi phục']];
      const recent=app.recent();
      title.textContent='Tra cứu và đi nhanh';
      body.innerHTML=`<div class="n5-command-palette" data-palette>
        <div class="n5-command-list">${modules.map(([id,label])=>detailButton('command-module',id,label)).join('')}</div>
        ${recent.length ? '<h3>Tra cứu gần đây</h3><div class="n5-command-list">'+
          recent.slice(0,8).map(query=>detailButton('dialog-search',query,query)).join('')+'</div>' : ''}
        </div>`;
      frame.ready=true;
      search.focus({preventScroll:true});
      return;
    } else if (frame.type === 'dialog-search') {
      title.textContent = frame.payload?.workspace ? 'Không gian học câu' : 'Tra cứu';
      if (!frame.id) {
        body.innerHTML='<p>Nhập một câu tiếng Nhật vào ô tra cứu và nhấn Enter để phân tích.</p>';
        frame.ready=true;
        search.focus({preventScroll:true});
        return;
      }
      body.innerHTML = loadingMarkup('Đang tra cứu…');
      body.scrollTop = 0;
      try {
        frame.controller=new AbortController();
        const model = await getClient().search(frame.id,{signal:frame.controller.signal});
        if (frame.controller.signal.aborted) return;
        if (frames.at(-1) !== frame || !dialog.open) return;
        frame.model = model;
        frame.shown = DIALOG_RESULTS;
        body.innerHTML = model ? dialogResults(model,frame.id) : '<p>Chưa mở được công cụ tra cứu.</p>';
        if (model) mountTranslation(body,frame.id,model.analysis,frame.payload?.translationSubmitted,frame.payload?.translationAllowed!==false);
      } catch {
        if (frame.controller?.signal.aborted || frames.at(-1) !== frame || !dialog.open) return;
        body.innerHTML = '<p role="status">Chưa tải được kết quả. Hãy thử tra lại.</p>';
      }
    } else if (frame.type === 'builder' || frame.type === 'checker') {
      const building = frame.type === 'builder';
      title.textContent = building ? 'Luyện đặt câu' : 'Kiểm tra câu';
      body.innerHTML = loadingMarkup('Đang mở công cụ…');
      try {
        const module = building ? await import('../learning/builder.js') : await import('../learning/checker-view.js');
        if (frames.at(-1) !== frame || !dialog.open) return;
        const hooks = learningHooks();
        if (building) module.mountSentenceBuilder(body,{grammarId:frame.id || undefined,...frame.payload},hooks);
        else module.mountGrammarChecker(body,{sentence:frame.id || '',...frame.payload},hooks);
      } catch {
        if (frames.at(-1) !== frame || !dialog.open) return;
        body.innerHTML = '<p role="status">Chưa mở được công cụ. Hãy thử lại.</p>';
      }
    } else if (frame.type === 'word-knowledge') {
      const lemma = frame.payload?.lemma;
      title.textContent = 'Sơ đồ kiến thức';
      body.innerHTML = loadingMarkup('Đang mở sơ đồ…');
      const [morph] = await Promise.all([import('./morphology.js').catch(() => null),getGuides().catch(() => null)]);
      if (frames.at(-1) !== frame || !dialog.open) return;
      frame.lemma = lemma;
      body.innerHTML = lemma && morph ? wordKnowledge(lemma,morph.generateForms(lemma)) : '<p>Chưa có dữ liệu cho mục này.</p>';
    } else if (frame.type === 'grammar' || part && !part.lemma && part.grammar) {
      const id = part?.grammar || frame.id;
      title.textContent = grammarTitle(id);
      body.innerHTML = loadingMarkup('Đang mở ngữ pháp…');
      const view = await getGrammarView().catch(() => null);
      if (frames.at(-1) !== frame || !dialog.open) return;
      title.textContent = grammarTitle(id);
      body.innerHTML = view?.render(id) || legacyGrammar(app.item('grammar',id));
      if (!id.startsWith('library:') && body.firstElementChild) {
        const item=app.item('grammar',id);
        body.insertAdjacentHTML('afterbegin','<div class="n5-lookup-actions">'+savePersonalButton({kind:'grammar',sourceId:id,
          title:grammarTitle(id),meaning:plain(item?.meaning),source:'Ngữ pháp'})+'</div>');
      }
    } else if (frame.type === 'kanji' || frame.type === 'kanji-char') {
      const lesson = app.item(frame.type,frame.id);
      const char = lesson?.kanji || entry?.title || frame.id;
      title.textContent = char;
      const store = await getCatalog();
      const [metadata,libraryPaths] = await Promise.all([
        entry?.kanjiInfo || store?.kanji(char),
        store?.strokes(char),
      ]);
      if (frames.at(-1) !== frame || !dialog.open) return;
      const item = metadata ? {...lesson,...metadata,courseId:metadata.courseId || lesson?.id,
        meaning:metadata.meaning || lesson?.meaning,hanviet:metadata.hanviet || lesson?.hanviet,
        compounds:lesson?.compounds || metadata.compounds} : lesson;
      const linked = new Set([...(item?.links || []).map(([jp])=>jp),...(item?.compounds || []).map(word=>word.jp)]);
      const related = frame.model?.results.filter(row=>row.type==='vocab' && row.description &&
        row.title.includes(char) && !linked.has(row.title)).slice(0,5) || [];
      body.innerHTML = kanjiDetail(item,char,related);
      body.insertAdjacentHTML('afterbegin','<div class="n5-lookup-actions">'+savePersonalButton({kind:'kanji',
        sourceId:lesson?.id || item?.id,title:char,meaning:item?.meaning,source:'Kanji'})+'</div>');
      const exactPaths = libraryPaths || await app.strokes(char);
      const simplified = !exactPaths?.length;
      const paths = simplified ? await app.strokePreview(char) : exactPaths;
      if (frames.at(-1) !== frame || !dialog.open) return;
      if (paths?.length) {
        const diagram = body.querySelector('[data-kanji-paths]');
        diagram.innerHTML = `<section class="n5-result-surface" data-result-tone="kanji" aria-label="Nét viết">${strokeDiagram(char,paths,simplified)}</section>`;
        initStrokePlayer(diagram);
      }
    } else if (frame.type === 'lesson') {
      title.textContent = frame.id;
      body.innerHTML = `<div class="n5-lookup-actions">
        ${detailButton('lesson-grammar',frame.id,'Mở ngữ pháp của bài')}
        ${detailButton('lesson-vocab',frame.id,'Mở từ vựng của bài')}
      </div>`;
    } else {
      const [formWord, formKey] = frame.type === 'inflection' ? JSON.parse(frame.id) : [];
      const vocab = app.item('vocab',part?.lemma?.id || option?.lemma?.id || formWord || frame.id);
      let lemma = part?.lemma || option?.lemma || frame.payload?.lemma || (entry?.type === 'vocab' ? entryLemma(entry) : null);
      let form = part?.form || option?.form || frame.payload?.form;
      let basicForms = [];
      if (formKey || !lemma && vocab || /^[IV]+$/.test(lemma?.group || '')) {
        title.textContent = plain(vocab?.kanji || vocab?.kana || lemma?.jp);
        body.innerHTML = loadingMarkup('Đang mở chi tiết…');
        const morph = await import('./morphology.js').catch(() => null);
        if (frames.at(-1) !== frame || !dialog.open) return;
        if (morph) {
          lemma ||= vocab && morph.makeLemma(vocab);
          if (lemma) {
            const forms = morph.generateForms(lemma,{basic:!formKey});
            if (formKey) form = morph.describeForm(lemma,forms,formKey);
            if (/^[IV]+$/.test(lemma.group)) basicForms = BASIC_VERB_FORMS.flatMap(key =>
              forms.has(key) ? [morph.describeForm(lemma,forms,key)] : []);
          }
        }
      }
      if (form?.grammar) {
        await getGuides().catch(() => null);
        if (frames.at(-1) !== frame || !dialog.open) return;
      }
      frame.lemma = lemma;
      frame.form = form;
      const term = lemma ? {...entry,id:lemma.id,title:lemma.jp,reading:lemma.kana,romaji:lemma.romaji,description:lemma.vi,
        pos:lemma.pos,location:lemma.lesson,source:lemma.source,card:lemma.card,sourceId:lemma.sourceId,
        aliases:lemma.aliases,readings:lemma.readings,examples:lemma.examples || entry?.examples,
        catalog:lemma.catalog || entry?.catalog,dictionaryLevel:lemma.dictionaryLevel || entry?.dictionaryLevel,
        referenceMeanings:lemma.referenceMeanings || entry?.referenceMeanings} : entry;
      title.textContent = form?.jp || term?.title || part?.jp || 'Chi tiết tra cứu';
      if (term) body.innerHTML = wordDetail(term,vocab,form,part?.alternatives || [],partIndex,lemma?.group,basicForms,
        option ? null : part?.sense);
      else body.innerHTML = labelLine('',part?.role || part?.vi) || '<p>Chưa có mục từ chi tiết.</p>';
    }
    frame.ready = true;
    body.scrollTop = frame.scroll;
    if (!frame.payload?.live) dialog.querySelector('[data-lookup="detail-close"]').focus({preventScroll:true});
  }

  function dialogResults(model, query) {
    const panel = analysisPanel(model.analysis,!!model.analysis,model.kanaSuggestion,query);
    const entries = model.results.slice(0,DIALOG_RESULTS);
    const completions=completionCards(model);
    return `<div class="n5-lookup" data-context-result="${esc(query)}">
      ${panel}${completions}
      ${entries.length ? `<div class="n5-lookup-grid" data-dialog-results>${entries.map(entry => resultCard(entry,query)).join('')}</div>` : ''}
      ${model.results.length > DIALOG_RESULTS ? detailButton('dialog-more','','Xem thêm kết quả') : ''}
      ${!panel && !completions && !entries.length ? '<p>Chưa thấy kết quả phù hợp.</p>' : ''}</div>`;
  }

  function entryLemma(entry) {
    return {id:entry.id,jp:entry.title,kana:entry.reading,romaji:entry.romaji,vi:entry.description,
      pos:entry.pos,lesson:entry.location,source:entry.source,group:entry.group,card:entry.card,
      sourceId:entry.sourceId,aliases:entry.aliases,readings:entry.readings,examples:entry.examples,
      catalog:entry.catalog,dictionaryLevel:entry.dictionaryLevel,referenceMeanings:entry.referenceMeanings};
  }

  function wordKnowledge(lemma, forms) {
    const chars = [...new Set([...lemma.jp].filter(char => HAS_HAN.test(char)))];
    const path = keys => keys.flatMap(key => forms.has(key) ? [forms.get(key)] : []);
    const bases = path(['stem','masu','te','negative','past','adjNeg','adjPast','adjConnect','attributive']);
    const links = path(['afterTe','request','dutyPolite','optional','adjIf']);
    const formLink = form => detailButton('inflection',JSON.stringify([lemma.id,form.key]),form.jp);
    const examples = [...(lemma.examples || []),...app.examples(lemma.id,lemma.jp,lemma.jp)]
      .filter(([jp],i,all) => all.findIndex(row => row[0] === jp) === i).slice(0,2);
    return `<section class="n5-lookup-word n5-knowledge-map" data-knowledge-word="${esc(lemma.jp)}">
      <div class="n5-knowledge-root"><p class="n5-lookup-big">${rubric(lemma.jp,lemma.kana)}</p>
        ${labelLine('Nghĩa',lemma.vi)}${labelLine('Nhóm',GROUP_LABELS[lemma.group])}</div>
      ${chars.length ? `<section><h3>Kanji cấu thành</h3><div class="n5-lookup-actions">
        ${chars.map(char => detailButton('kanji-char',char,char)).join('')}</div></section>` : ''}
      ${bases.length ? `<section><h3>Dạng chia cơ sở</h3><div class="n5-knowledge-branches">
        ${bases.map(form => `<div><span lang="ja">${esc(lemma.jp)}</span><span aria-hidden="true"> → </span>${formLink(form)}</div>`).join('')}
        </div></section>` : ''}
      ${links.length ? `<section><h3>Mẫu ngữ pháp liên quan</h3><div class="n5-knowledge-branches">
        ${links.map(form => `<div>${formLink(form)}${detailButton('grammar',form.grammar,
          grammarTitle(form.grammar) === 'Ngữ pháp liên quan' ? 'Xem quy tắc' : grammarTitle(form.grammar))}</div>`).join('')}
        </div></section>` : ''}
      ${examples.length ? `<section><h3>Câu ví dụ</h3>${examples.map(exampleBlock).join('')}</section>` : ''}
      ${lemma.group ? detailButton('word-drill',lemma.id,'Luyện chia từ này') : ''}
    </section>`;
  }

  function wordDetail(term, vocab, form, alternatives, partIndex, group, basicForms, sense) {
    const chars = [...new Set([...term.title].filter(char => HAS_HAN.test(char)))];
    const related = vocab ? app.related(vocab.id, term.reading) : [];
    const guideExamples = guideById?.get(form?.grammar)?.examples || [];
    const guided = guideExamples.filter(([jp]) => jp.includes(form.jp));
    const examples = [...(term.examples || []), ...guided, ...app.examples(term.id, form?.jp || term.title, term.title)]
      .filter(([jp], index, all) => all.findIndex(example => example[0] === jp) === index).slice(0,3);
    const senses = term.description?.split(/[;；]/).map(value => value.trim()).filter(Boolean) || [];
    const readings = [...new Set([term.reading,...(term.readings || [])].filter(Boolean))];
    const partOfSpeech=GROUP_LABELS[group] && term.pos?.startsWith('Động từ nhóm') ? 'Động từ' : term.pos;
    const source = term.sourceId ? term.source + ' · #' + term.sourceId : term.source || term.location || 'Kho học liệu N5 Master Hub';
    const collocations=collocationsFor(term.title,term.reading);
    const flags=readReports();
    const flagged=flags.some(item=>item.id===term.id);
    const usage=`${senses.length > 1 ? section('Các nghĩa khác',senses.slice(1)) : ''}
      ${collocations.length ? `<section><h3>Cụm thường gặp</h3><ul>${collocations.map(({phrase,meaning})=>
        '<li><span lang="ja" data-n5-tappable tabindex="0">'+esc(phrase)+'</span> · '+esc(meaning)+'</li>').join('')}</ul>
        <p class="n5-lookup-meta">${esc(collocations[0].source)}</p></section>` : ''}
      ${related.length ? `<section><h3>Từ dễ nhầm hoặc cùng cách đọc</h3><div class="n5-lookup-actions">${related.map(item =>
        detailButton('related-vocab',item.id,item.kanji || item.kana)).join('')}</div></section>` : ''}`;
    const attribution=`${labelLine('Nguồn',source)}
      ${term.sourceId ? '<p><a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noopener noreferrer">Giấy phép JMdict · CC BY-SA 4.0</a></p>' : ''}
      ${term.builtin || term.source?.startsWith('Wiktionary / Kaikki · Tích hợp') ?
        `<p><a href="https://vi.wiktionary.org/wiki/${encodeURIComponent(term.title)}" target="_blank" rel="noopener noreferrer">Mục gốc và lịch sử tác giả trên Wiktionary</a> ·
          <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p>` : ''}`;
    const forms=`${form ? formSummary(form) +
        detailButton('word-root',term.id,'Mở mục từ gốc ' + term.title) +
        (form.grammar ? detailButton('grammar',form.grammar,grammarTitle(form.grammar)) : '') + formSteps(form) : ''}
      ${basicForms.length ? `<section class="n5-result-surface" data-result-tone="grammar" data-verb-conjugations><h3>Cách chia động từ</h3>
        <div class="n5-knowledge-branches">${basicForms.map(item => `<div>
          ${detailButton('inflection',JSON.stringify([term.id,item.key]),item.jp)}
          <span class="n5-lookup-meta">${esc(item.label)}</span>
        </div>`).join('')}</div></section>` : ''}
      ${group ? `<div class="n5-lookup-actions">${detailButton('forms',term.id,'Xem các dạng chia')}
        ${group === 'i' || group === 'na' ? detailButton('grammar','adj-' + group,'Cách chia tính từ') : detailButton('grammar','masu','Chia thể ます')}</div>` : ''}`;
    const samples=`${examples.length ? `<section><h3>Ví dụ sử dụng</h3>${examples.map(exampleBlock).join('')}</section>` : ''}
      ${form && !guided.length && guideExamples.length ? `<section><h3>Ví dụ cùng mẫu</h3>${exampleBlock(guideExamples[0])}</section>` : ''}`;
    const tabs=[['usage','Cách dùng',usage.trim() || '<p>Chưa có thông tin cách dùng bổ sung.</p>'],
      ...(forms.trim()?[['forms','Dạng chia',forms]]:[]),...(samples.trim()?[['examples','Ví dụ',samples]]:[])];
    return `<div class="n5-lookup-word n5-dictionary-edition">
      <header class="n5-result-surface n5-result-word" data-result-tone="vocab">
        <p class="n5-lookup-big">${rubric(term.title,term.reading)}</p>
        ${term.description?`<p class="n5-result-meaning">${esc(senses[0] || term.description)}</p>`:'<p>Chưa có nghĩa tiếng Việt trong mục này.</p>'}
        ${!term.description ? englishReference(term) : ''}
        <div class="n5-result-word-meta">
          ${settings.furigana ? labelLine('Cách đọc',readings.join(' · ')) : ''}
          ${settings.roman ? labelLine('Romaji',term.romaji) : ''}
          ${labelLine('Từ loại',partOfSpeech)}
          ${labelLine('Nhóm',GROUP_LABELS[group])}
        </div>
        ${labelLine('Cách viết khác',(term.aliases || []).join(' · '))}
        ${sense ? `<section class="n5-basic-example" data-context-sense>
          <p lang="ja">${esc(sense.phrase)}</p><p>${esc(sense.meaning)}</p>
          <small class="n5-lookup-meta">${esc(sense.source)}</small></section>` : ''}
        ${labelLine('Kho',studyLabel(term))}
      </header>
      <div class="n5-lookup-actions n5-dictionary-actions">
        ${detailButton('audio',term.reading || term.title,'Nghe phát âm')}
        ${vocab ? detailButton('review',term.id,app.isDue(term.id) ? 'Đã có trong danh sách ôn' : 'Thêm vào danh sách ôn') : ''}
        ${vocab ? button('bookmark',term.id,app.bookmarked(term.id)?'Bỏ đánh dấu từ':'Đánh dấu từ',
          `class="n5-lookup-chip" aria-pressed="${app.bookmarked(term.id)}"`) : ''}
        ${term.description ? button('flashcard','', 'Thêm Flashcard cá nhân',`class="n5-lookup-chip" data-term="${esc(JSON.stringify(term))}"`) : ''}
        ${savePersonalButton({kind:'vocab',sourceId:term.id,title:term.title,reading:term.reading,meaning:term.description,source:term.source})}
      </div>
      ${knowledgeTabs('Mục từ',tabs,form || basicForms.length ? 'forms' : 'usage')}
      ${chars.length ? `<section><h3>Kanji cấu thành</h3><div class="n5-lookup-actions">${chars.map(char =>
        detailButton('kanji-char',char,char)).join('')}</div></section>` : ''}
      ${alternatives.length ? `<section><h3>Cách phân tích khác</h3><div class="n5-lookup-actions">${alternatives.map((alt,index) =>
        detailButton('alternative',partIndex + ':' + index,alt.lemma.jp + ' · ' + (alt.form?.label || alt.lemma.vi))).join('')}</div></section>` : ''}
      <div class="n5-lookup-actions">
        ${detailButton('copy-word',form?.jp || term.title,'Sao chép từ')}
        ${detailButton('word-knowledge',term.id,'Sơ đồ kiến thức')}
        ${group ? detailButton('word-drill',term.id,'Luyện chia từ này') : ''}
        ${term.reading ? detailButton('dialog-search',term.reading,'Tra theo cách đọc') : ''}
        ${!term.description && term.title.length>=2 && getMode()!=='offline' ?
          detailButton('translate-word',term.title,'Mở Dịch để hỏi Gemini') : ''}
        ${button('flag-word','',flagged?'Bỏ đánh dấu rà soát':'Đánh dấu để rà soát',
          `class="n5-lookup-chip" aria-pressed="${flagged}" data-review-term="${esc(JSON.stringify(
            {id:term.id,jp:term.title,kana:term.reading,source,query:frames.at(-1)?.input || term.title,
             content:term.description || term.referenceMeanings?.join(' · '),reason:term.description?'Kiểm tra nội dung':'Thiếu nghĩa Việt'}))}"`)}
        ${detailButton('report-word','','Báo lỗi chi tiết')}
        ${flags.length ? detailButton('export-flags','','Tải danh sách rà soát') : ''}
        ${vocab ? detailButton('course-vocab',term.id,'Mở trong giáo trình') : ''}
      </div>
      <footer class="n5-edition-source">${attribution}</footer>
      <div data-word-quality></div>
    </div>`;
  }

  function exampleBlock([jp,kana,translation,notes]) {
    return `<div class="n5-lookup-example">
      <div class="n5-lookup-example-line"><p lang="ja" data-n5-tappable tabindex="0">${esc(jp)}</p>${detailButton('audio',jp,'Nghe')}</div>
      ${settings.furigana && kana ? `<p class="n5-lookup-meta" lang="ja">${esc(kana)}</p>` : ''}
      ${translation ? `<p>${esc(translation)}</p>` : ''}${notes ? `<p class="n5-lookup-meta">${esc(notes)}</p>` : ''}
      <div class="n5-lookup-actions">${detailButton('dialog-search',jp,'Phân tích câu')}</div>
    </div>`;
  }

  function section(title, value) {
    return value ? `<section><h3>${title}</h3>${Array.isArray(value) ? list(value) : `<p>${esc(value)}</p>`}</section>` : '';
  }

  function legacyGrammar(item) {
    if (!item) return '<p>Chưa có bài ngữ pháp cho mẫu này.</p>';
    return `<div class="n5-lookup-word n5-lookup-grammar">
      ${section('Ý nghĩa',plain(item.meaning))}
      ${section('Công thức',plain(item.formula))}
      ${section('Cách dùng',plain(item.explanation || item.brief))}
      ${section('Lưu ý',plain(item.notes))}
      <section><h3>Ví dụ trong giáo trình</h3>${(item.examples || []).map(example =>
        exampleBlock([plain(example.jp || example.audio),example.kana,plain(example.vi)])).join('')}</section>
      <div class="n5-lookup-actions">${detailButton('course-grammar',item.id,'Mở trong giáo trình')}</div>
    </div>`;
  }

  function strokeDiagram(character,paths,simplified) {
    if (!paths?.length) return '';
    const numbers = paths.map((path,i) => {
      const start = path.match(/^M(-?[\d.]+)[,\s]+(-?[\d.]+)/i);
      return start ? `<text x="${start[1]}" y="${start[2]}">${i + 1}</text>` : '';
    });
    return `<details><summary>Thứ tự nét · ${paths.length} nét</summary>
      ${simplified ? '<p class="n5-lookup-meta">Mẫu nét giản lược từ KanjiVG · CC BY-SA 3.0.</p>' : ''}
      <div class="n5-lookup-actions">
        <button type="button" class="n5-lookup-chip" data-kanji-play>Phát từng nét</button>
        <button type="button" class="n5-lookup-chip" data-kanji-reset>Xem lại</button>
        <small class="n5-lookup-meta" aria-live="polite" data-kanji-step></small>
      </div>
      <svg class="n5-lookup-strokes" viewBox="0 0 109 109" role="img" aria-label="Thứ tự nét chữ ${esc(character)}">
        ${paths.map(path => `<path d="${esc(path)}"/>`).join('')}${numbers.join('')}
      </svg></details>`;
  }

  function initStrokePlayer(root) {
    const play = root.querySelector('[data-kanji-play]');
    const reset = root.querySelector('[data-kanji-reset]');
    const status = root.querySelector('[data-kanji-step]');
    const strokes = [...root.querySelectorAll('svg path')];
    const numbers = [...root.querySelectorAll('svg text')];
    let count = 0;
    let timer = 0;
    function paint() {
      strokes.forEach((path,index) => {
        path.style.opacity = index<count ? '1' : '.13';
        if (numbers[index]) numbers[index].style.opacity = index<count ? '1' : '.13';
      });
      status.textContent = count+' / '+strokes.length+' nét';
    }
    function pause() {
      clearTimeout(timer);
      timer = 0;
      play.textContent = count && count<strokes.length ? 'Tiếp tục' : 'Phát từng nét';
    }
    function tick() {
      if (!root.isConnected || !play.closest('details').open) { pause(); return; }
      count++;
      paint();
      if (count===strokes.length) { pause(); return; }
      timer = setTimeout(tick,500);
    }
    play.addEventListener('click',() => {
      if (timer) { pause();return; }
      if (count===strokes.length) count=0;
      play.textContent='Tạm dừng';
      tick();
    });
    reset.addEventListener('click',() => {
      count=0;
      pause();
      play.textContent='Tạm dừng';
      tick();
    });
  }

  function kanjiDetail(item, character, related) {
    const extraWords = related.length ? '<section><h3>Mục từ trong từ điển</h3><ul>'+related.map(word=>
      '<li>'+detailButton('vocab',word.id,word.title)+' '+esc(word.reading)+' · '+esc(word.description)+'</li>').join('')+'</ul></section>' : '';
    if (!item) return '<p>Chữ này chưa có hồ sơ nghĩa và cách đọc.</p>'+extraWords+'<div data-kanji-paths></div>' +
      detailButton('write',character,'Mở phòng luyện viết');
    const verifiedLinks = item.links?.length ? '<section><h3>Từ và dạng liên kết</h3><ul>'+item.links.map(([jp,kana,vi,forms=[]])=>
      '<li>'+detailButton('compound',jp,jp)+' '+esc(kana)+' · '+esc(vi)+' '+forms.map(form=>detailButton('compound',form,form)).join(' ')+'</li>')
      .join('')+'</ul></section>' : '';
    return `<div class="n5-lookup-word n5-character-edition">
      <header class="n5-result-surface n5-result-kanji" data-result-tone="kanji">
        <p class="n5-lookup-big" lang="ja">${esc(item.kanji)}</p>
        <div>${item.meaning ? '<p class="n5-result-meaning">'+esc(item.meaning)+'</p>' : englishReference(item)}
        ${labelLine('Âm Hán Việt',item.hanviet)}
        ${labelLine('Cấp độ tham khảo',item.referenceJLPT ? 'N'+item.referenceJLPT : '')}
        ${labelLine('Bộ thủ',item.radical)}
        ${labelLine('Số nét',item.strokes ? String(item.strokes) : '')}
        ${labelLine('Âm On',item.onyomi)}${labelLine('Âm Kun',item.kunyomi)}</div>
      </header>
      <div data-kanji-paths></div>
      <div class="n5-lookup-actions">
        ${detailButton('write',item.kanji,'Cách viết và thứ tự nét')}
        ${item.courseId || !item.source ? detailButton('course-kanji',item.courseId || item.id,'Mở trong giáo trình') : ''}
      </div>
      ${verifiedLinks}
      ${item.compounds?.length ? `<section><h3>Từ vựng liên quan</h3><ul>${item.compounds.map(word =>
        `<li>${detailButton('compound',word.jp,word.jp)} ${esc(word.kana)} · ${esc(word.vi)}</li>`).join('')}</ul></section>` : ''}
      ${extraWords}
      ${item.source ? '<a href="https://www.edrdg.org/edrdg/licence.html" target="_blank" rel="noopener noreferrer" class="n5-lookup-meta">'+esc(item.source+' · '+(item.edition || 'CC BY-SA 4.0'))+'</a>' : ''}
    </div>`;
  }

  async function showForms(id, control) {
    const frame = frames.at(-1);
    if (frame.lemma?.id !== id) return;
    const {generateForms,describeForm} = await import('./morphology.js');
    if (!dialog.open || frames.at(-1) !== frame || !control.isConnected) return;
    const lemma = frame.lemma;
    const forms = generateForms(lemma);
    const keys = ['masu','masen','mashita','masenPast','negative','negativePast','te','past',
      'potential','volitional','ba','tara','passive','causative','causativePassive','imperative',
      'progressivePolite','dutyPolite','afterTe','simultaneous','optional','preparePolite','finishShortPast','continueProgressivePolite',
      'adjNeg','adjPast','adjNegPast','adjConnect','adjIf','attributive'];
    const values = keys.flatMap(key => forms.has(key) ? [describeForm(lemma,forms,key)] : []);
    control.outerHTML = values.length ? `<section><h3>${esc(GROUP_LABELS[lemma.group])}</h3>
      <div class="n5-lookup-actions">${values.map(form => detailButton('inflection',JSON.stringify([id,form.key]),form.jp + ' · ' + form.label)).join('')}</div>
      </section>` : '<p>Kho hiện tại chưa có quy tắc chia đã xác định cho mục này.</p>';
  }

  function handleDetailAction(control) {
    const {lookup:action,value} = control.dataset;
    switch (action) {
      case 'form-result': openCompletion(frames.at(-1)?.model,value,control); break;
      case 'detail-close': closeDetail(); break;
      case 'detail-appearance': app.goModule('appearance'); break;
      case 'detail-back': backDetail(); break;
      case 'audio': app.audio(value); break;
      case 'open-grammar': openDetail('grammar',value,control); break;
      case 'learn-particle':
      case 'particle-studio': app.openWorkspace('particleStudio',value?{particle:value}:undefined);break;
      case 'open-workspace': app.openWorkspace('sentenceWorkspace',{sentence:value});break;
      case 'save-personal': app.savePersonal(JSON.parse(value));break;
      case 'part':
      case 'vocab':
      case 'kanji':
      case 'lesson':
      case 'grammar':
      case 'kanji-char':
      case 'alternative':
      case 'builder':
      case 'checker':
      case 'dialog-search':
      case 'search': openDetail(action === 'search' ? 'dialog-search' : action,value,control); break;
      case 'inflection': openDetail(action,value,control,{lemma:frames.at(-1)?.lemma}); break;
      case 'word-knowledge': openDetail(action,value,control,{lemma:frames.at(-1)?.lemma}); break;
      case 'word-root': openDetail('vocab',value,control,{lemma:frames.at(-1)?.lemma,root:true}); break;
      case 'qa-check': {
        const field = control.closest('[data-qa-practice]')?.querySelector('[data-qa-reply]');
        const sentence = field?.value.trim();
        if (sentence) openDetail('checker',sentence,control,{sentence});
        else field?.focus();
        break;
      }
      case 'word-drill':
        openDetail('builder','',control,{lemma:frames.at(-1)?.lemma,form:frames.at(-1)?.form?.key});
        break;
      case 'dialog-more': {
        const frame = frames.at(-1);
        const next = frame.model.results.slice(frame.shown,frame.shown + DIALOG_RESULTS);
        dialog.querySelector('[data-dialog-results]').insertAdjacentHTML('beforeend',next.map(entry => resultCard(entry,frame.id)).join(''));
        frame.shown += next.length;
        if (frame.shown >= frame.model.results.length) control.remove();
        break;
      }
      case 'sentence-audio': {
        const analysis = frames.at(-1)?.model?.analysis;
        if (analysis) app.audio(analysis.japanese);
        break;
      }
      case 'sentence-card': {
        const analysis = frames.at(-1)?.model?.analysis;
        if (!analysis?.translation) break;
        closeDetail();
        app.addCard({title:analysis.japanese,reading:analysis.readings,description:analysis.translation,pos:'Câu mẫu',source:'N5 Master Hub'});
        break;
      }
      case 'related-vocab': {
        const item = app.item('vocab',value);
        if (item) openDetail('related-item', value);
        break;
      }
      case 'compound': {
        const item = app.findVocab(value);
        if (item) openDetail('related-item',item.id);
        else openDetail('dialog-search',value,control);
        break;
      }
      case 'forms':
        showForms(value,control).catch(() => app.message('Chưa tải được bảng chia thể.'));
        break;
      case 'copy-word':
        navigator.clipboard?.writeText(value).then(()=>app.message('Đã sao chép từ.'))
          .catch(()=>app.message('Hãy chọn chữ trong thẻ để sao chép.'));
        break;
      case 'translate-word':
        closeDetail();
        app.openTranslation(value,'ja-vi');
        break;
      case 'flag-word': {
        const term=JSON.parse(control.dataset.reviewTerm);
        const flags=readReports();
        const next=flags.some(item=>item.id===term.id) ? flags.filter(item=>item.id!==term.id) :
          [...flags,buildReport(term.reason==='Thiếu nghĩa Việt'?'Thiếu nghĩa':'Sai nghĩa',term)];
        try {
          writeReports(next);
          const marked=next.some(item=>item.id===term.id);
          control.setAttribute('aria-pressed',String(marked));
          control.textContent=marked?'Bỏ đánh dấu rà soát':'Đánh dấu để rà soát';
          const row=control.parentElement;
          const link=row.querySelector('[data-lookup="export-flags"]');
          if (!next.length) link?.remove();
          else if (!link) control.insertAdjacentHTML('afterend',detailButton('export-flags','','Tải danh sách rà soát'));
        } catch {app.message('Không lưu được đánh dấu trên thiết bị này.');}
        break;
      }
      case 'report-word': {
        const word=control.closest('.n5-lookup-word');
        const term=JSON.parse(word.querySelector('[data-review-term]').dataset.reviewTerm);
        mountQualityReport(word.querySelector('[data-word-quality]'),{...term,targetId:term.id,
          category:term.reason==='Thiếu nghĩa Việt'?'Thiếu nghĩa':'Sai nghĩa'},true);
        break;
      }
      case 'export-flags': exportReports(); break;
      case 'command-module':
        closeDetail();
        app.goModule(value);
        break;
      case 'flashcard':
        closeDetail();
        app.addCard(JSON.parse(control.dataset.term));
        break;
      case 'review':
        app.review(value).then(saved => { if (saved) control.textContent = 'Đã có trong danh sách ôn'; });
        break;
      case 'bookmark': {
        const saved=app.bookmark(value);
        control.setAttribute('aria-pressed',String(saved));
        control.textContent=saved?'Bỏ đánh dấu từ':'Đánh dấu từ';
        break;
      }
      case 'write':
        app.openCourse(() => app.write(value));
        break;
      case 'course-vocab': case 'course-kanji': case 'course-grammar':
        app.openCourse(() => app.course(action.slice(7),value));
        break;
      case 'lesson-vocab': case 'lesson-grammar':
        app.openCourse(() => app.lesson(action.slice(7),value));
        break;
      default:
        if (action.startsWith('grammar-')) {
          Promise.resolve().then(() => grammarView?.click(control)).catch(() => app.message('Chưa mở được nội dung ngữ pháp.'));
        }

    }
  }

  function cancelPreview() {
    previewRequest?.abort();
    previewModel?.translationSlot?.n5CancelTranslation?.();
    previewModel = null;
  }

  async function inspectText(text,offset,origin,current) {
    let query=text.trim();
    let position=null;
    if (offset!==null) {
      let cursor=0;
      for (const sentence of splitDocument(text)) {
        const start=text.indexOf(sentence.text,cursor);
        if (start<0) continue;
        cursor=start+sentence.text.length;
        if (offset>=start && offset<cursor) {
          query=sentence.text;
          position=offset-start;
          break;
        }
      }
    }
    if (!query || !current()) return;
    if (query.length>320) {app.openTranslation(query,'ja-vi');return;}
    if (position!==null) {
      const model=await getClient().search(query,{limit:4});
      if (!model || !current()) return;
      let cursor=0;
      for (const [index,part] of (model.analysis?.parts || []).entries()) {
        const start=query.indexOf(part.text,cursor);
        if (start<0) continue;
        cursor=start+part.text.length;
        if (position>=start && position<cursor && (part.lemma || part.grammar)) {
          openDetail('part',String(index),origin,{model,translationAllowed:false});
          return;
        }
      }
    }
    openDetail('dialog-search',query,origin,{translationAllowed:false});
  }

  async function preview(query) {
    cancelPreview();
    const controller = new AbortController();
    previewRequest = controller;
    try {
      const model = await getClient().search(query,{signal:controller.signal,limit:4});
      if (controller.signal.aborted || !model || !app.canPreview(query)) return;
      previewModel = {model,query};
      const content = previewContent(model,query);
      const translation=acceptsAutomatic(query,model.analysis) && !localTranslation(query,directionFor(query,'auto',model.analysis),model.analysis);
      app.preview(query,(content || '<p class="n5-instant-sentence">Chưa thấy kết quả tra cứu nhanh.</p>')+
        (translation?'<div data-preview-translation></div>':'')+
        button('preview-commit',query,model.homophones?.length>1 ? 'Xem tất cả từ đồng âm ('+model.homophones.length+')' : 'Xem tất cả kết quả','class="n5-instant-item"'),async preview=>{
          const slot=preview.querySelector('[data-preview-translation]');
          if (!slot || app.translationPending?.()) return;
          const view=await getTranslationView();
          if (controller.signal.aborted || previewModel?.query!==query || !slot.isConnected) return;
          previewModel.translationSlot=slot;
          // Preserve the pause before automatic translation when the local preview appears sooner.
          view.inline(slot,{text:query,analysis:model.analysis,compact:true,initialDelay:640,settings});
        });
    } catch { /* An unavailable preview leaves the current study page intact. */ }
  }

  return {render,openDetail,suspendDetail,focusFirstResult,preview,cancelPreview,inspectText,mountSentenceWorkspace,mountParticleWorkspace,
    restoreResultTab(key) {
      const tab=[...(activeArea?.querySelectorAll('[data-result-tab]')||[])].find(node=>node.dataset.resultTab===key);
      if (tab) selectKnowledge(tab);
    },
    openPalette(origin) {openDetail('palette','',origin);},
    readingMatch(query) { return getClient().search(query,{limit:14}); },
    activatePreview(control,origin=control) {
      const {lookup:action,value}=control.dataset;
      const snapshot=previewModel;
      if (!snapshot) return;
      if (action==='preview-commit') app.commitPreview(snapshot.query);
      else if (action==='form-result') openCompletion(snapshot.model,value,origin);
      else openDetail(action,value,origin,{model:{...snapshot.model,results:[...snapshot.model.results,...(snapshot.model.homophones || [])]},live:action==='dialog-search'});
    },
    focusDialogSearch() {
      if (!dialog?.open) return false;
      dialog.querySelector('[data-dialog-search] input').focus();
      return true;
    },
    warm() { return getClient().warm?.(); },
    cancelPending() { searchController?.abort(); translationView?.cancelScope(activeArea); },
    async translateInto(root,options) {
      const view=await getTranslationView();
      if (root.isConnected) view.full(root,options);
    },
  };
}
