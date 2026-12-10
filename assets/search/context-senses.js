import {HAS_HAN,japaneseKey} from './text.js';

// Edited Japanese collocations, grouped by the lexical reading and written forms
// that admit this usage. A different written homophone stays a separate entry.
const GROUPS=[
  ['かける',['かける','掛ける'],[
    ['電話','を','gọi điện thoại'],['眼鏡','を','đeo kính'],['メガネ','を','đeo kính'],
    ['時間','を','dành thời gian'],['腰','を','ngồi xuống'],['迷惑','を','gây phiền phức']]],
  ['つける',['つける','付ける','点ける'],[
    ['電気','を','bật đèn'],['テレビ','を','bật TV'],['名前','を','đặt tên'],['印','を','đánh dấu']]],
  ['とる',['とる','取る'],[
    ['休み','を','xin nghỉ hoặc nghỉ'],['予約','を','đặt trước'],['メモ','を','ghi chú']]],
  ['とる',['とる','撮る'],[['写真','を','chụp ảnh'],['動画','を','quay video']]],
  ['でる',['でる','出る'],[['家','を','ra khỏi nhà'],['会議','に','dự cuộc họp'],['電話','に','nghe điện thoại']]],
  ['はいる',['はいる','入る'],[['会社','に','vào làm công ty'],['大学','に','vào đại học'],['部屋','に','vào phòng']]],
  ['たつ',['たつ','立つ'],[['席','を','rời chỗ ngồi'],['前','に','đứng ở phía trước']]],
  ['たつ',['たつ','経つ'],[['時間','が','thời gian trôi qua']]],
  ['あがる',['あがる','上がる'],[['値段','が','giá tăng'],['階段','を','đi lên cầu thang'],['熱','が','sốt tăng']]],
  ['きる',['きる','切る'],[['電源','を','tắt nguồn điện'],['電話','を','cúp máy'],['紙','を','cắt giấy']]],
  ['ひく',['ひく','引く'],[['辞書','を','tra từ điển'],['風邪','を','bị cảm'],['線','を','kẻ đường']]],
  ['ひく',['ひく','弾く'],[['ピアノ','を','chơi piano'],['ギター','を','chơi guitar']]],
  ['おちる',['おちる','落ちる'],[['試験','に','trượt kỳ thi'],['葉','が','lá rụng'],['汚れ','が','vết bẩn bong ra hoặc được làm sạch']]],
  ['おく',['おく','置く'],[['荷物','を','đặt hành lý'],['本','を','đặt sách']]],
  ['とおる',['とおる','通る'],[['道','を','đi qua đường'],['審査','に','qua vòng xét duyệt']]],
  ['うけとる',['うけとる','受け取る'],[['荷物','を','nhận hành lý'],['連絡','を','nhận được thông báo']]],
  ['うしなう',['うしなう','失う'],[['機会','を','bỏ lỡ cơ hội'],['自信','を','mất tự tin']]],
  ['あずける',['あずける','預ける'],[['荷物','を','gửi giữ hành lý'],['お金','を','gửi tiền để giữ']]],
  ['かう',['かう','飼う'],[['猫','を','nuôi mèo'],['犬','を','nuôi chó']]],
];
const byContext=new Map();
const SOURCE='Cụm từ đối chiếu JMdict và ví dụ biên soạn';
for (const [reading,spellings,uses] of GROUPS) {
  for (const [noun,particle,meaning] of uses) {
    const key=japaneseKey(noun)+particle;
    const record={reading,spellings:spellings.map(japaneseKey),meaning};
    if (!byContext.has(key)) byContext.set(key,[]);
    byContext.get(key).push(record);
  }
}

export function collocationsFor(written,reading) {
  const key=japaneseKey(written);
  return GROUPS.flatMap(([kana,spellings,uses])=>{
    if (reading!==kana || !spellings.some(spelling=>japaneseKey(spelling)===key)) return [];
    const headword=spellings.length===2 ? spellings[1] : kana;
    return uses.map(([noun,particle,meaning])=>({phrase:noun+particle+headword,meaning,source:SOURCE}));
  });
}

export function senseAt(parts,index) {
  const noun=parts[index-2], particle=parts[index-1], current=parts[index];
  if (noun?.kind!=='word' || particle?.kind!=='function' || current?.kind!=='word') return null;
  const source=japaneseKey(noun.jp.replace(/^~/u,''));
  const literal=japaneseKey(current.text);
  const useWritten=HAS_HAN.test(literal);
  const rules=byContext.get(source+particle.jp) || [];
  const candidates=[current,...(current.candidates || [])];
  for (const rule of rules) {
    const candidate=candidates.find(entry=>entry.ref?.lemma.kana===rule.reading &&
      rule.spellings.includes(japaneseKey(entry.ref.lemma.jp)) &&
      (!useWritten || japaneseKey(entry.jp)===literal));
    if (candidate) return {candidate,meaning:rule.meaning,
      phrase:noun.text+particle.text+current.text,source:SOURCE};
  }
  return null;
}
