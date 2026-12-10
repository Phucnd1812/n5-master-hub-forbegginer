import {escapeResult as esc} from '../search/result-ui.js';
import {gradeParticles,particleExercises as exercises,particleMistake,readParticleStats,recordParticleAttempt} from './particle-studio.js';
import {GRAMMAR_BY_ID} from '../search/grammar-data.js';

const sections=[
  ['Chủ đề, chủ thể và đối tượng',[['は','topic'],['が','subject'],['を','object']]],
  ['Địa điểm, hướng, mốc và nguồn',[['に','particle-ni'],['で','particle-de'],['へ','particle-e'],['から','particle-kara'],['まで','particle-kara']]],
  ['Quan hệ và phạm vi',[['と','particle-to'],['も','particle-mo'],['の','particle-no'],['や','g11b_6'],['より','g12a_1']]],
];
const comparisons=[
  ['は・が','compare:topic-subject','Chọn は để đặt chủ đề. Chọn が để làm nổi bật chủ thể, như khi trả lời “ai?”.','は'],
  ['に・で・へ','compare:ni-de-e','Điểm đến dùng に hoặc へ tùy trọng tâm. Nơi hành động diễn ra thường dùng で.','に'],
  ['を・が','compare:wo-ga','を đánh dấu đối tượng của hành động. が có thể đánh dấu đối tượng của một số vị ngữ khả năng hoặc sở thích.','を'],
  ['に・と','compare:ni-to','に chỉ đối tượng nhận lời nói. と nhấn mạnh cùng trò chuyện.','と'],
  ['から・まで','particle-kara','から nêu điểm bắt đầu. まで nêu điểm kết thúc của một khoảng, còn までに đặt hạn hoàn thành.','から'],
];
const tabs=[['learn','Học kiến thức'],['compare','So sánh'],['practice','Luyện tập'],['weakness','Điểm yếu của tôi']];
const button=(key,label,value='',attrs='')=>'<button type="button" class="n5-lookup-chip" data-particle-action="'+key+
  '" data-value="'+esc(value)+'" '+attrs+'>'+esc(label)+'</button>';

export function mountParticleWorkspace(root,hooks) {
  const {ruby,reading,toggleReading,review,mistake,courseItem,open,exerciseId,particle}=hooks;
  const lessons=new Map(exercises.flatMap(exercise=>{
    const lesson=courseItem(exercise.course)?.lesson;
    return lesson?[[exercise.id,lesson]]:[];
  }));
  const particles=sections.flatMap(([,rows])=>rows.map(([kana])=>kana));
  const filterValues=[
    ...[...new Set(lessons.values())].map(lesson=>['lesson:'+lesson,'Bài '+lesson]),
    ...[...new Set(exercises.map(set=>set.section))].map(section=>['section:'+section,section]),
    ...particles.map(kana=>['particle:'+kana,kana]),
    ...comparisons.map(([group])=>['group:'+group,group+' · Nhóm dễ nhầm']),
  ];
  let filter=particles.includes(particle)?'particle:'+particle:'all';
  if (exerciseId) filter='all';
  let view='practice', active=0, answers=[], result=null;
  let deck=filtered();
  let index=Math.max(0,deck.findIndex(exercise=>exercise.id===exerciseId));
  let set=deck[index];
  root.innerHTML='<div role="tablist" class="n5-workspace-tabs" aria-label="Các phần luyện trợ từ">'+tabs.map(([id,label])=>
    button('tab',label,id,'role="tab" id="n5-particle-'+id+'" aria-controls="n5-particle-pane"')).join('')+
    '</div><div class="n5-particle-columns"><section role="tabpanel" class="n5-workspace-sheet" id="n5-particle-pane"></section>'+
    '<aside class="n5-workspace-sheet n5-particle-related" data-particle-related></aside></div>';
  const pane=root.querySelector('[role=tabpanel]');
  const related=root.querySelector('[data-particle-related]');

  function filtered() {
    const [kind,value]=filter.split(':');
    return exercises.filter(exercise=>kind==='all' ||
      kind==='lesson' && lessons.get(exercise.id)===value ||
      kind==='section' && exercise.section===value ||
      kind==='particle' && exercise.accepted.some(slot=>slot.includes(value)) ||
      kind==='group' && exercise.accepted.flat().some(kana=>value.split('・').includes(kana)));
  }

  function renderLearn() {
    return sections.map(([title,rows])=>'<section class="n5-workspace-section"><h2>'+esc(title)+'</h2>'+rows.map(([kana,id])=>{
      const lesson=courseItem(id);
      const topic=GRAMMAR_BY_ID.get(id) || (lesson && {...lesson,examples:[],formula:lesson.title});
      const example=topic?.examples[0] || (lesson?.examples?.[0] &&
        [lesson.examples[0].jp,lesson.examples[0].audio,lesson.examples[0].vi]);
      return '<article class="n5-particle-row"><h3 lang="ja">'+kana+'</h3>'+(topic?
        '<p>'+esc(topic.meaning || '')+'</p><p><strong>Công thức</strong> <span lang="ja">'+esc(topic.formula)+'</span></p>'+
        (example?'<p lang="ja">'+ruby(example[0],example[1])+'</p><p>'+esc(example[2])+'</p>':'')+
        '<p>'+esc(topic.avoid || topic.conditions || '')+'</p>':'')+
        '<div class="n5-lookup-actions">'+button('grammar','Mở bài ngữ pháp',id)+button('practice','Luyện '+kana,kana)+'</div></article>';
    }).join('')+'</section>').join('');
  }

  function renderCompare() {
    return '<h2>Đối chiếu theo ngữ cảnh</h2>'+comparisons.map(([title,id,note])=>
      '<article class="n5-particle-row"><h3 lang="ja">'+title+'</h3><p>'+esc(note)+'</p><div class="n5-lookup-actions">'+
      button('grammar','Xem ví dụ và phân tích',id)+button('group','Luyện cách chọn',title)+'</div></article>').join('');
  }

  function renderPractice() {
    return '<div class="n5-workspace-inline"><label>Phạm vi luyện <select name="particle-filter"><option value="all">Tổng hợp</option>'+
      filterValues.map(([id,label])=>'<option value="'+esc(id)+'" '+(filter===id?'selected':'')+'>'+esc(label)+'</option>').join('')+
      '</select></label>'+button('reading','Furigana','',`aria-pressed="${reading()}"`)+'</div>'+
      '<h2 class="n5-particle-heading">'+esc(set.section)+'<span data-usagi-slot="study"></span></h2><p>'+esc(set.context)+'</p>'+
      '<div class="n5-particle-exercise" lang="ja">'+set.chunks.map((part,i)=>'<span class="n5-particle-clause">'+ruby(part,set.readings[i])+
        (i<set.slots.length?button('slot',answers[i]||'（　）',i,'aria-label="Ô trợ từ '+(i+1)+(answers[i]?', '+esc(answers[i]):', chưa chọn')+
          '" aria-pressed="'+(i===active)+'" '+(result?'disabled':'')):'')+'</span>').join(' ')+'</div>'+
      (!result?'<div class="n5-particle-options"><span>Chọn trợ từ cho ô '+(active+1)+'</span><div class="n5-lookup-actions" lang="ja">'+
        set.slots[active].map(([kana])=>button('answer',kana,kana)).join('')+'</div></div>':'')+
      '<details '+(pane.querySelector('[data-particle-hint]')?.open?'open':'')+
        ' data-particle-hint><summary>Gợi ý suy luận</summary><p>'+esc(set.hint)+'</p></details>'+
      '<div class="n5-lookup-actions">'+button('check','Kiểm tra','',result?'disabled':'')+
        button('next','Câu tiếp theo')+'</div>'+
      '<span data-usagi-slot="practice"></span><p role="status" data-particle-feedback>'+(!result?'':result.correct?'Đúng trong ngữ cảnh này.':'Đối chiếu từng lựa chọn bên dưới.')+'</p>'+
      (result?'<p>'+esc(set.vi)+'</p><ol data-particle-reasons>'+result.slots.map(({correct,value,reason,expected})=>'<li><strong lang="ja">'+esc(value)+
        '</strong> · '+esc(reason)+(correct?'':' <strong>Cách phù hợp</strong> '+esc(expected.map(([kana,why])=>kana+' '+why).join(' ')))+'</li>').join('')+'</ol>':'');
  }

  function renderWeakness() {
    const stats=readParticleStats();
    if (!stats.total) return '<h2>Điểm yếu của tôi</h2><p>Hãy kiểm tra một câu để xem thống kê.</p>'+button('tab','Bắt đầu luyện','practice');
    const byParticle=new Map(), byFunction=new Map();
    for (const exercise of exercises) {
      stats.details[exercise.id]?.slots.forEach(([seen,correct],i)=>{
        if (!seen) return;
        for (const [table,label] of [[byParticle,exercise.accepted[i].join('／')],[byFunction,exercise.section]]) {
          const item=table.get(label)||[0,0];
          table.set(label,[item[0]+seen,item[1]+correct]);
        }
      });
    }
    const counts=table=>[...table].map(([label,[seen,correct]])=>'<li>'+esc(label)+' · '+correct+'/'+seen+' ô đúng</li>').join('');
    const errors=exercises.filter(exercise=>stats.details[exercise.id]?.errors>0);
    const pairs=Object.entries(stats.pairs).sort((a,b)=>b[1]-a[1]).slice(0,5);
    return '<h2>Điểm yếu của tôi</h2><p>'+stats.correct+'/'+stats.total+' câu đúng</p>'+
      (byParticle.size?'<h3>Theo trợ từ</h3><ul>'+counts(byParticle)+'</ul><h3>Theo chức năng</h3><ul>'+counts(byFunction)+'</ul>':'')+
      (pairs.length?'<h3>Cặp thường nhầm</h3><ul>'+pairs.map(([pair,amount])=>'<li>'+esc(pair)+' · '+amount+' lượt</li>').join('')+'</ul>':'')+
      (errors.length?'<h3>Luyện lại câu đã sai</h3><div class="n5-lookup-actions">'+errors.map(exercise=>button('retry',exercise.context,exercise.id)).join('')+'</div>':'')+
      button('mistakes','Mở Sổ tay câu sai')+button('smart-study','Mở Smart Study');
  }

  function render() {
    for (const tab of root.querySelectorAll('[role=tab]')) {
      const selected=tab.dataset.value===view;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected?0:-1;
    }
    pane.setAttribute('aria-labelledby','n5-particle-'+view);
    pane.innerHTML={learn:renderLearn,compare:renderCompare,practice:renderPractice,weakness:renderWeakness}[view]();
    related.innerHTML='<h2>Kiến thức liên quan</h2><div class="n5-lookup-actions">'+button('grammar','So sánh ngữ pháp','library:compare')+
      button('grammar','Mẫu của câu hiện tại',set.grammar)+(set.course?button('review','Thêm bài liên quan vào ôn tập',set.course):'')+
      (result?button('save','Lưu câu vào từ điển cá nhân'):'')+'</div>';
  }

  function start() { set=deck[index];active=0;answers=[];result=null;render(); }
  function changeFilter(value) {filter=value;deck=filtered();index=0;view='practice';start();}
  root.addEventListener('change',event=>{
    if(event.target.name==='particle-filter') {
      changeFilter(event.target.value);
      pane.querySelector('select').focus();
    }
  });
  root.addEventListener('keydown',event=>{
    if (!event.target.matches('[role=tab]') || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    const current=tabs.findIndex(([id])=>id===view);
    const next=event.key==='Home'?0:event.key==='End'?tabs.length-1:(current+(event.key==='ArrowLeft'?tabs.length-1:1))%tabs.length;
    view=tabs[next][0];
    render();
    root.querySelector('[role=tab][aria-selected="true"]').focus();
  });
  root.addEventListener('click',event=>{
    const control=event.target.closest('[data-particle-action]');
    if (!control) return;
    const {particleAction:action,value}=control.dataset;
    switch (action) {
      case 'tab': view=value;render();break;
      case 'practice': changeFilter('particle:'+value);break;
      case 'group': changeFilter('group:'+value);break;
      case 'retry': filter='all';deck=filtered();index=deck.findIndex(item=>item.id===value);view='practice';start();break;
      case 'slot': active=Number(value);render();pane.querySelector('[data-particle-action=slot][aria-pressed=true]').focus({preventScroll:true});break;
      case 'answer': {
        const filled=active;
        answers[filled]=value;
        const next=set.slots.findIndex((_,i)=>!answers[i]);
        if (next>=0) active=next;
        render();
        (pane.querySelector('[data-particle-action=answer]') || pane.querySelector('[data-particle-action=check]'))?.focus({preventScroll:true});
        break;
      }
      case 'reading': toggleReading();render();pane.querySelector('[data-particle-action=reading]').focus({preventScroll:true});break;
      case 'next': index=(index+1)%deck.length;start();pane.querySelector('[data-particle-action=slot]').focus();break;
      case 'check': {
        if (result) return;
        result=gradeParticles(set,answers);
        if (!result) {pane.querySelector('[data-particle-feedback]').textContent='Hãy điền đủ các ô trợ từ.';return;}
        try {recordParticleAttempt(set,result);} catch {hooks.message('Chưa lưu được thống kê trên thiết bị.');}
        render();
        hooks.feedback?.(result.correct?'celebrate':'encourage',pane.querySelector('[data-usagi-slot=practice]'));
        if (!result.correct) Promise.resolve(mistake(particleMistake(set,answers,result))).catch(()=>hooks.message('Chưa lưu được câu sai.'));
        break;
      }
      case 'save': {
        // Save an authored accepted answer with its Vietnamese teaching context.
        const jp=set.chunks.map((part,i)=>part+(set.accepted[i]?.[0]||'')).join('');
        hooks.save?.({kind:'sentence',title:jp,meaning:set.vi,source:'Particle Studio'});
        break;
      }
      case 'review': Promise.resolve(review(value)).then(saved=>{if(saved) control.textContent='Đã có trong danh sách ôn';});break;
      case 'grammar': open('grammar',value,control);break;
      case 'mistakes': open('mistakes','',control);break;
      case 'smart-study': open('smartStudy','',control);break;
    }
  });
  render();
  hooks.feedback?.('study',pane.querySelector('[data-usagi-slot=study]'));
  root.n5RefreshReading=()=>root.querySelectorAll('rt').forEach(node=>{node.hidden=!reading();});
}
