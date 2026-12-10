'use strict';

window.n5PersonalDictionary=(()=>{
  const key='n5_personal_dictionary_v1';
  const kinds=new Set(['vocab','kanji','grammar','sentence']);
  const empty=()=>({schema:1,entries:[],keepHistory:true,visits:[]});
  const text=(value,length)=>typeof value==='string'?value.normalize('NFC').trim().slice(0,length):'';
  const escape=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const fold=value=>String(value??'').normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
  const timestamp=value=>Number.isSafeInteger(value)&&value>=0?value:0;

  function entry(values) {
    if (!values || !kinds.has(values.kind)) return null;
    const {kind}=values;
    const title=text(values.title,3000);
    const sourceId=kind==='sentence'?'':text(values.sourceId,300);
    if (!title) return null;
    return {id:kind+':'+(sourceId||title),kind,title,sourceId,reading:text(values.reading,300),
      meaning:text(values.meaning,3000),source:text(values.source,120),note:text(values.note,2000),
      example:text(values.example,1200),collection:text(values.collection,80),savedAt:timestamp(values.savedAt)};
  }

  function validate(value) {
    if (value?.schema!==1 || !Array.isArray(value.entries) || value.entries.length>600 ||
        typeof value.keepHistory!=='boolean' || !Array.isArray(value.visits) || value.visits.length>150) {
      throw Error('Dữ liệu Từ điển cá nhân không hợp lệ.');
    }
    const entries=new Map();
    for (const row of value.entries) {
      const clean=entry(row);
      if (!clean || clean.id!==row.id || entries.has(clean.id)) throw Error('Mục Từ điển cá nhân không hợp lệ.');
      entries.set(clean.id,clean);
    }
    const visits=new Map();
    for (const row of value.visits) {
      const query=text(row?.query,320);
      if (!query || !Number.isSafeInteger(row.count) || row.count<1 || visits.has(query)) {
        throw Error('Lịch sử Từ điển cá nhân không hợp lệ.');
      }
      visits.set(query,{query,count:row.count,last:timestamp(row.last)});
    }
    return {schema:1,entries:[...entries.values()],keepHistory:value.keepHistory,visits:[...visits.values()]};
  }

  let lastRaw, lastHistory=true;

  function snapshot() {
    try {
      const raw=localStorage.getItem(key);
      return raw?validate(JSON.parse(raw)):empty();
    } catch {return empty();}
  }
  const restore=value=>localStorage.setItem(key,JSON.stringify(validate(value)));

  function historyEnabled() {
    try {
      const raw=localStorage.getItem(key);
      if (raw!==lastRaw) {
        lastHistory=raw?JSON.parse(raw)?.keepHistory!==false:true;
        lastRaw=raw;
      }
      return lastHistory;
    } catch {return true;}
  }

  function save(values) {
    const next=entry(values);
    if (!next) return false;
    const store=snapshot();
    const existing=store.entries.find(row=>row.id===next.id);
    if (existing) {
      if (!existing.meaning && next.meaning || !existing.reading && next.reading) {
        existing.meaning ||= next.meaning;
        existing.reading ||= next.reading;
        restore(store);
      }
      return 'exists';
    }
    if (store.entries.length>=600) throw Error('Từ điển cá nhân đã đủ 600 mục.');
    store.entries.push({...next,savedAt:Date.now()});
    restore(store);
    return 'saved';
  }

  function edit(values,fields) {
    const item=entry(values);
    if (!item) return false;
    const store=snapshot();
    const index=store.entries.findIndex(row=>row.id===item.id);
    const previous=index<0?item:store.entries[index];
    const result=entry({...previous,...fields,savedAt:previous.savedAt||Date.now()});
    if (index<0) {
      if (store.entries.length>=600) throw Error('Từ điển cá nhân đã đủ 600 mục.');
      store.entries.push(result);
    } else store.entries[index]=result;
    restore(store);
    return true;
  }

  function record(query) {
    const clean=text(query,320);
    const store=snapshot();
    if (!clean || !store.keepHistory) return;
    const prior=store.visits.find(row=>row.query===clean);
    store.visits=[{query:clean,count:Math.min(Number.MAX_SAFE_INTEGER,(prior?.count||0)+1),last:Date.now()},
      ...store.visits.filter(row=>row.query!==clean)].slice(0,150);
    restore(store);
  }

  function render(root,hooks,preferences) {
    const labels={vocab:'Từ vựng',kanji:'Kanji',grammar:'Ngữ pháp',sentence:'Câu'};
    const fields=[['note','Ghi chú cá nhân'],['example','Ví dụ tự tạo'],['collection','Bộ sưu tập']];
    const options=(values,selected)=>values.map(([value,label])=>'<option value="'+escape(value)+'" '+
      (value===selected?'selected':'')+'>'+escape(label)+'</option>').join('');
    const action=(name,label,id='')=>'<button type="button" class="n5-lookup-chip" data-personal-action="'+name+
      '" data-id="'+escape(id)+'">'+label+'</button>';
    let marked=[], items=new Map(), limit=16;
    let loading=false;
    root.innerHTML='<div class="n5-workspace-inline"><label>Tìm trong từ điển cá nhân <input type="search" name="q" maxlength="320" value="'+
      escape(preferences.q)+'"></label><label>Loại <select name="type">'+options([['all','Tất cả'],...Object.entries(labels)],preferences.type)+'</select></label>'+
      '<label>Bộ sưu tập <select name="collection"></select></label><label>Sắp xếp <select name="sort">'+
      options([['new','Mới lưu'],['title','Theo mặt chữ']],preferences.sort)+'</select></label></div>'+
      '<section aria-label="Mục đã lưu" data-personal-list></section><section class="n5-workspace-sheet" data-personal-history></section><p role="status" data-personal-status></p>';
    const list=root.querySelector('[data-personal-list]');
    const history=root.querySelector('[data-personal-history]');
    const status=root.querySelector('[data-personal-status]');

    function drawList() {
      const stored=snapshot().entries;
      items=new Map();
      for (const value of [...hooks.bookmarks(),...marked,...stored]) {
        const item=entry(value);
        if (item) items.set(item.id,item);
      }
      const collections=[...new Set(stored.map(row=>row.collection).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
      if (preferences.collection && !collections.includes(preferences.collection)) preferences.collection='';
      root.querySelector('[name=collection]').innerHTML=options([['','Tất cả bộ sưu tập'],...collections.map(name=>[name,name])],preferences.collection);
      const q=fold(preferences.q).trim();
      const filtered=[...items.values()].filter(item=>(preferences.type==='all'||item.kind===preferences.type) &&
        (!preferences.collection || item.collection===preferences.collection) &&
        (!q || fold([item.title,item.reading,item.meaning,item.note,item.example,item.collection].join(' ')).includes(q)));
      filtered.sort((a,b)=>preferences.sort==='title'?a.title.localeCompare(b.title,'ja'):b.savedAt-a.savedAt);
      list.innerHTML=filtered.length?filtered.slice(0,limit).map(item=>'<article class="n5-personal-entry"><h3 '+
        (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(item.title)?'lang="ja"':'')+'>'+escape(item.title)+'</h3>'+
        '<p class="n5-personal-meta">'+escape([labels[item.kind],item.reading,item.collection].filter(Boolean).join(' · '))+'</p>'+
        (item.meaning?'<p>'+escape(item.meaning)+'</p>':'')+
        '<div class="n5-lookup-actions">'+action('open',item.kind==='sentence'?'Mở câu':'Mở kiến thức',item.id)+
        (hooks.hasCourse(item)?action('flashcard','Học bằng Flashcard',item.id)+action('review','Thêm vào ôn tập',item.id):
          item.meaning?action('flashcard','Tạo Flashcard',item.id):'')+action('edit','Ghi chú và bộ sưu tập',item.id)+
        action('remove','Bỏ lưu',item.id)+'</div>'+
        (item.note?'<p class="n5-personal-meta">'+escape(item.note)+'</p>':'')+
        (item.example?'<p class="n5-personal-meta" lang="ja">'+escape(item.example)+'</p>':'')+
        '</article>').join('')+(filtered.length>limit?action('more','Xem thêm'):''):
        '<section class="n5-workspace-sheet"><h2>'+(!items.size&&!loading?'Chưa có mục nào được lưu':'Chưa có mục khớp bộ lọc')+'</h2>'+
        '<p>Lưu từ, câu, Kanji hoặc mẫu ngữ pháp từ trang học.</p><span data-personal-empty></span></section>';
      if (!items.size && !loading) hooks.empty?.(list.querySelector('[data-personal-empty]'));
    }

    function drawHistory() {
      const {keepHistory,visits}=snapshot();
      const recent=keepHistory?[...new Set([...visits.map(row=>row.query),...hooks.recent()])].slice(0,12):[];
      const frequent=keepHistory?visits.filter(row=>row.count>1).sort((a,b)=>b.count-a.count || b.last-a.last).slice(0,8):[];
      history.innerHTML='<h2>Lịch sử tra cứu</h2><label><input name="keepHistory" type="checkbox" '+(keepHistory?'checked':'')+'> Ghi lịch sử tra cứu</label> '+
        action('clear','Xóa lịch sử')+
        (recent.length?'<div class="n5-lookup-actions">'+recent.map(query=>action('query',escape(query),query)).join('')+'</div>':'')+
        (frequent.length?'<h3>Gặp nhiều lần</h3><div class="n5-lookup-actions">'+frequent.map(row=>action('query',escape(row.query)+' · '+row.count,row.query)).join('')+'</div>':'');
    }

    root.addEventListener('input',event=>{
      if (event.target.name!=='q') return;
      preferences.q=event.target.value;limit=16;drawList();
    });
    root.addEventListener('change',event=>{
      const field=event.target;
      if (field.matches('select[name=type],select[name=collection],select[name=sort]')) {
        preferences[field.name]=field.value;limit=16;drawList();
      }
      if (field.name==='keepHistory') {
        try {restore({...snapshot(),keepHistory:field.checked});hooks.historyChange();}
        catch {status.textContent='Chưa lưu được tùy chọn.';}
        drawHistory();
      }
    });
    root.addEventListener('submit',event=>{
      const form=event.target.closest('[data-personal-edit]');
      if (!form) return;
      event.preventDefault();
      const item=items.get(form.dataset.personalEdit);
      if (!item) return;
      try {
        edit(item,Object.fromEntries(fields.map(([name])=>[name,form.elements[name].value])));
        drawList();
        status.textContent='Đã lưu ghi chú và bộ sưu tập.';
      } catch(error) {status.textContent=error.message;}
    });
    root.addEventListener('click',event=>{
      const control=event.target.closest('[data-personal-action]');
      if (!control) return;
      const {personalAction,id}=control.dataset;
      const item=items.get(id);
      if (personalAction==='more') {limit+=16;drawList();return;}
      if (personalAction==='query') {hooks.query(id);return;}
      if (personalAction==='clear') {
        if (!window.confirm('Xóa lịch sử tra cứu trên thiết bị này?')) return;
        try {restore({...snapshot(),visits:[]});hooks.clearHistory();drawHistory();status.textContent='Đã xóa lịch sử tra cứu.';}
        catch {status.textContent='Chưa xóa được lịch sử.';}
        return;
      }
      if (!item) return;
      switch (personalAction) {
        case 'open': hooks.open(item,control);break;
        case 'flashcard': hooks.flashcard(item);break;
        case 'review': Promise.resolve(hooks.review(item.sourceId)).then(saved=>{if(saved) control.textContent='Đã có trong danh sách ôn';});break;
        case 'edit': {
          const parent=control.closest('article');
          const existing=parent.querySelector('[data-personal-edit]');
          if (existing) {existing.elements.note.focus();return;}
          parent.insertAdjacentHTML('beforeend','<form class="n5-personal-editor" data-personal-edit="'+escape(id)+'">'+
            fields.map(([name,label])=>'<label>'+label+(name==='collection'?'<input maxlength="80" value="'+escape(item[name])+'" name="'+name+'">':
              '<textarea name="'+name+'" rows="2" maxlength="'+(name==='note'?2000:1200)+'">'+escape(item[name])+'</textarea>')+'</label>').join('')+
            '<button type="submit" class="n5-lookup-chip">Lưu ghi chú</button></form>');
          parent.querySelector('textarea').focus();
          break;
        }
        case 'remove': {
          const store=snapshot();
          const saved=store.entries.find(row=>row.id===id);
          if (saved && (saved.note||saved.example||saved.collection) && !window.confirm('Bỏ lưu mục này cùng ghi chú và ví dụ của bạn?')) return;
          try {
            restore({...store,entries:store.entries.filter(row=>row.id!==id)});
            Promise.resolve(hooks.remove(item)).then(()=>{
              marked=marked.filter(value=>entry(value).id!==id);drawList();
            }).catch(()=>{status.textContent='Chưa bỏ được trạng thái lưu trong bộ nhớ dịch.';});
          } catch(error) {status.textContent=error.message;}
          break;
        }
      }
    });
    loading=true;
    drawList();drawHistory();
    Promise.resolve(hooks.marked()).then(rows=>{marked=rows;}).catch(()=>{}).finally(()=>{
      loading=false;
      if (root.isConnected && !root.querySelector('[data-personal-edit]')) drawList();
    });
  }

  return {key,snapshot,validate,restore,save,record,render,historyEnabled};
})();
