/* Home hero: layered collage. Pieces come together on load, then drift on scroll and with the mouse.
   Chosen by Sam, 9 Dec 2026. Layers cut from hero.webp by tools/split-hero.js. */
(()=>{
  const root=document.documentElement, art=document.querySelector('.hero-art');
  if(!art) return;
  const hero=art.closest('.hero, .hero-band, section'), layers=[...art.querySelectorAll('.hl')];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let started=false;
  const go=()=>{ if(started) return; started=true; root.classList.add('hm-go'); };
  Promise.all(layers.map(l=>l.querySelector('img').decode().catch(()=>{}))).then(go);
  setTimeout(go,2500);                                   // never leave the picture hidden

  let sy=0,px=0,py=0,tx=0,ty=0,ticking=false;
  const draw=()=>{
    ticking=false; px+=(tx-px)*.12; py+=(ty-py)*.12;
    for(const l of layers){
      const d=+l.dataset.depth, p=+l.dataset.ptr;
      const r=l.dataset.spin? Math.max(-8,Math.min(8,sy*-.02)) : 0;
      l.style.transform=`translate3d(${(px*p).toFixed(2)}px,${(sy*d+py*p).toFixed(2)}px,0) rotate(${r.toFixed(2)}deg)`;
    }
    if(Math.abs(tx-px)>.01||Math.abs(ty-py)>.01) tick();
  };
  const tick=()=>{ if(!ticking&&!still.matches){ticking=true;requestAnimationFrame(draw);} };
  addEventListener('scroll',()=>{const r=hero.getBoundingClientRect(); if(r.bottom<0) return; sy=Math.max(0,-r.top); tick();},{passive:true});
  hero.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return;
    const r=hero.getBoundingClientRect(); tx=-((e.clientX-r.left)/r.width-.5); ty=-((e.clientY-r.top)/r.height-.5); tick(); });
  hero.addEventListener('pointerleave',()=>{tx=ty=0;tick();});
})();
