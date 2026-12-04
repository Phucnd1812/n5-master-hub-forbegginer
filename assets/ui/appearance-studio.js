import {readReading,saveReading,readingDefaults} from './reading.js';

const modeLabels={system:'Theo hệ thống',light:'Luôn sáng',dark:'Luôn tối'};
const motionLabels={auto:'Theo thiết bị',performance:'Minimal',balanced:'Balanced',full:'Expressive'};
const colorChoices={'':'Theo chủ đề','#a04634':'Đỏ gạch','#437ab3':'Xanh băng','#a74065':'Hồng anh đào',
  '#426c39':'Xanh trà','#6551a8':'Tím chàm',custom:'Màu tùy chỉnh'};
const panel=(label,content)=>'<details class="n5-studio-panel"><summary>'+label+'</summary><div>'+content+'</div></details>';
const picker=(name,label,choices)=>'<label>'+label+'<select name="'+name+'">'+Object.entries(choices)
  .map(([key,value])=>'<option value="'+key+'">'+value+'</option>').join('')+'</select></label>';
const slider=(name,label,min,max,step=1)=>'<label>'+label+'<span data-setting="'+name+'" aria-hidden="true"></span><input name="'+name+
  '" type="range" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
const check=(name,label)=>'<label class="n5-studio-check"><input name="'+name+'" type="checkbox">'+label+'</label>';
const widgetsMarkup=(order,hidden,widgets)=>order.map((id,index)=>'<li data-widget-row="'+id+'">'+
  '<label><input type="checkbox" data-widget-visible="'+id+'" '+(hidden.includes(id)?'':'checked')+'> '+widgets[id]+'</label>'+
  '<div><button type="button" data-move="-1" aria-label="Đưa '+widgets[id]+' lên" '+(index===0?'disabled':'')+'>↑</button>'+
  '<button type="button" data-move="1" aria-label="Đưa '+widgets[id]+' xuống" '+(index===order.length-1?'disabled':'')+'>↓</button></div></li>').join('');

async function storeablePhoto(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>6*1024*1024) throw Error('Chọn JPEG, PNG hoặc WebP dưới 6 MB.');
  const url=URL.createObjectURL(file);
  try {
    const image=new Image();
    image.src=url;
    await image.decode();
    if (!image.width || !image.height || image.width*image.height>40000000) throw Error('Ảnh quá lớn. Hãy chọn ảnh có độ phân giải thấp hơn.');
    const canvas=document.createElement('canvas');
    const ctx=canvas.getContext('2d');
    for (const [edge,quality] of [[1280,.74],[1024,.65],[800,.56]]) {
      const scale=Math.min(edge/Math.max(image.width,image.height),1);
      canvas.width=Math.max(1,Math.round(image.width*scale));
      canvas.height=Math.max(1,Math.round(image.height*scale));
      ctx.fillStyle='#f6f3ec';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const data=canvas.toDataURL('image/jpeg',quality);
      if (data.length<=240000) return data;
    }
    throw Error('Chưa thể thu nhỏ ảnh này. Hãy chọn ảnh khác.');
  } finally {URL.revokeObjectURL(url);}
}

export function mountAppearanceStudio(root) {
  if (!root || root.dataset.n5Mounted) return;
  root.dataset.n5Mounted='true';
  const app=window.n5Appearance;
  const workspace=window.n5Workspace;
  let value=app.snapshot(), reading=readReading(), motion=window.n5Effects.getMode(), photoRequest=0;
  let pins=workspace.snapshotPins(), pinsChanged=false;
  root.innerHTML='<section class="n5-studio"><div class="n5-studio-gallery"><h2>Chủ đề</h2>'+
    '<div class="n5-theme-gallery" role="group" aria-label="Chọn chủ đề xem trước">'+Object.entries(app.themes).map(([id,theme])=>
      '<button type="button" data-theme-choice="'+id+'" aria-pressed="false"><span class="n5-studio-stage n5-theme-tile" aria-hidden="true">'+
      '<span class="n5-sample-hero">Aa</span><span class="n5-studio-content">あ</span></span><strong>'+(id==='classic'?'Classic':theme.label)+'</strong></button>').join('')+
    '</div></div><div class="n5-studio-grid">'+
    '<form class="n5-studio-controls">'+
    panel('Chủ đề và sáng tối',picker('theme','Bảng màu',Object.fromEntries(Object.entries(app.themes).map(([id,t])=>[id,t.label])))+
      picker('mode','Chế độ sáng tối',modeLabels))+
    panel('Màu sắc',picker('accentChoice','Màu nhấn',colorChoices)+'<label>Màu tùy chỉnh<input type="color" name="accent"></label>')+
    panel('Liquid Glass',slider('transparency','Độ trong suốt',0,100)+slider('blur','Làm mờ (px)',0,10)+
      slider('glass','Cường độ kính',0,100)+slider('depth','Chiều sâu',0,100))+
    panel('Hình dạng',picker('radiusPreset','Kiểu bo góc',{custom:'Tự chọn',8:'Minimal',22:'Balanced',30:'Soft'})+
      slider('radius','Độ bo góc (px)',4,32))+
    panel('Typography',slider('japanese','Chữ Nhật',85,125,5)+slider('vietnamese','Chữ Việt',85,125,5)+
      slider('line','Khoảng cách dòng',1.35,2.1,.05)+picker('density','Mật độ',{airy:'Thoáng',balanced:'Cân bằng',compact:'Gọn'})+
      check('furigana','Hiện Furigana')+check('roman','Hiện Romaji')+picker('reader','Nền bài đọc',{theme:'Theo chủ đề',paper:'Giấy',plain:'Nền trơn'}))+
    panel('Chuyển động',picker('motion','Mức chuyển động',motionLabels))+
    panel('Hình nền',picker('wallpaper','Kiểu nền',{default:'Theo chủ đề',solid:'Nền trơn',gradient:'Gradient',geometry:'Hình học',paper:'Giấy',photo:'Ảnh cá nhân'})+
      '<label>Ảnh cá nhân trên thiết bị<input type="file" name="photo" accept="image/jpeg,image/png,image/webp"></label>'+
      '<button type="button" data-studio-action="removePhoto">Bỏ ảnh cá nhân</button>')+
    panel('Dashboard','<ul data-widget-settings></ul><button type="button" data-studio-action="layout">Khôi phục bố cục</button>')+
    panel('Công cụ ghim',Object.entries(workspace.pinOptions).map(([id,label])=>check('pin-'+id,label)).join(''))+
    '<div class="n5-studio-actions"><button class="n5-studio-peek" type="button" data-studio-action="preview">Xem trước</button><button data-studio-action="apply" type="submit">Áp dụng</button>'+
    '<button type="button" data-studio-action="cancel">Hủy thay đổi</button><button type="button" data-studio-action="reset">Khôi phục mặc định</button></div>'+
    '<p role="status" data-studio-status></p></form>'+
    '<section class="n5-studio-sample" aria-label="Xem trước giao diện"><h2 tabindex="-1">Xem trước</h2>'+
    '<label>Màn hình<select data-studio-sample-select><option value="dashboard">Tổng quan</option><option value="vocab">Từ vựng</option>'+
    '<option value="kanji">Kanji</option><option value="grammar">Ngữ pháp</option><option value="flashcard">Flashcard</option><option value="reading">Đọc hiểu</option></select></label>'+
    '<div class="n5-studio-stage"><div class="n5-studio-content"></div><nav aria-label="Xem trước thanh điều hướng"><span>Tổng quan</span><span>Tra cứu</span><span>Học</span></nav></div>'+
    '</section></div></section>';
  const form=root.querySelector('form'), fields=form.elements;
  const gallery=root.querySelector('.n5-theme-gallery');
  let paintedMode;
  const sample=root.querySelector('.n5-studio-sample .n5-studio-stage');
  const preview=sample.querySelector('.n5-studio-content');
  const screen=root.querySelector('[data-studio-sample-select]');
  const status=root.querySelector('[data-studio-status]');
  const list=root.querySelector('[data-widget-settings]');
  let flipped=false;
  function draw() {
    const picked=screen.value;
    sample.dataset.screen=picked;
    sample.dataset.motion=motion;
    sample.dataset.density=reading.density;
    app.paint(sample,value,true);
    for (const button of gallery.querySelectorAll('[data-theme-choice]')) {
      const theme=button.dataset.themeChoice;
      button.setAttribute('aria-pressed',String(theme===value.theme));
      if (paintedMode!==value.mode) app.paint(button.firstElementChild,{...app.defaults,theme,mode:value.mode},true);
    }
    paintedMode=value.mode;
    for (const [key,current] of Object.entries({jp:reading.japanese/100,vi:reading.vietnamese/100,line:reading.line}))
      sample.style.setProperty('--studio-'+key,current);
    const phrase='<ruby>日本語'+(reading.furigana?'<rt>にほんご</rt>':'')+'</ruby>を学ぶ';
    const vocab='<h3 lang="ja">図書館</h3>'+(reading.furigana?'<p lang="ja">としょかん</p>':'')+
      (reading.roman?'<small>toshokan</small>':'')+'<p>Thư viện</p>';
    const views={
      dashboard:'<div class="n5-sample-hero"><p lang="ja">日本語の旅</p><h3>Tra cứu tiếng Nhật</h3></div><ul>'+
        value.order.filter(id=>!value.hidden.includes(id)).map(id=>'<li>'+app.widgets[id]+'</li>').join('')+'</ul>'+
        (pins.length?'<ul aria-label="Công cụ ghim">'+pins.map(id=>'<li>'+workspace.pinOptions[id]+'</li>').join('')+'</ul>':''),
      vocab,
      kanji:'<strong class="n5-sample-kanji" lang="ja">学</strong><h3>Học</h3>'+(reading.furigana?'<p lang="ja">ガク · まなぶ</p>':'')+'<p>Học tập · 学生</p>',
      grammar:'<h3 lang="ja">～ながら</h3><p>Vừa làm việc này vừa làm việc khác</p><p lang="ja">音楽を聞き<mark>ながら</mark>、'+phrase+'</p>'+
        (reading.roman?'<small>Ongaku o kikinagara, nihongo o manabu.</small>':''),
      flashcard:'<button class="n5-sample-flashcard" type="button" aria-label="Lật thẻ xem trước"'+(flipped?' data-answer':'')+'>'+
        (flipped?'<span lang="vi">Thư viện</span>':'<span lang="ja">図書館</span>')+'</button>',
      reading:'<h3>Ở thư viện</h3><p lang="ja"><ruby>図書館'+(reading.furigana?'<rt>としょかん</rt>':'')+
        '</ruby>で本を読みます。</p><p lang="vi">Tôi đọc sách ở thư viện.</p>',
    };
    preview.innerHTML=views[picked];
  }
  function refreshFields() {
    for (const [name,current] of Object.entries({...value,...reading,motion})) {
      const input=fields.namedItem(name);
      if (!input || name==='accent') continue;
      if (input.type==='checkbox') input.checked=current; else input.value=current;
    }
    fields.accentChoice.value=Object.hasOwn(colorChoices,value.accent)?value.accent:'custom';
    fields.accent.value=value.accent||app.tokens(value).accent;
    fields.radiusPreset.value=[8,22,30].includes(value.radius)?String(value.radius):'custom';
    for (const output of form.querySelectorAll('[data-setting]')) reflectSlider(fields[output.dataset.setting],output);
    for (const id of Object.keys(workspace.pinOptions)) fields['pin-'+id].checked=pins.includes(id);
    list.innerHTML=widgetsMarkup(value.order,value.hidden,app.widgets);
    draw();
  }
  function reflectSlider(field,output=form.querySelector('[data-setting="'+field.name+'"]')) {
    output.textContent=field.value;
    field.setAttribute('aria-valuetext',field.value);
  }
  form.addEventListener('input',event=>{
    const field=event.target, name=field.name;
    if (!name) return;
    const input=field.type==='range'?field.valueAsNumber:field.type==='checkbox'?field.checked:field.value;
    if (name==='photo') return;
    if (name.startsWith('pin-')) {
      const id=name.slice(4);
      pins=input?workspace.normalizePins([...pins,id]):pins.filter(item=>item!==id);
      pinsChanged=true;
    } else if (name==='motion') motion=input;
    else if (Object.hasOwn(reading,name)) reading={...reading,[name]:input};
    else if (name==='accentChoice') {
      value={...value,accent:input==='custom'?fields.accent.value:input};
      if (input!=='custom') fields.accent.value=value.accent||app.tokens(value).accent;
    } else if (name==='radiusPreset' && input!=='custom') {
      value={...value,radius:Number(input)};
      fields.radius.value=input;
      reflectSlider(fields.radius);
    } else if (Object.hasOwn(value,name)) {
      value={...value,[name]:input};
      if (name==='accent') fields.accentChoice.value='custom';
      if (name==='radius') fields.radiusPreset.value='custom';
    }
    if (field.type==='range') reflectSlider(field);
    status.textContent='';
    draw();
  });
  form.addEventListener('change',async event=>{
    if (event.target.name==='photo') {
      const file=event.target.files[0];
      if (!file) return;
      const request=++photoRequest;
      try {
        const image=await storeablePhoto(file);
        if (request!==photoRequest || !root.isConnected) return;
        value={...value,wallpaper:'photo',image};
        refreshFields();
        status.textContent='Ảnh sẵn sàng để áp dụng.';
      } catch (error) {if(request===photoRequest)status.textContent=error.message;}
      event.target.value='';
      return;
    }
    const id=event.target.dataset.widgetVisible;
    if (!id) return;
    value={...value,hidden:event.target.checked?value.hidden.filter(item=>item!==id):[...value.hidden,id]};
    draw();
  });
  form.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if (button.dataset.move) {
      const id=button.closest('li').dataset.widgetRow, index=value.order.indexOf(id);
      const order=[...value.order], next=index+Number(button.dataset.move);
      [order[index],order[next]]=[order[next],order[index]];
      value={...value,order};
      const direction=button.dataset.move;
      refreshFields();
      const row=list.children[next];
      (row.querySelector('[data-move="'+direction+'"]:enabled')||row.querySelector('input')).focus();
    }
    switch (button.dataset.studioAction) {
      case 'preview':
        root.querySelector('.n5-studio-sample h2').focus();
        break;
      case 'cancel':
        photoRequest++;
        value=app.snapshot();reading=readReading();motion=window.n5Effects.getMode();pins=workspace.snapshotPins();pinsChanged=false;
        status.textContent='Đã hủy thay đổi trong bản xem trước.';
        refreshFields();
        break;
      case 'reset':
        photoRequest++;
        value=app.normalize(app.defaults);reading={...readingDefaults};motion='auto';pins=[];pinsChanged=true;
        status.textContent='Đã đưa bản xem trước về mặc định. Bấm Áp dụng để lưu.';
        refreshFields();
        break;
      case 'layout':
        value={...value,order:[...app.defaults.order],hidden:[]};
        refreshFields();
        break;
      case 'removePhoto':
        photoRequest++;
        value={...value,image:'',wallpaper:'default'};
        refreshFields();
        break;
    }
  });
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const prior=app.snapshot(), priorReading=readReading(), priorMotion=window.n5Effects.getMode();
    try {
      app.save(value);
      saveReading(reading);
      if (motion!==priorMotion && !window.n5Effects.setMode(motion)) throw Error('Không lưu được chuyển động.');
      if (pinsChanged && pins.join()!==workspace.snapshotPins().join()) workspace.savePins(pins);
      pins=workspace.snapshotPins();
      pinsChanged=false;
      refreshFields();
      status.textContent='Đã áp dụng giao diện.';
    } catch {
      try {app.save(prior);saveReading(priorReading);if (motion!==priorMotion) window.n5Effects.setMode(priorMotion);} catch {}
      status.textContent='Thiết bị không lưu được thay đổi. Hãy thử lại hoặc giảm kích thước ảnh.';
    }
  });
  gallery.addEventListener('click',event=>{
    const button=event.target.closest('[data-theme-choice]');
    if (!button) return;
    value={...value,theme:button.dataset.themeChoice};
    status.textContent='';
    refreshFields();
  });
  if (matchMedia('(prefers-color-scheme: dark)').addEventListener) {
    const system=matchMedia('(prefers-color-scheme: dark)');
    const refresh=()=>{
      if (!root.isConnected) {system.removeEventListener('change',refresh);return;}
      if (value.mode==='system') {paintedMode=undefined;draw();}
    };
    system.addEventListener('change',refresh);
    root.n5DisposeStudio=()=>system.removeEventListener('change',refresh);
  }
  screen.addEventListener('change',()=>{flipped=false;draw();});
  preview.addEventListener('click',event=>{
    if (!event.target.closest('.n5-sample-flashcard')) return;
    flipped=!flipped;
    draw();
    preview.querySelector('button').focus();
  });
  refreshFields();
}
