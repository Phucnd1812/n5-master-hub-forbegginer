const assert=require('node:assert/strict');
const {before,test}=require('node:test');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'../..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const data=name=>JSON.parse(html.match(new RegExp('const '+name+' = (.+);'))[1]);
const json=name=>JSON.parse(fs.readFileSync(path.join(root,'assets',name),'utf8'));
const vocabularyRows=()=>[...json('dictionary/v1/vocab-n5.json'),
  ...json('dictionary/v1/index.json').words.flatMap(key=>json('dictionary/v1/words/'+key+'.json'))];
let engine, lexicon, morphology, rules, documentRules, text;
before(async ()=>{
  const [{createSearchEngine},{createDictionaryCatalog},lex,morph,translation,document,normalize]=await Promise.all([
    import('../../assets/search/search-engine.js'),import('../../assets/search/dictionary-catalog.js'),
    import('../../assets/search/lexicon.js'),import('../../assets/search/morphology.js'),
    import('../../assets/translation/rules.js'),import('../../assets/translation/document.js'),import('../../assets/search/text.js'),
  ]);
  lexicon=lex;morphology=morph;rules=translation;documentRules=document;text=normalize;
  const catalog=createDictionaryCatalog(async url=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(url,'utf8'))}));
  engine=await createSearchEngine({catalog,vocab:[...data('VOCAB_DATA'),...data('N5_SUPPLEMENT_VOCAB_DATA')],
    kanji:[...data('KANJI_DATA'),...data('N5_SUPPLEMENT_KANJI_DATA')],grammar:data('GRAMMAR_DATA'),
    pack:[...lex.builtInRows(json('search/builtin-dictionary.json')),
      ...['essentials','context','hotfix'].flatMap(name=>lex.jmdictRows(json('search/jmdict-'+name+'.json')))]});
});

test('Vietnamese full glosses, gloss segments, synonyms and bounded typo matches reach the correct entry',async ()=>{
  for (const [query,written] of [
    ['lo lắng',['心配','不安']],['chia tay',['別れる']],['dọn dẹp',['片付ける','掃除する']],
    ['kịp giờ',['間に合う']],['nhất định',['必ず']],['gioi thieu',['紹介']],['co don',['寂しい']],
    ['kịp thời',['間に合う']],['sắp xếp gọn',['片付ける']],['chấp thuận',['承知']],
    ['tỷ lệ',['割合']],['lưng',['背中']],['thực phẩm',['食料品']],['bàn bạc',['相談']],
    ['trượt',['滑る']],['lời mời',['招待']],['lý do',['訳']],['じどうはんばいき',['自動販売機']],
    ['あ',['あ']],['１日じゅう',['一日中']],['ふあん',['不安']],['かたづけ',['片付ける']],
  ]) {
    const {results}=await engine.search(query);
    for (const title of written) assert(results.some(row=>row.type==='vocab' && row.title===title && row.description),query+' → '+title);
  }
  const typo=await engine.search('kịp giwo');
  assert(typo.results.some(row=>row.title==='間に合う' && row.approximate));
  const {analysis}=await engine.search('watashi wa nihon e ikimasu');
  assert.equal(analysis.parts.find(part=>part.jp==='は').romaji,'wa');
  assert.equal(analysis.parts.find(part=>part.jp==='へ').romaji,'e');
  assert.equal((await engine.search('hon wo yomimasu')).analysis.parts.find(part=>part.jp==='を').romaji,'o');
  for (const [query,jp] of [['shūmatsu','週末'],['gakkou','学校'],["gen'in",'原因']]) {
    assert((await engine.search(query)).results.some(row=>row.title===jp && row.match==='exact'),query);
  }
});

test('sentence grammar links follow recognized modifiers and negative progressive forms',async ()=>{
  const lookup=async query=>(await engine.search(query)).analysis;
  const marked=async query=>{
    const analysis=await lookup(query);
    return Object.fromEntries(analysis.patterns.map(({id,indices})=>
      [id,indices.map(index=>analysis.parts[index].jp)]));
  };
  assert.deepEqual(await marked('昨日買った本をまだ読んでいません。'),{
    'relative-clause':['買った','本'],'mada-teinai':['まだ','読んでいません'],
  });
  assert.deepEqual(await marked('昨日作った料理をまだ食べていません。'),{
    'relative-clause':['作った','料理'],'mada-teinai':['まだ','食べていません'],
  });
  assert.deepEqual(await marked('本をまだ読んでいます。'),{});
  assert.deepEqual(await marked('まだです。宿題をしていません。'),{});
});

test('6.1 derives readings and translations for new sentence combinations',async ()=>{
  const cases=[
    ['昨日買った本をまだ読んでいません。','mada-teinai',/vẫn chưa đọc.*mua hôm qua/iu],
    ['薬を飲んでから寝なければなりません。','obligation',/sau khi uống thuốc.*phải đi ngủ/iu],
    ['日本へ行ったことがあります。','experience',/từng đi Nhật Bản/iu],
    ['雨が降りそうなので、傘を持っていきます。','verb-appearance',/sắp mưa.*mang theo ô/iu],
    ['もっと早く勉強を始めておけばよかったです。','te-oku',/giá mà.*bắt đầu.*sớm hơn/iu],
    ['もう帰っちゃったの？','question-no',/về rồi à/iu],
    ['何してるの？','question-no',/đang làm gì vậy/iu],
    ['雪が降りそうなので、駅まで歩きます。','verb-appearance',/tuyết rơi.*đi bộ đến nhà ga/iu],
    ['もう食べちゃったの？','question-no',/ăn rồi à/iu],
    ['何読んでるの？','question-no',/đang đọc gì vậy/iu],
    ['さっき借りた雑誌をまだ返していません。','relative-clause',/chưa trả lại tạp chí.*mượn lúc nãy/iu],
  ];
  for (const [jp,grammar,vi] of cases) {
    const {analysis}=await engine.search(jp);
    assert.equal(analysis?.coverage,1,jp);
    assert(analysis.grammar.includes(grammar),jp);
    assert(analysis.readings && !analysis.readings.includes('[…]'),jp);
    assert.match(rules.localTranslation(jp,'ja-vi',analysis)?.translatedText || '',vi,jp);
  }
  const {analysis}=await engine.search('もっと早く勉強を始めておけばよかったです。');
  assert.deepEqual(analysis.parts.find(part=>part.form?.key==='prepareBa').form.steps.map(step=>step.jp),
    ['始める','始めて','始めておく','始めておけば']);
  assert.match(rules.localTranslation(analysis.original,'ja-vi',analysis).literalTranslation,/nếu.*thì tốt rồi/iu);
  const {analysis:relative}=await engine.search('昨日買った本をまだ読んでいません。');
  const clause=relative.phrases.find(phrase=>phrase.label==='Mệnh đề bổ nghĩa danh từ');
  assert.deepEqual(clause.indices.map(index=>relative.parts[index].jp),['昨日','買った','本']);
  const {analysis:call}=await engine.search('電話をかける');
  assert(call.parts.some(part=>part.sense?.meaning==='gọi điện thoại'));
  assert(!call.grammar.includes('potential'));
  const {analysis:unknown}=await engine.search('未登録語'.repeat(70)+'を調べています。');
  assert(unknown && rules.localTranslation(unknown.original,'ja-vi',unknown)==null);
});

test('advanced conjugation finds the root, ordered transformations and alternative voices',async ()=>{
  const cases=[
    ['食べさせられました','食べる','causativePassivePolitePast'],['行かなければならない','行く','duty'],
    ['読めませんでした','読む','potentialPoliteNegativePast'],['忘れちゃった','忘れる','finishShortPast'],
    ['やっておきます','やる','preparePolite'],['見られなかった','見る','potentialNegativePast'],
    ['知らなかった','知る','negativePast'],['帰りたくない','帰る','desireNegative'],['してしまいました','する','finishPolitePast'],
    ['来られませんでした','来る','potentialPoliteNegativePast'],['勉強し続けています','勉強する','continueProgressivePolite'],
    ['飲んじゃった','飲む','finishShortPast'],['食べ続けている','食べる','continueProgressive'],
    ['書かれています','書く','passiveProgressivePolite'],['買っておいた','買う','preparePast'],
  ];
  for (const [query,root,key] of cases) {
    const {analysis,forms}=await engine.search(query);
    const form=[...forms.map(item=>item.form),...analysis.parts.map(part=>part.form)].find(row=>row?.lemma.jp===root && row.key===key);
    assert(form?.meaning && form.grammar && form.steps.length>=3,query);
    assert.equal(form.steps[0].jp,root);
    assert.equal(form.steps.at(-1).jp,query);
  }
  for (const [query,alternative] of [['見られなかった','passiveNegativePast'],['来られませんでした','passivePoliteNegativePast']]) {
    assert((await engine.search(query)).analysis.parts[0].alternatives.some(option=>option.form.key===alternative),query);
  }
});

test('every extended-dictionary homophone group is reachable through full search', {timeout:90_000},async t=>{
  const groups=new Map();
  for (const [,jp,kana] of vocabularyRows()) {
    if (!groups.has(kana)) groups.set(kana,new Set());
    groups.get(kana).add(text.japaneseKey(jp));
  }
  let checked=0;
  for (const [kana,heads] of groups) {
    if (heads.size<2) continue;
    const {results,homophones}=await engine.search(kana);
    const observed=new Set([...homophones,...results].filter(row=>row.type==='vocab' && row.reading===kana)
      .flatMap(row=>[row.title,...(row.aliases || [])]).map(text.japaneseKey));
    for (const head of heads) assert(observed.has(head),kana+' → '+head);
    checked++;
  }
  assert(checked>=2_000,checked+' homophone groups');
  t.diagnostic(checked+' groups in the extended catalog');
});

test('five base conjugations agree with independent kana paradigms for the entire verified catalog',t=>{
  const verified=[...lexicon.catalogRows(vocabularyRows()),
    ...['essentials','context','hotfix'].flatMap(name=>lexicon.jmdictRows(json('search/jmdict-'+name+'.json'))),
    ...data('VOCAB_DATA'),...data('N5_SUPPLEMENT_VOCAB_DATA')]
    .filter(row=>/^(?:I|II|III)$/.test(row.verifiedGroup || '') || /^Động từ nhóm (?:I|II|III)\b/u.test(row.pos));
  const unique=new Map(verified.map(morphology.makeLemma).map(row=>[[row.jp,row.kana,row.group].join('/'),row]));
  // Dictionaries of conjugation endings, grouped by surface form instead of using the engine's transform table.
  const keys=['masu','negative','te','past','ba'];
  const godan={
    'ます':{う:'います',く:'きます',ぐ:'ぎます',す:'します',つ:'ちます',ぬ:'にます',ぶ:'びます',む:'みます',る:'ります'},
    'ない':{う:'わない',く:'かない',ぐ:'がない',す:'さない',つ:'たない',ぬ:'なない',ぶ:'ばない',む:'まない',る:'らない'},
    'て':{う:'って',く:'いて',ぐ:'いで',す:'して',つ:'って',ぬ:'んで',ぶ:'んで',む:'んで',る:'って'},
    'た':{う:'った',く:'いた',ぐ:'いだ',す:'した',つ:'った',ぬ:'んだ',ぶ:'んだ',む:'んだ',る:'った'},
    'ば':{う:'えば',く:'けば',ぐ:'げば',す:'せば',つ:'てば',ぬ:'ねば',ぶ:'べば',む:'めば',る:'れば'},
  };
  let checked=0;
  for (const lemma of unique.values()) {
    const {kana,group,jp}=lemma;
    let expected;
    if (group==='II') expected=['ます','ない','て','た','れば'].map(end=>kana.slice(0,-1)+end);
    else if (group==='III') {
      const ends=kana.endsWith('くる')?['きます','こない','きて','きた','くれば']:['します','しない','して','した','すれば'];
      expected=ends.map(end=>kana.slice(0,-2)+end);
    } else {
      expected=Object.values(godan).map(end=>kana.slice(0,-1)+end[kana.at(-1)]);
      if (/^(?:い|ゆ)く$/.test(kana) || /[行逝]く$/.test(jp)) {
        expected[2]=kana.slice(0,-1)+'って';expected[3]=kana.slice(0,-1)+'った';
      }
      if (kana==='ある') expected[1]='ない';
      if (/^(?:いらっしゃる|おっしゃる|くださる|なさる|ござる)$/.test(kana)) expected[0]=kana.slice(0,-1)+'います';
    }
    const forms=morphology.generateForms(lemma);
    assert.deepEqual(keys.map(key=>forms.get(key)?.kana),expected,jp+' '+kana+' '+group);
    checked++;
  }
  assert(checked>1_000,checked+' verified conjugation groups');
  t.diagnostic(checked+' verified written/reading/group combinations and '+checked*keys.length+' form assertions');
});

test('translation preserves syntax, politeness, negation, and fallback on independent example assertions',async ()=>{
  for (const [jp,expected] of [
    ['昨日買った本をまだ読んでいません。',/vẫn chưa đọc.*sách.*mua.*hôm qua/iu],
    ['明日までに宿題を終わらせなければなりません。',/chậm nhất.*ngày mai.*phải.*hoàn thành.*bài tập/iu],
    ['財布を家に忘れてしまいました。',/quên ví.*ở nhà/iu],
    ['せっかく日本に来たのに、富士山が見えませんでした。',/mặc dù.*đến Nhật Bản.*không nhìn thấy.*Phú Sĩ/iu],
    ['先生に作文を直していただきました。',/được thầy\/cô.*sửa.*bài văn/iu],
    ['電車に乗り遅れないように、早めに家を出ました。',/(?:rời nhà|ra khỏi nhà) sớm.*không lỡ tàu/iu],
    ['日本語が話せるようになりたいです。',/muốn.*nói tiếng Nhật/iu],
    ['一緒に昼ご飯を食べませんか。',/ăn cơm trưa.*cùng nhau.*nhé\?/iu],
    ['明日は雨が降るかもしれないので、傘を持っていったほうがいいです。',/có thể mưa.*nên mang theo ô/iu],
    ['この本は子供でも読めるように、簡単な言葉で書かれています。',/sách này.*được viết.*đơn giản.*ngay cả trẻ em.*đọc/iu],
    ['お茶を飲んでから、本を読みます',/sau khi uống trà.*đọc sách/iu],
    ['「水を飲みます」と言いました。',/đã nói.*uống nước/iu],
    ['本を読んでいます',/đang đọc sách/iu],
    ['本を食べるかもしれませんが、昔の教科書です。',null],
    ['見られなかった',null],
  ]) {
    const {analysis}=await engine.search(jp);
    const translated=rules.localTranslation(jp,'ja-vi',analysis);
    if (expected) assert.match(translated?.translatedText || '',expected,jp);
    else assert.equal(translated,null,jp);
  }
  assert(!documentRules.acceptsAutomatic('玄関',(await engine.search('玄関')).analysis));
  for (const question of ['ご飯を食べます？','ごはんをたべます？','gohan wo tabemasu?']) {
    assert.equal((await engine.search(question)).analysis?.translation || '','',question);
  }
  assert(documentRules.acceptsAutomatic('資料を整理しなければいけません',null));
  assert(documentRules.acceptsAutomatic('明日の朝までに提出しなければならないので、手伝ってください',null));
  assert.match(rules.translateVietnamese('Bạn ăn trưa cùng tôi không?').japaneseText,/食べませんか/);
  const unknown='旧友と道でばったり出くわしたときには、あまりのことにそれきり声も出なかったのです。';
  const short='私は学生です。';
  const analyze=async value=>(await engine.search(value)).analysis;
  const signal=new AbortController().signal;
  const mixed=await documentRules.translateDocument(short+'\n'+unknown,'ja-vi',null,analyze,signal);
  assert.equal(mixed.result,null);
  assert.equal(mixed.unresolved,1);
  assert.equal(mixed.verified.length,1);
  for (const length of [321,2988]) {
    const repeated=(short+'\n').repeat(Math.ceil(length/(short.length+1))).slice(0,length);
    assert(documentRules.acceptsAutomatic(repeated,null),length);
    const result=await documentRules.translateDocument(repeated,'ja-vi',null,analyze,signal);
    assert.equal(result.result,null);
    assert(result.unresolved>0);
  }
});

test('over 200 authored Japanese references survive real dictionary analysis and punctuation variants',async t=>{
  const {SEARCH_TOPICS,SEARCH_LESSONS}=await import('../../assets/grammar/search-data.js');
  const all=[...lexicon.CURATED_SENTENCES,...[...SEARCH_TOPICS,...SEARCH_LESSONS].flatMap(guide=>guide.examples)];
  const references=new Map();
  for (const [jp,kana,vi] of all) {
    const key=text.japaneseKey(jp);
    if (!references.has(key)) references.set(key,{jp,kana,vi});
  }
  let caseCount=0;
  for (const {jp,vi} of references.values()) {
    const query=caseCount%2===0 ? jp.replace(/[。]$/u,'') : jp;
    const {analysis}=await engine.search(query);
    assert.equal(rules.localTranslation(query,'ja-vi',analysis)?.translatedText,vi,jp);
    caseCount++;
  }
  assert(caseCount>=200);
  t.diagnostic(caseCount+' integration cases against authored reference translations');
});

test('furigana suggestions preserve real particles and trust only validated form readings',async ()=>{
  const {normalizeFlatFurigana,readingsFromLookup}=await import('../../assets/search/furigana-normalizer.js');
  const readings=async word=>readingsFromLookup(await engine.search(word),word);
  const form=async word=>{
    const parts=(await engine.search(word)).analysis?.parts || [];
    return parts.length===1 && parts[0].form ? parts[0].kana : '';
  };
  for (const [given,expected] of [
    ['私は日に本ほん語ごを勉べん強きょうしています。','私は日本語を勉強しています。'],
    ['私わたしは日に本ほん語ごを勉べん強きょうしています。','私は日本語を勉強しています。'],
    ['玄げん関かんで靴くつを脱ぬぎます。','玄関で靴を脱ぎます。'],
  ]) {
    assert.equal((await normalizeFlatFurigana(given,readings,form))?.text,expected,given);
  }
  for (const given of ['玄関で靴を脱ぎます。','窓の外に子供がいます。','日が沈みます。','ただ置いておきます。']) {
    assert.equal(await normalizeFlatFurigana(given,readings,form),null,given);
  }
});

test('flat furigana detection works across headwords with verified readings and leaves okurigana intact',async t=>{
  const {normalizeFlatFurigana}=await import('../../assets/search/furigana-normalizer.js');
  const byWritten=new Map();
  for (const [,jp,kana] of vocabularyRows()) {
    if (!byWritten.has(jp)) byWritten.set(jp,new Set());
    byWritten.get(jp).add(kana);
  }
  const readings=jp=>[...byWritten.get(jp) || []];
  let recovered=0, unchanged=0;
  for (const [jp,choices] of byWritten) {
    if (/[\p{Script=Han}].*[\p{Script=Hiragana}]/u.test(jp)) {
      assert.equal(await normalizeFlatFurigana(jp,readings),null,jp);
      unchanged++;
    }
    if (!/^\p{Script=Han}{2,6}$/u.test(jp) || choices.size!==1) continue;
    const [reading]=choices;
    if (!text.IS_KANA.test(text.hiragana(reading))) continue;
    assert.equal((await normalizeFlatFurigana(jp+reading,readings))?.text,jp);
    recovered++;
  }
  assert(recovered>=10_000 && unchanged>=4_000);
  t.diagnostic(recovered+' annotated compounds and '+unchanged+' valid mixed-script headwords');
});

test('literal spellings, symbols and extended Katakana use exact dictionary routes',async ()=>{
  for (const [query,expected] of [
    ['Ｔシャツ','Tシャツ'],['ＡＴＭ','ATM'],['TVゲーム','TVゲーム'],['ＤＶＤプレーヤー','DVDプレーヤー'],
    ['dyuetto','デュエット'],['dyuo','デュオ'],['purodyuusaa','プロデューサー'],['〒','郵便'],['＆','&'],
  ]) {
    const {results}=await engine.search(query);
    assert(results.some(row=>row.type==='vocab' && row.title===expected && row.match==='exact'),query);
  }
  assert.equal(text.romanize('でゅえっと'),'dyuetto');
});

test('contextual glosses disambiguate かける without replacing an explicit homophone',async ()=>{
  const {collocationsFor}=await import('../../assets/search/context-senses.js');
  assert(collocationsFor('切る','きる').some(item=>item.phrase==='紙を切る'));
  assert.deepEqual(collocationsFor('着る','きる'),[]);
  for (const [query,meaning] of [
    ['電話をかける','gọi điện thoại'],['眼鏡をかけています。','đeo kính'],
    ['時間をかける','dành thời gian'],['腰をかける','ngồi xuống'],['迷惑をかける','gây phiền phức'],
  ]) {
    const {analysis}=await engine.search(query);
    assert(analysis.parts.some(part=>part.sense?.meaning===meaning),query);
    const vi=rules.localTranslation(query,'ja-vi',analysis)?.translatedText || '';
    assert(vi.toLowerCase().includes(meaning),query+' → '+vi);
  }
  const {analysis}=await engine.search('電話を描ける');
  assert(analysis.parts.some(part=>part.lemma?.jp==='描く' && !part.sense));
});

test('conversation and causal meaning survive offline, with ambiguous sentences routed to fallback',async ()=>{
  for (const [jp,expected] of [
    ['電車が遅れたせいで、約束の時間に間に合いませんでした。',/tàu.*trễ.*không kịp.*giờ hẹn/iu],
    ['ちょっと待ってくれない？',/chờ.*chút.*\?/iu],
    ['もう帰っちゃった',/về.*rồi/iu],
    ['何してるの？',/đang.*làm gì.*\?/iu],
  ]) {
    const {analysis}=await engine.search(jp);
    assert.match(rules.localTranslation(jp,'ja-vi',analysis)?.translatedText || '',expected,jp);
  }
  for (const jp of [
    '雨が降りそうだったので、出かける前に傘を持っていくことにしました。',
    '昨日先生に勧められた本を読んでみました。',
    '日本語が上手になったからといって、勉強をやめるわけにはいきません。',
  ]) {
    const {analysis}=await engine.search(jp);
    assert.equal(rules.localTranslation(jp,'ja-vi',analysis),null,jp);
    assert(documentRules.acceptsAutomatic(jp,analysis),jp);
  }
  assert.match(rules.translateVietnamese('xin cho mot chut')?.japaneseText || '',/待って/u);
  assert.match(rules.translateVietnamese('toi dang deo kinh')?.japaneseText || '',/眼鏡.*かけて/u);
});
