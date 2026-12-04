// The initial theme is applied before the app mounts. The editor loads on demand.
(() => {
  const storage='n5_appearance_v1';
  const modeKey='n5_hub_theme';
  const root=document.documentElement;
  const system=matchMedia('(prefers-color-scheme: dark)');
  const themes={
    native:{label:'Japanese Native',light:['#f4f1e9','#fffdf7','#26352e','#923b2c','#525e56','#fffdf7','#c8cdc2','#e4e8dc','#dce3d5','#eaece3'],
      dark:['#1a2429','#26343a','#f6f1e8','#efb49b','#b5c4bf','#26343a','#43554f','#30433f','#28423f','#202d31']},
    classic:{label:'Giao diện hiện tại',light:['#f2f4fa','#fbfcff','#192538','#4146aa','#4d5c72','#ffffff','#d7dfed'],
      dark:['#101626','#182338','#eff3fb','#abb3ff','#b8c4da','#1f2c43','#34425d']},
    zen:{label:'Zen',light:['#f2eee6','#fffcf6','#37352f','#ad533b','#635b4e','#ffffff','#d7cebb'],
      dark:['#25211d','#302a23','#f7eee1','#efa68c','#cabda9','#3a3229','#574b3f']},
    glacier:{label:'Glacier',light:['#e9f0fa','#f8fbff','#213b56','#417bb7','#475f7a','#ffffff','#c6d7e8'],
      dark:['#102337','#182f46','#e9f5ff','#9bcbff','#adc6db','#1e3951','#375570']},
    sakura:{label:'Sakura',light:['#fcf3f5','#fffafb','#472e39','#b94e70','#785461','#ffffff','#e9cfd9'],
      dark:['#281d27','#392735','#fbeaf1','#f3a8c4','#d7b8c7','#463241','#654a5a']},
    matcha:{label:'Matcha',light:['#eef2e8','#fafbf6','#263c2c','#587e45','#49624a','#ffffff','#cfdac7'],
      dark:['#1a281f','#25382b','#edf6e9','#a9d497','#b6cbb2','#304536','#465d48']},
    midnight:{label:'Midnight',light:['#e9eaf4','#f6f7fb','#262c43','#49598e','#515d7a','#ffffff','#cdd2e3'],
      dark:['#141b2b','#202b40','#f0f3fa','#91b1ee','#abb9d1','#28354e','#42516e']},
  };
  const widgets={continue:'Tiếp tục học',review:'Ôn tập',recent:'Tra cứu gần đây',tools:'Công cụ nhanh',progress:'Tiến độ giáo trình'};
  const order=Object.keys(widgets);
  const defaults={schema:1,theme:'native',mode:'system',accent:'',transparency:7,blur:4,glass:45,depth:45,
    radius:22,wallpaper:'default',image:'',reader:'theme',order,hidden:[]};
  const modes=['system','light','dark'];
  const choice=(value,values,fallback)=>values.includes(value)?value:fallback;
  const range=(value,min,max,fallback)=>Number.isFinite(value)?Math.round(Math.min(max,Math.max(min,value))):fallback;
  function read(key) {
    try {return localStorage.getItem(key);} catch {return null;}
  }
  function normalize(raw={}) {
    const value=raw && typeof raw==='object' && raw.schema===1 ? raw : defaults;
    const picked=Array.isArray(value.order)?value.order.filter(id=>order.includes(id)):[];
    return {schema:1,theme:Object.hasOwn(themes,value.theme)?value.theme:defaults.theme,
      mode:choice(value.mode,modes,'system'),
      accent:typeof value.accent==='string' && /^#[0-9a-f]{6}$/i.test(value.accent)?value.accent.toLowerCase():'',
      transparency:range(value.transparency,0,100,defaults.transparency),blur:range(value.blur,0,10,defaults.blur),
      glass:range(value.glass,0,100,defaults.glass),depth:range(value.depth,0,100,defaults.depth),
      radius:range(value.radius,4,32,defaults.radius),
      wallpaper:choice(value.wallpaper,['default','solid','gradient','geometry','paper','photo'],'default'),
      image:typeof value.image==='string' && value.image.length<=240000 && /^data:image\/jpeg;base64,[a-z0-9+/]+=*$/i.test(value.image)?value.image:'',
      reader:choice(value.reader,['theme','paper','plain'],'theme'),
      order:[...new Set([...picked,...order])],
      hidden:Array.isArray(value.hidden)?[...new Set(value.hidden.filter(id=>order.includes(id)))]:[]};
  }
  function snapshot() {
    let saved;
    try {saved=JSON.parse(read(storage));} catch {}
    const result=normalize(saved);
    result.mode=choice(read(modeKey),modes,result.mode);
    return result;
  }
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const blend=(a,b,p)=>'#'+rgb(a).map((v,i)=>Math.round(v*(1-p)+rgb(b)[i]*p).toString(16).padStart(2,'0')).join('');
  function luminance(hex) {
    return rgb(hex).reduce((sum,v,i)=>{
      const c=v/255;
      return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
    },0);
  }
  function contrast(a,b) {
    const x=luminance(a),y=luminance(b);
    return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  }
  function readable(seed,surfaces,dark) {
    const endpoint=dark?'#ffffff':'#000000';
    const valid=value=>surfaces.every(surface=>contrast(value,surface)>=4.6);
    if (valid(seed)) return seed;
    for (let i=1;i<20;i++) {
      const value=blend(seed,endpoint,i/20);
      if (valid(value)) return value;
    }
    return endpoint;
  }
  const darkMode=value=>value.mode==='dark' || value.mode==='system' && system.matches;
  function tokens(value) {
    const dark=darkMode(value);
    const [bg,surface,text,seed,muted,elevated,border,soft=blend(surface,text,.07),hero=soft,navigation=bg]=themes[value.theme][dark?'dark':'light'];
    const accentSoft=blend(surface,value.accent||seed,.10);
    const accent=readable(value.accent||seed,[bg,surface,soft,elevated,accentSoft,hero,navigation],dark);
    const ink=contrast(accent,'#ffffff')>=4.6?'#ffffff':'#000000';
    const glass=blend(surface,accent,.06+.07*value.glass/100);
    return {bg,surface,text,muted,accent,ink,soft,accentSoft,glass,elevated,border,hero,navigation,dark};
  }
  function paint(node,value,preview=false) {
    const theme=tokens(value);
    const {bg,surface,text,muted,accent,ink,soft,accentSoft,glass,elevated,border,hero,navigation,dark}=theme;
    node.dataset.n5Theme=value.theme;
    node.dataset.n5Wallpaper=value.wallpaper;
    node.dataset.n5Reader=value.reader;
    node.classList.toggle('dark',dark);
    const custom=preview || value.theme!=='classic' || !!value.accent;
    node.toggleAttribute('data-n5-custom-palette',custom);
    node.toggleAttribute('data-n5-custom-glass',preview || custom || ['transparency','glass','blur','depth'].some(key=>value[key]!==defaults[key]));
    node.toggleAttribute('data-n5-custom-shape',preview || value.radius!==defaults.radius);
    const variables={bg,surface,text,muted,accent,'accent-strong':accent,'on-accent':ink,'accent-soft':accentSoft,
      'surface-soft':soft,'surface-elevated':elevated,border,hero,navigation,focus:accent,'chrome-top':bg,sky:accent,
      'studio-glass':blend(value.theme==='native'?navigation:glass,bg,value.transparency*.004),'studio-highlight':accentSoft,
      'studio-blur':value.blur+'px','studio-depth':String(value.depth/100),'studio-opacity':String(100-value.transparency*.18)+'%',
      'panel-radius':value.radius+'px','card-radius':Math.round(value.radius*.85)+'px',
      'control-radius':Math.max(4,Math.round(value.radius*.55))+'px',
      'photo':value.wallpaper==='photo'&&value.image?'url("'+value.image+'")':'none'};
    for (const [name,v] of Object.entries(variables)) {
      const shape=name.endsWith('radius');
      if (name==='photo' || name.startsWith('studio-') || (shape ? node.hasAttribute('data-n5-custom-shape') : custom))
        node.style.setProperty('--n5-'+name,v);
      else node.style.removeProperty('--n5-'+name);
    }
    return theme;
  }
  function apply() {
    const value=snapshot();
    const theme=paint(root,value);
    const control=document.getElementById('themeToggleBtn');
    if (control) {
      const label={light:'Giao diện sáng',dark:'Giao diện tối',system:'Giao diện tự động theo thiết bị'}[value.mode];
      control.title=label+' · Bấm để đổi chế độ';
      control.setAttribute('aria-label',label+'. Bấm để đổi chế độ');
      control.dataset.themeMode=value.mode;
    }
    document.querySelector('meta[name="theme-color"]').content=
      root.hasAttribute('data-n5-custom-palette')?theme.bg:(theme.dark?'#071827':'#e5f4fb');
  }
  function layout(container) {
    if (!container) return;
    const {order,hidden}=snapshot();
    const customized=hidden.length>0 || order.some((id,index)=>id!==defaults.order[index]);
    if (!customized && !container.hasAttribute('data-n5-arranged')) return;
    container.toggleAttribute('data-n5-arranged',customized);
    const blocks=new Map([...container.querySelectorAll('[data-n5-widget]')].map(node=>[node.dataset.n5Widget,node]));
    for (const id of order) {
      const block=blocks.get(id);
      if (!block) continue;
      block.hidden=hidden.includes(id);
      // Use real DOM order so visual order, tab order and screen readers agree.
      container.append(block);
    }
    if (!customized && blocks.has('continue')) {
      container.querySelector('.n5-study-collection')?.before(blocks.get('continue'));
    }
  }
  function save(value) {
    const next=normalize(value), prior=read(storage), priorMode=read(modeKey);
    try {
      localStorage.setItem(storage,JSON.stringify(next));
      localStorage.setItem(modeKey,next.mode);
    } catch (error) {
      for (const [key,before] of [[storage,prior],[modeKey,priorMode]]) {
        try {if(before===null)localStorage.removeItem(key);else localStorage.setItem(key,before);} catch {}
      }
      throw error;
    }
    apply();
    layout(document.getElementById('dashboardPage'));
  }
  window.n5Appearance={themes,widgets,defaults,normalize,snapshot,tokens,contrast,paint,apply,save,layout};
  apply();
  window.addEventListener('storage',event=>{
    if (![storage,modeKey].includes(event.key)) return;
    apply();
    layout(document.getElementById('dashboardPage'));
  });
  system.addEventListener?.('change',apply);
  document.getElementById('themeToggleBtn')?.addEventListener('click',()=>{
    const next=({system:'light',light:'dark',dark:'system'})[snapshot().mode];
    try {localStorage.setItem(modeKey,next);apply();} catch {}
  });
})();
