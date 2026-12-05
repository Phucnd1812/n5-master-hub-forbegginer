(() => {
  const main = document.getElementById('mainContainer');
  const sidebar = document.getElementById('sidebar');
  const pinnedList = document.querySelector('[data-n5-pinned]');
  const tabBar = document.getElementById('mobileBottomNav');
  const focusButton = document.getElementById('n5FocusToggle');
  const desktop = matchMedia('(min-width: 768px)');
  const focusViews = new Set(['vocab','kanji','grammar','reading','listening','shadowing','flashcard','formPractice','conjugation','mockExam']);
  const scrollViews = new Set(['vocab','kanji','grammar','reading','global-search']);
  const key = 'n5_workspace_pins_v1';
  const tools = {
    translator: {label:'Dịch Nhật – Việt', icon:'languages', open:()=>navigateTo('translator')},
    formPractice: {label:'Luyện chia thể', icon:'repeat-2', open:()=>navigateTo('formPractice')},
    grammarChecker: {label:'Kiểm tra câu', icon:'spell-check', open:origin=>n5OpenLearningTool('checker',origin)},
    handwriting: {label:'Viết tay Kanji', icon:'pen-line', open:()=>toggleHandwritingSearch(true)},
  };
  const normalizePins=value=>Array.isArray(value)?[...new Set(value.filter(id=>typeof id==='string' && Object.hasOwn(tools,id)))]:[];
  function readPins() {
    try { return normalizePins(JSON.parse(localStorage.getItem(key)||'[]')); }
    catch { return []; }
  }
  let pins=readPins();
  let view = 'dashboard';
  let isFocused = false;
  let scrollFrame = 0;
  let lastScroll = Math.max(0,scrollY);
  let momentum = 0;
  let cardGesture;

  const closeRail = () => document.body.removeAttribute('data-n5-rail-open');

  function renderPins(refreshIcons = false) {
    pinnedList.hidden = !pins.length;
    const controls = pinnedList.querySelector('[data-n5-pinned-list]');
    const active = controls.contains(document.activeElement) ? document.activeElement.dataset.n5Tool : '';
    controls.innerHTML = pins.map(id=>{
      const {label,icon}=tools[id];
      return '<button type="button" class="n5-native-action" data-n5-tool="'+id+'" title="'+label+
        '" aria-label="'+label+'"><i data-lucide="'+icon+'" aria-hidden="true"></i><span>'+label+'</span></button>';
    }).join('');
    if (active) controls.querySelector('[data-n5-tool="'+active+'"]')?.focus({preventScroll:true});
    for (const button of main.querySelectorAll('[data-n5-pin]')) {
      const id=button.dataset.n5Pin;
      const pinned=pins.includes(id);
      button.setAttribute('aria-pressed',String(pinned));
      button.title=(pinned?'Bỏ ghim ':'Ghim ')+tools[id].label;
      button.setAttribute('aria-label',button.title);
    }
    markPinned();
    if (refreshIcons && pins.length) window.lucide?.createIcons();
  }

  function markPinned() {
    const current=sidebar.querySelector('.nav-item[aria-current="page"]')?.dataset.nav;
    for (const button of pinnedList.querySelectorAll('[data-n5-tool]')) {
      if (button.dataset.n5Tool===current) button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
  }

  function savePins(value) {
    const next=normalizePins(value);
    localStorage.setItem(key,JSON.stringify(next));
    pins=next;
    renderPins(true);
  }

  function syncFocus() {
    const applicable=focusViews.has(view);
    const active=applicable && isFocused;
    document.body.toggleAttribute('data-n5-focus',active);
    focusButton.hidden=!applicable;
    focusButton.setAttribute('aria-pressed',String(active));
    const label=active?'Thoát chế độ tập trung':'Chế độ tập trung';
    focusButton.setAttribute('aria-label',label);
    focusButton.title=label;
  }

  function setFocus(next) {
    const {scroller,readingTop}=n5LearningViewport(main);
    const anchor=[...main.querySelectorAll('[data-n5-study-card],.flashcard-stage,.n5-book-paper,.n5-vinyl-player,#mockQuestion')].find(element=>
      element.getBoundingClientRect().bottom>readingTop+8);
    const top=anchor?.getBoundingClientRect().top;
    isFocused=next;
    closeRail();
    syncFocus();
    if (anchor) {
      const delta=anchor.getBoundingClientRect().top-top;
      if (Math.abs(delta)>1) scroller.scrollBy({top:delta,behavior:'instant'});
    }
    showTabs();
  }

  function showTabs() {
    tabBar.classList.remove('is-scroll-hidden');
    lastScroll=Math.max(0,scrollY);
    momentum=0;
    if (!desktop.matches) document.documentElement.toggleAttribute('data-n5-result-scrolled',lastScroll>=80);
  }

  function onScroll() {
    scrollFrame=0;
    if (desktop.matches) return;
    const y=Math.max(0,scrollY);
    document.documentElement.toggleAttribute('data-n5-result-scrolled',y>=80);
    if (y<44 || !scrollViews.has(view) || tabBar.contains(document.activeElement) ||
        document.body.hasAttribute('data-n5-focus') || document.body.classList.contains('sidebar-drawer-open')) {
      showTabs();
      return;
    }
    const delta=y-lastScroll;
    lastScroll=y;
    if (!delta) return;
    if (momentum && Math.sign(delta)!==Math.sign(momentum)) momentum=0;
    momentum+=delta;
    if (momentum>64) tabBar.classList.add('is-scroll-hidden');
    else if (momentum < -24) tabBar.classList.remove('is-scroll-hidden');
  }

  function renderRecentTranslations(root) {
    const load=()=>{
      if (!root?.isConnected) return;
      import('../translation/memory.js').then(({history})=>history()).then(rows=>{
        if (!root.isConnected || !rows?.length) return;
        root.hidden=false;
        const empty=root.parentElement.querySelector('[data-n5-recent-empty]');
        if (empty) empty.hidden=true;
        for (const row of rows.slice(0,2)) {
          const control=document.createElement('button');
          control.type='button';
          control.className='n5-recent-line';
          control.textContent=row.text.length>140?row.text.slice(0,139)+'…':row.text;
          control.lang=row.direction==='vi-ja'?'vi':'ja';
          control.addEventListener('click',()=>{
            n5TranslationDraft={text:row.text,direction:row.direction==='romaji'?'ja-vi':row.direction};
            navigateTo('translator');
          });
          root.append(control);
        }
      }).catch(()=>{});
    };
    if ('requestIdleCallback' in window) requestIdleCallback(load,{timeout:1000});
    else setTimeout(load,300);
  }

  function onClick(event) {
    const button=event.target.closest('[data-n5-tool],[data-n5-pin],[data-n5-palette]');
    if (!button) return;
    if (button.hasAttribute('data-n5-palette')) {
      if (timedMockExamActive()) return;
      n5LoadLookup().then(lookup=>{if (!timedMockExamActive()) lookup.openPalette(button);}).catch(()=>focusN5Search());
      return;
    }
    const id=button.dataset.n5Tool || button.dataset.n5Pin;
    if (!Object.hasOwn(tools,id)) return;
    if (button.dataset.n5Pin) {
      const pinned=!pins.includes(id);
      try {
        savePins(pinned?[...pins,id]:pins.filter(value=>value!==id));
        showToast((pinned?'Đã ghim ': 'Đã bỏ ghim ')+tools[id].label);
      } catch { showToast('Thiết bị chưa lưu được công cụ ghim.'); }
    } else {
      closeRail();
      tools[id].open(button);
    }
  }

  main.addEventListener('touchstart',event=>{
    cardGesture=undefined;
    const card=event.target.closest('.flashcard-stage');
    if (!card || event.target.closest('button') || event.touches.length!==1) return;
    const {clientX,clientY,identifier}=event.touches[0];
    cardGesture={card,clientX,clientY,identifier};
  },{passive:true});
  main.addEventListener('touchend',event=>{
    const start=cardGesture;
    cardGesture=undefined;
    if (!start?.card.isConnected || event.touches.length) return;
    const touch=Array.from(event.changedTouches).find(item=>item.identifier===start.identifier);
    if (!touch) return;
    const dx=touch.clientX-start.clientX;
    const dy=touch.clientY-start.clientY;
    if (Math.abs(dx)<56 || Math.abs(dx)<Math.abs(dy)*1.5) return;
    event.preventDefault();
    if (dx<0) nextFlashcard();
    else prevFlashcard();
  },{passive:false});
  main.addEventListener('touchcancel',()=>{cardGesture=undefined;},{passive:true});

  window.n5Workspace = {
    show(next) {
      if (view!==next) {
        closeRail();
        showTabs();
      }
      view=next;
      syncFocus();
      markPinned();
    },
    renderPins,
    renderRecentTranslations,
    normalizePins,
    snapshotPins:()=>[...pins],
    pinOptions:Object.fromEntries(Object.entries(tools).map(([id,{label}])=>[id,label])),
    savePins,
  };
  window.addEventListener('storage',event=>{
    if (event.key!==key) return;
    pins=readPins();
    renderPins(true);
  });
  focusButton.addEventListener('click',()=>{
    if (!focusViews.has(view)) return;
    setFocus(!isFocused);
  });
  desktop.addEventListener('change',()=>{closeRail();showTabs();});
  window.addEventListener('scroll',()=>{
    if (!scrollFrame) scrollFrame=requestAnimationFrame(onScroll);
  },{passive:true});
  window.addEventListener('resize',showTabs,{passive:true});
  document.addEventListener('click',onClick);
  sidebar.addEventListener('click',event=>{
    const summary=event.target.closest('summary[data-n5-nav-heading]');
    if (!summary || !desktop.matches || !document.body.matches('.sidebar-collapsed,[data-n5-focus]')) return;
    if (!document.body.hasAttribute('data-n5-rail-open')) {
      event.preventDefault();
      document.body.setAttribute('data-n5-rail-open','');
      summary.parentElement.open=true;
    }
  });
  document.addEventListener('pointerdown',event=>{
    if (!sidebar.contains(event.target)) closeRail();
  });
  document.addEventListener('keydown',event=>{
    if (event.key!=='Escape' || event.defaultPrevented || event.isComposing || document.querySelector('dialog[open]') ||
        event.target.closest?.('#n5SearchShell')) return;
    if (document.body.hasAttribute('data-n5-rail-open')) {
      closeRail();
      sidebar.querySelector('details[open] > summary')?.focus({preventScroll:true});
    } else if (document.body.hasAttribute('data-n5-focus') && !document.body.classList.contains('sidebar-drawer-open')) {
      setFocus(false);
      focusButton.focus({preventScroll:true});
    }
  });
  renderPins();
})();
