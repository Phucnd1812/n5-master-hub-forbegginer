const STORAGE='n5_dictionary_review_v1';
const categories=['Thiếu nghĩa','Sai nghĩa','Sai Kana','Sai Romaji','Sai nhóm động từ','Sai dạng chia',
  'Sai ngữ pháp','Dịch chưa chính xác','Lỗi nhận diện Kanji','Lỗi giao diện'];

export function readReports() {
  try {
    const saved=JSON.parse(localStorage.getItem(STORAGE) || '[]');
    return Array.isArray(saved) ? saved.filter(item=>item && typeof item.id==='string') : [];
  } catch {return [];}
}

export function writeReports(rows) {
  localStorage.setItem(STORAGE,JSON.stringify(rows));
}

export function buildReport(category,context={},note='') {
  return {id:context.id || 'report:'+globalThis.crypto.randomUUID(),
    version:document.querySelector('meta[name=n5-release]')?.content || '',
    category,reason:context.reason || category,targetId:context.targetId || context.id || '',
    query:context.query || '',source:context.source || '',content:context.content || '',
    jp:context.jp || '',kana:context.kana || '',note,at:new Date().toISOString()};
}

export function exportReports() {
  const url=URL.createObjectURL(new Blob([JSON.stringify(readReports(),null,2)],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='n5-dictionary-review.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function mountQualityReport(root,context={},opened=false) {
  root.innerHTML='<details class="n5-learning-options" '+(opened?'open':'')+'><summary>Báo lỗi nội dung hoặc giao diện</summary>'+
    '<form class="n5-learning-form"><label>Loại lỗi<select name="category">'+categories.map(label=>'<option>'+label+'</option>').join('')+
    '</select></label><label>Từ, câu hoặc truy vấn<input name="query" maxlength="320"></label>'+
    '<label>Mục từ, bài học hoặc màn hình<input name="targetId" maxlength="120"></label>'+
    '<label>Nguồn dữ liệu<input name="source" maxlength="140"></label>'+
    '<label>Nội dung đang hiển thị<textarea name="content" rows="2" maxlength="1500"></textarea></label>'+
    '<label>Ghi chú<textarea name="note" rows="2" maxlength="600"></textarea></label>'+
    '<div class="n5-learning-controls"><button class="n5-lookup-chip">Lưu báo cáo trên thiết bị</button>'+
    '<button type="button" class="n5-lookup-chip" data-quality-export>Tải báo cáo JSON</button></div>'+
    '<p role="status" data-quality-status></p></form></details>';
  const form=root.querySelector('form');
  for (const key of ['query','targetId','source','content']) form.elements[key].value=context[key] || '';
  form.elements.category.value=categories.includes(context.category)?context.category:categories[0];
  const status=root.querySelector('[data-quality-status]');
  const count=()=>{status.textContent=readReports().length+' báo cáo trên thiết bị.';};
  count();
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const {category,query,targetId,source,content,note}=Object.fromEntries(new FormData(form));
    if (![query,targetId,content,note].some(value=>value.trim())) {
      status.textContent='Hãy nhập mục cần báo lỗi hoặc thêm ghi chú.';
      return;
    }
    try {
      writeReports([...readReports(),buildReport(category,{query,targetId,source,content},note.trim())]);
      status.textContent='Đã lưu báo cáo trên thiết bị.';
    } catch {status.textContent='Chưa lưu được báo cáo trên thiết bị.';}
  });
  root.querySelector('[data-quality-export]').addEventListener('click',exportReports);
  if (opened) form.elements.category.focus();
}
