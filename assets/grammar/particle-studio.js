const STORAGE = 'n5_particle_practice_v1';
const SETS = [
  {id:'library-action', section:'Chủ đề và sự kiện', context:'Bạn kể về thói quen của mình ở thư viện.', vi:'Tôi đọc sách ở thư viện.',
    chunks:['私','図書館','本','読みます。'], readings:['わたし','としょかん','ほん','よみます。'],
    grammar:'compare:topic-subject', course:'g1a_1', hint:'Tìm chủ đề, nơi hành động diễn ra và đối tượng được đọc.',
    slots:[
      [['は','Nêu chủ đề đang nói tới.'],['が','Cũng dùng được khi làm nổi bật ai là người đọc.'],['を','私 là người đọc, không phải thứ được đọc.']],
      [['で','Đánh dấu nơi diễn ra hành động đọc.'],['に','Dùng với đích đến hoặc nơi tồn tại trong các mẫu khác.'],['へ','Đánh dấu hướng di chuyển.']],
      [['を','Đánh dấu đối tượng của 読む.'],['が','Câu này dùng 読む, chưa có dạng khả năng như 読めます.'],['と','Không dùng để đánh dấu tân ngữ trực tiếp.']],
    ], accepted:[['は','が'],['で'],['を']]},
  {id:'park-destination', section:'Không gian và thời gian', context:'Bạn sẽ đi đến công viên vào Chủ nhật.', vi:'Chủ nhật tôi sẽ đi đến công viên.',
    chunks:['日曜日','公園','行きます。'], readings:['にちようび','こうえん','いきます。'],
    grammar:'compare:ni-e', course:'g6b_7', hint:'Chỗ đầu là mốc thời gian. Chỗ sau là nơi hướng đến.',
    slots:[
      [['に','Đánh dấu thời điểm cụ thể.'],['へ','Chủ nhật là thời điểm, không phải hướng di chuyển.'],['で','Địa điểm diễn ra hành động mới dùng で trong mẫu này.']],
      [['に','Nhấn đích đến.'],['へ','Nhấn hướng đi.'],['で','Đây là đích của 行く, không phải nơi thực hiện một hoạt động khác.']],
    ], accepted:[['に'],['に','へ']]},
  {id:'existence', section:'Không gian và thời gian', context:'Bạn báo cho một người biết vị trí của chìa khóa.', vi:'Có chìa khóa trên mặt bàn.',
    chunks:['机の上','鍵があります。'], readings:['つくえのうえ','かぎがあります。'],
    grammar:'compare:ni-de', course:'g5a_3', hint:'Xét vị ngữ あります chỉ sự tồn tại.',
    slots:[[['に','Đánh dấu nơi chìa khóa tồn tại.'],['で','Dùng cho nơi diễn ra sự kiện hay hành động trong mẫu khác.'],['を','Không đánh dấu vị trí của vật đang tồn tại.']]], accepted:[['に']]},
  {id:'companion', section:'Quan hệ và phạm vi', context:'Bạn xem phim cùng một người bạn.', vi:'Tôi xem phim cùng bạn.',
    chunks:['友達','映画を見ます。'], readings:['ともだち','えいがをみます。'],
    grammar:'compare:ni-to', hint:'Người này cùng thực hiện hành động với bạn.',
    slots:[[['と','Nêu người cùng tham gia.'],['に','Có thể chỉ người nhận trong mẫu cho, gửi hoặc nói.'],['で','Có thể chỉ nơi hoặc phương tiện, không chỉ bạn đồng hành ở đây.']]], accepted:[['と']]},
  {id:'also', section:'Quan hệ và phạm vi', context:'Bạn đã nói có mua táo. Bây giờ hãy nhấn mạnh rằng bạn mua cả cam.', vi:'Tôi cũng mua cam.',
    chunks:['みかん','買いました。'], readings:['みかん','かいました。'],
    grammar:'particle-mo', hint:'Cần biểu thị sự bổ sung đối với thứ đã nói.',
    slots:[[['も','Nêu thêm cam vào những thứ đã mua.'],['を','Câu đúng ngữ pháp nhưng chỉ nêu tân ngữ, thiếu ý “cả cam”.'],['が','Cam là thứ được mua, không phải chủ thể của 買う.']]], accepted:[['も']]},
  {id:'ownership', section:'Quan hệ và phạm vi', context:'Bạn chỉ một cuốn từ điển thuộc về giáo viên.', vi:'Đây là từ điển của giáo viên.',
    chunks:['先生','辞書です。'], readings:['せんせい','じしょです。'],
    grammar:'particle-no', hint:'Hai danh từ có quan hệ sở hữu trong cụm.',
    slots:[[['の','Nối người sở hữu và đồ vật.'],['と','Sẽ liệt kê giáo viên cùng từ điển, không thể hiện sở hữu.'],['へ','Chỉ hướng đi trong cấu trúc khác.']]], accepted:[['の']]},
  {id:'interval', section:'Không gian và thời gian', context:'Bạn làm việc suốt khoảng từ 9 giờ đến 5 giờ.', vi:'Tôi làm việc từ chín giờ đến năm giờ.',
    chunks:['九時','五時','働きます。'], readings:['くじ','ごじ','はたらきます。'],
    grammar:'compare:deadline', hint:'Phân biệt mốc bắt đầu và mốc kết thúc của một khoảng.',
    slots:[
      [['から','Nêu điểm bắt đầu.'],['まで','Đánh dấu điểm kết thúc, trái với ngữ cảnh.'],['より','Đúng với nghĩa “kể từ” nhưng có sắc thái trang trọng hơn.']],
      [['まで','Nêu điểm cuối của khoảng làm việc.'],['までに','Nêu hạn chót phải hoàn thành một việc, khác với duy trì công việc.'],['から','Đánh dấu mốc bắt đầu.']],
    ], accepted:[['から','より'],['まで']]},
  {id:'list', section:'Quan hệ và phạm vi', context:'Nêu sách và vở làm hai ví dụ về những thứ đã mua. Danh sách còn những món khác.', vi:'Tôi mua sách, vở và một số thứ khác.',
    chunks:['本','ノートを買いました。'], readings:['ほん','ノートをかいました。'],
    grammar:'g6c_12', course:'g6c_12', hint:'Danh sách mang tính ví dụ, còn có món khác.',
    slots:[[['や','Liệt kê không hết các ví dụ.'],['と','Liệt kê những món được nêu, thiếu dấu hiệu “ví dụ như” của bài.'],['の','Nối danh từ theo quan hệ bổ nghĩa, không liệt kê.']]], accepted:[['や']]},
  {id:'compare', section:'Quan hệ và phạm vi', context:'Bạn thấy mùa xuân ấm hơn mùa đông.', vi:'Mùa xuân ấm hơn mùa đông.',
    chunks:['冬','春のほうが暖かいです。'], readings:['ふゆ','はるのほうがあたたかいです。'],
    grammar:'g3d_15', course:'g3d_15', hint:'Tìm dấu hiệu đánh dấu chuẩn dùng để so sánh.',
    slots:[[['より','Mùa đông là mốc để so với mùa xuân.'],['まで','Nêu điểm cuối của khoảng.'],['へ','Nêu hướng di chuyển.']]], accepted:[['より']]},
];

export function gradeParticles(set, answers) {
  if (answers.length !== set.slots.length || set.slots.some((slot,index)=>!slot.some(([key])=>key===answers[index]))) return null;
  const slots = answers.map((value,index)=>({
    value, correct:set.accepted[index].includes(value),
    reason:set.slots[index].find(([key])=>key===value)[1],
    expected:set.slots[index].filter(([key])=>set.accepted[index].includes(key)),
  }));
  return {correct:slots.every(slot=>slot.correct),slots};
}

export const readParticleStats = () => {
  try {
    const value=JSON.parse(localStorage.getItem(STORAGE)||'{}');
    return {
      total:Number.isSafeInteger(value.total) && value.total>=0 ? value.total : 0,
      correct:Number.isSafeInteger(value.correct) && value.correct>=0 ? value.correct : 0,
      pairs:Object.fromEntries(Object.entries(value.pairs||{}).filter(([key,count])=>
        /^[ぁ-ゖ]+→[ぁ-ゖ]+$/u.test(key) && Number.isSafeInteger(count) && count>0)),
      details:Object.fromEntries(SETS.flatMap(set=>{
        const item=value.details?.[set.id];
        if (!item || !Number.isSafeInteger(item.errors) || item.errors<0 || !Array.isArray(item.slots)) return [];
        return [[set.id,{errors:item.errors,slots:set.slots.map((_,i)=>{
          const row=item.slots[i];
          return row?.length===2 && row.every(n=>Number.isSafeInteger(n)&&n>=0) && row[1]<=row[0]?row:[0,0];
        })}]];
      })),
    };
  } catch { return {total:0,correct:0,pairs:{},details:{}}; }
};

export function recordParticleAttempt(set,result) {
  const stats=readParticleStats();
  const detail=stats.details[set.id]??={errors:0,slots:set.slots.map(()=>[0,0])};
  stats.total++;
  if (result.correct) stats.correct++;
  else detail.errors++;
  result.slots.forEach((slot,i)=>{
    detail.slots[i][0]++;
    if (slot.correct) detail.slots[i][1]++;
    else {
      const pair=slot.value+'→'+slot.expected[0][0];
      stats.pairs[pair]=(stats.pairs[pair]||0)+1;
    }
  });
  localStorage.setItem(STORAGE,JSON.stringify(stats));
}

export function particleMistake(set,answers,result) {
  return {id:set.course||set.grammar,exerciseId:set.id,source:'particle-studio',
    prompt:set.chunks.join('（　）')+' '+set.context,answer:set.accepted.map(slot=>slot.join('/')).join('・'),
    entered:answers.join('・'),why:result.slots.map(slot=>slot.reason).join(' ')};
}

export const particleExercises=SETS;
