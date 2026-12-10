import {escapeResult as esc} from '../search/result-ui.js';

const STORAGE = 'n5_particle_practice_v1';
const SETS = [
  {id:'library-action', section:'Chủ đề và sự kiện', context:'Bạn kể về thói quen của mình ở thư viện.',
    chunks:['私','図書館','本','読みます。'], readings:['わたし','としょかん','ほん','よみます。'],
    grammar:'compare:topic-subject', course:'g1a_1', hint:'Tìm chủ đề, nơi hành động diễn ra và đối tượng được đọc.',
    slots:[
      [['は','Nêu chủ đề đang nói tới.'],['が','Cũng dùng được khi làm nổi bật ai là người đọc.'],['を','私 là người đọc, không phải thứ được đọc.']],
      [['で','Đánh dấu nơi diễn ra hành động đọc.'],['に','Dùng với đích đến hoặc nơi tồn tại trong các mẫu khác.'],['へ','Đánh dấu hướng di chuyển.']],
      [['を','Đánh dấu đối tượng của 読む.'],['が','Câu này dùng 読む, chưa có dạng khả năng như 読めます.'],['と','Không dùng để đánh dấu tân ngữ trực tiếp.']],
    ], accepted:[['は','が'],['で'],['を']]},
  {id:'park-destination', section:'Không gian và thời gian', context:'Bạn sẽ đi đến công viên vào Chủ nhật.',
    chunks:['日曜日','公園','行きます。'], readings:['にちようび','こうえん','いきます。'],
    grammar:'compare:ni-e', course:'g6b_7', hint:'Chỗ đầu là mốc thời gian. Chỗ sau là nơi hướng đến.',
    slots:[
      [['に','Đánh dấu thời điểm cụ thể.'],['へ','Chủ nhật là thời điểm, không phải hướng di chuyển.'],['で','Địa điểm diễn ra hành động mới dùng で trong mẫu này.']],
      [['に','Nhấn đích đến.'],['へ','Nhấn hướng đi.'],['で','Đây là đích của 行く, không phải nơi thực hiện một hoạt động khác.']],
    ], accepted:[['に'],['に','へ']]},
  {id:'existence', section:'Không gian và thời gian', context:'Bạn báo cho một người biết vị trí của chìa khóa.',
    chunks:['机の上','鍵があります。'], readings:['つくえのうえ','かぎがあります。'],
    grammar:'compare:ni-de', course:'g5a_3', hint:'Xét vị ngữ あります chỉ sự tồn tại.',
    slots:[[['に','Đánh dấu nơi chìa khóa tồn tại.'],['で','Dùng cho nơi diễn ra sự kiện hay hành động trong mẫu khác.'],['を','Không đánh dấu vị trí của vật đang tồn tại.']]], accepted:[['に']]},
  {id:'companion', section:'Quan hệ và phạm vi', context:'Bạn xem phim cùng một người bạn.',
    chunks:['友達','映画を見ます。'], readings:['ともだち','えいがをみます。'],
    grammar:'compare:ni-to', hint:'Người này cùng thực hiện hành động với bạn.',
    slots:[[['と','Nêu người cùng tham gia.'],['に','Có thể chỉ người nhận trong mẫu cho, gửi hoặc nói.'],['で','Có thể chỉ nơi hoặc phương tiện, không chỉ bạn đồng hành ở đây.']]], accepted:[['と']]},
  {id:'also', section:'Quan hệ và phạm vi', context:'Bạn đã nói có mua táo. Bây giờ hãy nhấn mạnh rằng bạn mua cả cam.',
    chunks:['みかん','買いました。'], readings:['みかん','かいました。'],
    grammar:'particle-mo', hint:'Cần biểu thị sự bổ sung đối với thứ đã nói.',
    slots:[[['も','Nêu thêm cam vào những thứ đã mua.'],['を','Câu đúng ngữ pháp nhưng chỉ nêu tân ngữ, thiếu ý “cả cam”.'],['が','Cam là thứ được mua, không phải chủ thể của 買う.']]], accepted:[['も']]},
  {id:'ownership', section:'Quan hệ và phạm vi', context:'Bạn chỉ một cuốn từ điển thuộc về giáo viên.',
    chunks:['先生','辞書です。'], readings:['せんせい','じしょです。'],
    grammar:'particle-no', hint:'Hai danh từ có quan hệ sở hữu trong cụm.',
    slots:[[['の','Nối người sở hữu và đồ vật.'],['と','Sẽ liệt kê giáo viên cùng từ điển, không thể hiện sở hữu.'],['へ','Chỉ hướng đi trong cấu trúc khác.']]], accepted:[['の']]},
  {id:'interval', section:'Không gian và thời gian', context:'Bạn làm việc suốt khoảng từ 9 giờ đến 5 giờ.',
    chunks:['九時','五時','働きます。'], readings:['くじ','ごじ','はたらきます。'],
    grammar:'compare:deadline', hint:'Phân biệt mốc bắt đầu và mốc kết thúc của một khoảng.',
    slots:[
      [['から','Nêu điểm bắt đầu.'],['まで','Đánh dấu điểm kết thúc, trái với ngữ cảnh.'],['より','Đúng với nghĩa “kể từ” nhưng có sắc thái trang trọng hơn.']],
      [['まで','Nêu điểm cuối của khoảng làm việc.'],['までに','Nêu hạn chót phải hoàn thành một việc, khác với duy trì công việc.'],['から','Đánh dấu mốc bắt đầu.']],
    ], accepted:[['から','より'],['まで']]},
  {id:'list', section:'Quan hệ và phạm vi', context:'Nêu sách và vở làm hai ví dụ về những thứ đã mua. Danh sách còn những món khác.',
    chunks:['本','ノートを買いました。'], readings:['ほん','ノートをかいました。'],
    grammar:'g11b_6', hint:'Danh sách mang tính ví dụ, còn có món khác.',
    slots:[[['や','Liệt kê không hết các ví dụ.'],['と','Liệt kê những món được nêu, thiếu dấu hiệu “ví dụ như” của bài.'],['の','Nối danh từ theo quan hệ bổ nghĩa, không liệt kê.']]], accepted:[['や']]},
  {id:'compare', section:'Quan hệ và phạm vi', context:'Bạn thấy mùa xuân ấm hơn mùa đông.',
    chunks:['冬','春のほうが暖かいです。'], readings:['ふゆ','はるのほうがあたたかいです。'],
    grammar:'g12a_1', hint:'Tìm dấu hiệu đánh dấu chuẩn dùng để so sánh.',
    slots:[[['より','Mùa đông là mốc để so với mùa xuân.'],['まで','Nêu điểm cuối của khoảng.'],['へ','Nêu hướng di chuyển.']]], accepted:[['より']]},
];

const PARTICLES = [
  ['Chủ đề, chủ thể và đối tượng',['は','が','を']],
  ['Địa điểm, hướng, mốc và nguồn',['に','で','へ','から','まで']],
  ['Quan hệ và phạm vi',['と','も','の','や','より']],
];

export function gradeParticles(set, answers) {
  if (answers.length !== set.slots.length || answers.some((value,index)=>!set.slots[index].some(([key])=>key===value))) return null;
  const slots = answers.map((value,index)=>({
    value, correct:set.accepted[index].includes(value),
    reason:set.slots[index].find(([key])=>key===value)[1],
    expected:set.slots[index].filter(([key])=>set.accepted[index].includes(key)),
  }));
  return {correct:slots.every(slot=>slot.correct),slots};
}

const readStats = () => {
  try {
    const value=JSON.parse(localStorage.getItem(STORAGE)||'{}');
    return {
      total:Number.isSafeInteger(value.total) && value.total>=0 ? value.total : 0,
      correct:Number.isSafeInteger(value.correct) && value.correct>=0 ? value.correct : 0,
      pairs:Object.fromEntries(Object.entries(value.pairs||{}).filter(([key,count])=>
        /^[ぁ-ゖ]+→[ぁ-ゖ]+$/u.test(key) && Number.isSafeInteger(count) && count>0)),
    };
  } catch { return {total:0,correct:0,pairs:{}}; }
};

export function mountParticleStudio(root,{open,review,mistake,message,ruby,reading,toggleReading,exerciseId,particle}) {
  root.className='n5-grammar-chapter n5-particle-studio';
  const focus=new Set(SETS.flatMap(set=>set.accepted.flat()));
  let group=focus.has(particle)?particle:'all';
  let pointer=Math.max(0,SETS.findIndex(set=>set.id===exerciseId));
  let recorded=false;
  const button=(action,label,value='')=>'<button class="n5-lookup-chip" type="button" data-particle-action="'+action+'" data-value="'+esc(value)+'">'+esc(label)+'</button>';
  const summary=()=>{
    const {total,correct,pairs}=readStats();
    const worst=Object.entries(pairs).sort((a,b)=>b[1]-a[1]).slice(0,4);
    root.querySelector('[data-particle-stats]').textContent=total
      ? correct+'/'+total+' câu đúng ('+Math.round(correct/total*100)+'%).'+
        (worst.length?' Đã chọn → nên dùng: '+worst.map(([pair,count])=>pair+' ('+count+')').join(' · '):'')
      : 'Chưa có lượt luyện trên thiết bị này.';
  };
  const choices=()=>group==='all'?SETS:SETS.filter(set=>set.accepted.some(slot=>slot.includes(group)));
  function render() {
    const set=choices()[pointer % choices().length];
    recorded=false;
    root.innerHTML='<p>Chọn trợ từ dựa trên vai trò của từng thành phần trong câu.</p>'+
      '<div class="n5-lookup-actions">'+button('compare','So sánh ngữ pháp')+button('mistakes','Sổ tay câu sai')+
      '<button type="button" class="n5-lookup-chip" data-particle-action="reading" aria-pressed="'+reading()+'">Furigana</button></div>'+
      '<label>Phạm vi luyện <select name="particles"><option value="all">Tất cả trợ từ</option>'+
      PARTICLES.map(([label,values])=>'<optgroup label="'+esc(label)+'">'+values.map(value=>
        '<option value="'+value+'" '+(value===group?'selected':'')+'>'+value+'</option>').join('')+'</optgroup>').join('')+'</select></label>'+
      '<h3>'+esc(set.section)+'</h3><p>'+esc(set.context)+'</p>'+
      '<details><summary>Gợi ý suy luận</summary><p>'+esc(set.hint)+'</p></details>'+
      '<form class="n5-particle-exercise" lang="ja">'+set.chunks.map((part,i)=>'<span class="n5-particle-clause">'+ruby(part,set.readings[i])+
        (set.slots[i]?'<select required name="slot" aria-label="Trợ từ '+(i+1)+'" lang="ja"><option value="">（　）</option>'+
          set.slots[i].map(([value])=>'<option>'+value+'</option>').join('')+'</select>':'')+'</span>').join(' ')+
      '<div class="n5-lookup-actions" lang="vi"><button type="submit" class="n5-lookup-chip">Kiểm tra</button>'+
      button('next','Câu tiếp theo')+'</div></form>'+
      '<p role="status" data-particle-feedback></p><ol data-particle-reasons></ol>'+
      '<div class="n5-lookup-actions">'+button('grammar','Mở kiến thức',set.grammar)+
      (set.course?button('review','Thêm bài liên quan vào ôn tập',set.course):'')+'</div>'+
      '<h3>Thống kê luyện tập</h3><p data-particle-stats></p>';
    summary();
    return set;
  }
  let set=render();
  root.addEventListener('change',event=>{
    if (event.target.name!=='particles') return;
    group=event.target.value;
    pointer=0;
    set=render();
    root.querySelector('[name=particles]').focus({preventScroll:true});
  });
  root.addEventListener('submit',event=>{
    event.preventDefault();
    if (recorded) return;
    const answers=new FormData(event.target).getAll('slot');
    const result=gradeParticles(set,answers);
    if (!result) return;
    recorded=true;
    for (const control of event.target.querySelectorAll('select,[type=submit]')) control.disabled=true;
    const stats=readStats();
    stats.total++;
    if (result.correct) stats.correct++;
    for (const slot of result.slots.filter(slot=>!slot.correct)) {
      const pair=slot.value+'→'+slot.expected[0][0];
      stats.pairs[pair]=(stats.pairs[pair]||0)+1;
    }
    try { localStorage.setItem(STORAGE,JSON.stringify(stats)); summary(); }
    catch { message('Chưa lưu được thống kê trên thiết bị.'); }
    root.querySelector('[data-particle-feedback]').textContent=result.correct?'Đúng trong ngữ cảnh này.':'Đối chiếu từng lựa chọn bên dưới.';
    root.querySelector('[data-particle-reasons]').innerHTML=result.slots.map(({value,reason,correct,expected})=>
      '<li><strong lang="ja">'+esc(value)+'</strong> · '+esc(reason)+
      (!correct?' <strong>Cách phù hợp</strong> '+esc(expected.map(([key,why])=>key+' '+why).join(' ')):'')+'</li>').join('');
    if (!result.correct) {
      const id=set.course||set.grammar;
      Promise.resolve(mistake({id,exerciseId:set.id,source:'particle-studio',
        prompt:set.chunks.join('（　）')+' '+set.context,answer:set.accepted.map(slot=>slot.join('/')).join('・'),
        entered:answers.join('・'),why:result.slots.map(slot=>slot.reason).join(' ')})).catch(()=>message('Chưa lưu được câu sai.'));
    }
  });
  root.addEventListener('click',async event=>{
    const control=event.target.closest('[data-particle-action]');
    if (!control || !root.contains(control)) return;
    const action=control.dataset.particleAction;
    if (action==='next') {
      pointer++;
      set=render();
      root.querySelector('[name=slot]').focus({preventScroll:true});
    }
    if (action==='grammar') open('grammar',control.dataset.value,control);
    if (action==='compare') open('grammar','library:compare',control);
    if (action==='mistakes') open('mistakes','',control);
    if (action==='reading') {
      toggleReading();
      root.querySelectorAll('ruby rt').forEach(item=>{item.hidden=!reading();});
      control.setAttribute('aria-pressed',String(reading()));
    }
    if (action==='review' && await review(control.dataset.value)) control.textContent='Đã có trong danh sách ôn';
  });
}

export const particleExercises=SETS;
