export function bindSheetGesture({dialog,handle,content,dismiss,resize}) {
  const mobile=matchMedia('(max-width: 767px)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const root=document.documentElement;
  let gesture, timer, frame, offset=0, height=1, suppressClickUntil=0;

  function reset() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    timer=frame=0;
    gesture=null;
    offset=0;
    dialog.removeAttribute('data-sheet-motion');
    dialog.style.removeProperty('--n5-sheet-offset');
    root.style.removeProperty('--n5-lookup-shade');
  }

  const available=()=>dialog.open && mobile.matches && dialog.hasAttribute('data-native-sheet') && !timer;
  function begin(id,x,y,time,handleDrag) {
    height=Math.max(dialog.offsetHeight,1);
    gesture={id,x,y,lastY:y,anchor:y,lastTime:time,speed:0,handleDrag,dragging:false};
  }

  function paint(y) {
    offset=y;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>{
      dialog.style.setProperty('--n5-sheet-offset',offset+'px');
      root.style.setProperty('--n5-lookup-shade',String(Math.max(0,1-offset/height)));
    });
  }

  function move(x,y,time,event) {
    const current=gesture;
    if (!current || !available()) return;
    const step=y-current.lastY;
    if (!current.dragging) {
      if (Math.abs(x-current.x)>Math.abs(y-current.y)+8) {gesture=null;return;}
      if (!current.handleDrag && (content.scrollTop>1 || step<=0)) {
        current.anchor=y;
      } else if (Math.abs(y-current.anchor)>8 && (current.handleDrag || event.cancelable)) {
        current.dragging=true;
        dialog.dataset.sheetMotion='drag';
      }
    }
    if (current.dragging) {
      if (event.cancelable) event.preventDefault();
      paint(Math.max(0,y-current.anchor));
    }
    if (step) current.speed=step/Math.max(12,time-current.lastTime);
    current.lastY=y;
    current.lastTime=time;
  }

  function finish(y,time,cancelled=false) {
    const current=gesture;
    gesture=null;
    if (!current?.dragging) return;
    suppressClickUntil=performance.now()+350;
    const distance=y-current.anchor;
    const speed=time-current.lastTime<100 ? current.speed : 0;
    const close=!cancelled && (distance>=95 || distance>=32 && speed>.65);
    const expand=!cancelled && current.handleDrag && distance < -45;
    const complete=()=>{
      reset();
      if (close) dismiss();
      else if (expand) resize(true);
    };
    if (reduced.matches || !offset) {complete();return;}
    dialog.dataset.sheetMotion=close?'exit':'settle';
    // Leave the latest position painted before transitioning to the target.
    cancelAnimationFrame(frame);
    dialog.style.setProperty('--n5-sheet-offset',offset+'px');
    void dialog.offsetWidth;
    paint(close?height+24:0);
    timer=setTimeout(complete,220);
  }

  handle.addEventListener('pointerdown',event=>{
    if (!available() || !event.isPrimary || event.button!==0) return;
    begin(event.pointerId,event.clientX,event.clientY,event.timeStamp,true);
    if (event.isTrusted) handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove',event=>{
    if (gesture?.handleDrag && event.pointerId===gesture.id) move(event.clientX,event.clientY,event.timeStamp,event);
  });
  handle.addEventListener('pointerup',event=>{
    if (!gesture?.handleDrag || event.pointerId!==gesture.id) return;
    // A fast flick can end before a separate pointermove is delivered.
    if (event.clientY!==gesture.lastY) move(event.clientX,event.clientY,event.timeStamp,event);
    finish(event.clientY,event.timeStamp);
  });
  for (const type of ['pointercancel','lostpointercapture']) handle.addEventListener(type,event=>{
    if (gesture?.handleDrag && event.pointerId===gesture.id) finish(gesture.lastY,event.timeStamp,true);
  });
  handle.addEventListener('click',event=>{
    if (event.detail && performance.now()<suppressClickUntil) return;
    resize(!dialog.hasAttribute('data-expanded'));
  });

  content.addEventListener('touchstart',event=>{
    if (event.touches.length!==1) {if (gesture && !gesture.handleDrag) reset();return;}
    if (!available() || event.target.closest('input,textarea,select,[contenteditable]') || getSelection()?.isCollapsed===false) return;
    const touch=event.touches[0];
    begin(touch.identifier,touch.clientX,touch.clientY,event.timeStamp,false);
  },{passive:true});
  content.addEventListener('touchmove',event=>{
    if (!gesture || gesture.handleDrag) return;
    if (event.touches.length!==1 || getSelection()?.isCollapsed===false) {
      finish(gesture.lastY,event.timeStamp,true);return;
    }
    const touch=[...event.touches].find(item=>item.identifier===gesture.id);
    if (touch) move(touch.clientX,touch.clientY,event.timeStamp,event);
  },{passive:false});
  for (const type of ['touchend','touchcancel']) content.addEventListener(type,event=>{
    if (!gesture || gesture.handleDrag) return;
    const touch=[...event.changedTouches].find(item=>item.identifier===gesture.id);
    if (touch) finish(touch.clientY,event.timeStamp,type==='touchcancel');
  },{passive:true});
  content.addEventListener('click',event=>{
    if (event.detail && performance.now()<suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  },true);
  dialog.addEventListener('close',()=>{if (!dialog.open) reset();});
  mobile.addEventListener('change',reset);
  return reset;
}
