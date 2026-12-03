(() => {
  const prefix='n5_practice_v1:';
  const views=['formPractice','conjugation','mockExam'];
  const key=kind=>prefix+kind;
  function read(kind) {
    try {
      const raw=localStorage.getItem(key(kind));
      if (!raw || raw.length>100000) return null;
      const data=JSON.parse(raw);
      return data.schema===1 && typeof data.id==='string' && /^[a-f0-9-]{36}$/u.test(data.id) &&
        Number.isSafeInteger(data.revision) && data.revision>0 && Number.isFinite(data.started) ? data : null;
    } catch {return null;}
  }
  function write(kind,data) {
    try {localStorage.setItem(key(kind),JSON.stringify({...data,schema:1}));return true;}
    catch {return false;}
  }
  function clear(kind,id) {
    try {if(read(kind)?.id===id)localStorage.removeItem(key(kind));} catch {}
  }
  window.n5Practice={
    read,write,clear,
    start:()=>({id:crypto.randomUUID(),revision:0,started:Date.now(),pending:[]}),
    lock:callback=>navigator.locks?.request ? navigator.locks.request(prefix,callback) : Promise.resolve().then(callback),
    setRoute(view) {
      try {
        if (views.includes(view)) sessionStorage.setItem(key('route'),view);
        else sessionStorage.removeItem(key('route'));
      } catch {}
    },
    route() {
      try {
        const view=sessionStorage.getItem(key('route'));
        return views.includes(view) && read(view) ? view : 'dashboard';
      } catch {return 'dashboard';}
    },
  };
})();
