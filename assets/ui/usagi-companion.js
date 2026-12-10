(() => {
  'use strict';
  const key='n5_usagi_preferences_v1';
  const enabled=document.querySelector('meta[name="n5-usagi-companion"]')?.content==='enabled';
  const base=new URL('assets/mascots/usagi/',document.baseURI);
  const states=new Set(['welcome','study','thinking','celebrate','encourage','sleep']);
  const tickets=new WeakMap();
  const pending=new WeakMap();
  let manifest, welcomed=false;

  function validate(value) {
    if (value?.schema!==1 || typeof value.show!=='boolean' || typeof value.motion!=='boolean') {
      throw Error('Tùy chọn Usagi không hợp lệ.');
    }
    return {schema:1,show:value.show,motion:value.motion};
  }

  function snapshot() {
    try {return validate(JSON.parse(localStorage.getItem(key)));}
    catch {return {schema:1,show:true,motion:true};}
  }

  function restore(value) {
    const prefs=validate(value);
    localStorage.setItem(key,JSON.stringify(prefs));
    document.documentElement.dataset.usagiMotion=prefs.motion?'on':'off';
    if (!prefs.show) document.querySelectorAll('[data-usagi-state]').forEach(node=>node.remove());
  }

  function path(value,expected) {
    if (value!==expected) throw Error('Đường dẫn ảnh Usagi không hợp lệ.');
    return new URL(value,base).href;
  }

  function clear(host) {
    if (!host) return;
    tickets.delete(host);
    host.querySelector('[data-usagi-state]')?.remove();
  }

  async function show(host,state) {
    if (!enabled || !host?.isConnected || !states.has(state) || !snapshot().show) return;
    clear(host);
    const picture=document.createElement('picture');
    picture.dataset.usagiState=state;
    picture.setAttribute('aria-hidden','true');
    tickets.set(host,picture);
    host.append(picture);
    try {
      manifest ??= fetch(new URL('manifest.json',base)).then(response=>{
        if (!response.ok) throw Error('Chưa tải được bộ ảnh Usagi.');
        return response.json();
      }).catch(()=>{manifest=undefined;return null;});
      const mapping=(await manifest)?.[state];
      if (!mapping || !picture.isConnected || tickets.get(host)!==picture || !snapshot().show) {picture.remove();return;}
      const source=document.createElement('source');
      source.type='image/webp';
      source.srcset=path(mapping.webp,'assets/'+state+'-256.webp')+' 1x, '+path(mapping.webp2x,'assets/'+state+'-512.webp')+' 2x';
      const img=document.createElement('img');
      img.alt='';
      img.width=96;
      img.height=96;
      img.decoding='async';
      img.loading='lazy';
      img.addEventListener('error',()=>picture.remove(),{once:true});
      picture.append(source,img);
      img.src=path(mapping.pngFallback,'assets/'+state+'-512.png');
    } catch { picture.remove(); }
  }

  function thinking(host,signal) {
    if (!enabled || !host || signal?.aborted) return ()=>{};
    const ticket={};
    pending.set(host,ticket);
    const timer=setTimeout(()=>{if (pending.get(host)===ticket) void show(host,'thinking');},350);
    const finish=()=>{
      clearTimeout(timer);
      if (pending.get(host)===ticket) {pending.delete(host);clear(host);}
      signal?.removeEventListener('abort',finish);
    };
    signal?.addEventListener('abort',finish,{once:true});
    return finish;
  }

  function mountSettings(root) {
    if (!enabled || !root) return;
    root.innerHTML='<h2>Usagi Companion</h2><label><input type="checkbox" name="show"> Hiện Usagi</label>'+
      '<label><input type="checkbox" name="motion"> Hiệu ứng chuyển động Usagi</label>';
    for (const input of root.querySelectorAll('input')) input.checked=snapshot()[input.name];
    root.addEventListener('change',event=>{
      const input=event.target;
      try {restore({...snapshot(),[input.name]:input.checked});}
      catch {input.checked=!input.checked;}
    });
  }

  document.documentElement.dataset.usagiMotion=snapshot().motion?'on':'off';
  window.n5Usagi={key,enabled,snapshot,restore,validate,show,clear,thinking,mountSettings,
    welcome(host) {if (!welcomed && host && snapshot().show) {welcomed=true;void show(host,'welcome');}}};
})();
