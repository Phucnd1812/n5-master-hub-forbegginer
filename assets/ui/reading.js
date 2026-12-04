const DISPLAY='n5_lookup_display_v1';
const READING='n5_reading_preferences_v1';
const defaults={japanese:100,vietnamese:100,line:1.65,density:'balanced'};
const sizes={japanese:[85,125],vietnamese:[85,125],line:[1.35,2.1]};
const density={airy:'Thoáng',balanced:'Cân bằng',compact:'Gọn'};

function read(key) {
  try {return JSON.parse(localStorage.getItem(key) || '{}') || {};}
  catch {return {};}
}

export function readAnnotations() {
  const saved=read(DISPLAY);
  return {roman:saved.roman!==false,furigana:saved.furigana!==false};
}

function normalizeDimensions(saved) {
  const value=Object.fromEntries(Object.entries(sizes).map(([key,[min,max]])=>
    [key,Number.isFinite(saved[key])?Math.max(min,Math.min(saved[key],max)):defaults[key]]));
  return {...value,density:Object.hasOwn(density,saved.density)?saved.density:defaults.density};
}

function readDimensions() {return normalizeDimensions(read(READING));}
export function readReading() {return {...readDimensions(),...readAnnotations()};}
export const readingDefaults={...defaults,roman:true,furigana:true};
export function saveReading(value) {
  const dimensions=normalizeDimensions(value);
  const annotations={roman:value.roman!==false,furigana:value.furigana!==false};
  localStorage.setItem(READING,JSON.stringify(dimensions));
  localStorage.setItem(DISPLAY,JSON.stringify(annotations));
  updateAnnotations(annotations);
  for (const root of document.querySelectorAll('[data-n5-reading-settings]')) root.dispatchEvent(new Event('n5-reading-change'));
}
if (typeof window!=='undefined') window.n5Reading={snapshot:readReading,save:saveReading};

function apply(value,annotations) {
  const html=document.documentElement;
  html.style.setProperty('--n5-japanese-scale',String(value.japanese/100));
  html.style.setProperty('--n5-vietnamese-scale',String(value.vietnamese/100));
  html.style.setProperty('--n5-reading-line',String(value.line));
  html.dataset.n5Density=value.density;
  html.dataset.n5Furigana=String(annotations.furigana);
  html.dataset.n5Romaji=String(annotations.roman);
}

export function saveAnnotations(value) {
  try {localStorage.setItem(DISPLAY,JSON.stringify(value));} catch {}
  updateAnnotations(value);
}

function updateAnnotations(value) {
  apply(readDimensions(),value);
  document.dispatchEvent(new CustomEvent('n5-annotations',{detail:value}));
}

export function mountReadingPreferences(root,{showAnnotations=true}={}) {
  if (!root || root.dataset.n5Mounted) return;
  root.dataset.n5Mounted='true';
  let value=readDimensions();
  let annotations=readAnnotations();
  const slider=(name,label,step)=>'<label>'+label+' <span data-reading-output="'+name+'" aria-hidden="true"></span><input type="range" name="'+name+
    '" min="'+sizes[name][0]+'" max="'+sizes[name][1]+'" step="'+step+'"></label>';
  root.innerHTML=(showAnnotations?'<h2>Tùy chỉnh đọc</h2>':'')+'<div class="n5-reading-options">'+slider('japanese','Chữ tiếng Nhật',5)+
    slider('vietnamese','Chữ tiếng Việt',5)+slider('line','Khoảng cách dòng',.05)+
    '<label>Mật độ <select name="density">'+Object.entries(density).map(([key,title])=>'<option value="'+key+'">'+title+'</option>').join('')+
    '</select></label>'+(showAnnotations?'<label><input type="checkbox" name="furigana"> Hiện Furigana</label>'+
    '<label><input type="checkbox" name="roman"> Hiện Romaji</label>':'')+'</div>'+
    (showAnnotations?'<div class="n5-reading-example"><p lang="ja"><ruby>日本語<rt>にほんご</rt></ruby>を勉強しています。</p>'+
    '<p data-grammar-reading="roman">Nihongo o benkyō shite imasu.</p><p lang="vi">Đang học tiếng Nhật.</p></div>':'')+
    '<button type="button" class="n5-lookup-chip" data-reading-reset>Khôi phục mặc định</button>';
  function refresh() {
    for (const [key,current] of Object.entries(value)) {
      const field=root.querySelector('[name="'+key+'"]');
      field.value=current;
      const output=root.querySelector('[data-reading-output="'+key+'"]');
      if (output) {
        const amount=key==='line'?current.toFixed(2):current+'%';
        output.textContent=amount;
        field.setAttribute('aria-valuetext',amount);
      }
    }
    if (showAnnotations) for (const [key,visible] of Object.entries(annotations)) root.querySelector('[name="'+key+'"]').checked=visible;
  }
  function update() {
    try {localStorage.setItem(READING,JSON.stringify(value));} catch {}
    if (showAnnotations) saveAnnotations(annotations);
    else apply(value,readAnnotations());
    refresh();
  }
  root.addEventListener('input',event=>{
    const {name,checked}=event.target;
    if (Object.hasOwn(annotations,name)) annotations={...annotations,[name]:checked};
    else if (name==='density') value={...value,density:event.target.value};
    else if (Object.hasOwn(sizes,name)) value={...value,[name]:event.target.valueAsNumber};
    else return;
    update();
  });
  root.querySelector('[data-reading-reset]').addEventListener('click',()=>{
    value={...defaults};
    if (showAnnotations) annotations={roman:true,furigana:true};
    update();
  });
  root.addEventListener('n5-reading-change',()=>{
    value=readDimensions();
    annotations=readAnnotations();
    refresh();
  });
  refresh();
}

if (typeof document!=='undefined') apply(readDimensions(),readAnnotations());
