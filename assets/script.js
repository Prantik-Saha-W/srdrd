(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const intro = document.getElementById('intro');
  const introCanvas = document.getElementById('intro-sky');
  const introCtx = introCanvas.getContext('2d');
  let introTimer, introFrame = 0;
  function startFireworks() {
    const w = intro.clientWidth, h = intro.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    introCanvas.width = Math.round(w*dpr);
    introCanvas.height = Math.round(h*dpr);
    introCtx.setTransform(dpr,0,0,dpr,0,0);
    const particles = [];
    const bursts = [
      {time:.15,x:.50,y:.42,count:100,spread:145},
      {time:.85,x:.25,y:.32,count:75,spread:105},
      {time:1.5,x:.75,y:.34,count:85,spread:125},
      {time:2.2,x:.51,y:.29,count:95,spread:155}
    ];
    let start = 0, previous = 0;
    function animate(now) {
      if (intro.hidden) return;
      if (!start) start = now;
      const t = (now-start)/1000;
      const dt = Math.min((now-(previous || now))/1000,.04);
      previous = now;
      introCtx.clearRect(0,0,w,h);
      const glow = introCtx.createRadialGradient(w*.5,h*.43,0,w*.5,h*.43,Math.max(w,h)*.48);
      glow.addColorStop(0,'rgba(124,78,23,'+(.17*Math.min(t,1))+')');
      glow.addColorStop(1,'rgba(7,7,7,0)');
      introCtx.fillStyle=glow;introCtx.fillRect(0,0,w,h);
      for (const b of bursts) {
        if (b.started || t<b.time) continue;
        b.started=true;
        for(let i=0;i<b.count;i++){
          const a=i/b.count*Math.PI*2 + Math.random()*.04;
          const speed=b.spread*(.65+Math.random()*.55)*Math.min(1,w/650);
          particles.push({x:w*b.x,y:h*b.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
            age:0,life:1.3+Math.random()*1.05,white:Math.random()<.25});
        }
      }
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];p.age+=dt;
        if(p.age>=p.life){particles.splice(i,1);continue;}
        const ox=p.x,oy=p.y,drag=Math.exp(-1.05*dt);
        p.vx*=drag;p.vy=p.vy*drag+18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
        const alpha=Math.pow(1-p.age/p.life,1.25);
        introCtx.strokeStyle=p.white?'rgba(255,243,207,'+alpha+')':'rgba(227,178,85,'+alpha+')';
        introCtx.lineWidth=1.5;
        introCtx.beginPath();introCtx.moveTo(ox-p.vx*.025,oy-p.vy*.025);introCtx.lineTo(p.x,p.y);introCtx.stroke();
      }
      introFrame=requestAnimationFrame(animate);
    }
    introFrame=requestAnimationFrame(animate);
  }
  function closeIntro() {
    clearTimeout(introTimer);
    cancelAnimationFrame(introFrame);
    intro.hidden = true;
  }
  function playIntro() {
    closeIntro();
    if (reduced.matches) return;
    intro.hidden = false;
    intro.style.animation = 'none';
    void intro.offsetWidth;
    intro.style.animation = '';
    startFireworks();
    introTimer = setTimeout(closeIntro, 4000);
  }
  document.getElementById('skip').addEventListener('click', closeIntro);
  document.getElementById('replay').addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: 'instant'});
    playIntro();
  });
  if (window.scrollY < 10 && !location.hash) playIntro();

  const status = document.getElementById('status');
  document.getElementById('share').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) {
        await navigator.share({title: 'Happy New Year 2027 — Prantik', text: 'A New Year greeting from Prantik', url});
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = 'Greeting link copied.';
    } catch {
      const field = document.createElement('textarea');
      field.value = url;
      field.setAttribute('aria-label', 'Greeting link');
      field.style.cssText = 'position:fixed;bottom:0;left:0;opacity:0';
      document.body.appendChild(field);
      field.select();
      const copied = document.execCommand('copy');
      field.remove();
      status.textContent = copied ? 'Greeting link copied.' : 'Copy this link: ' + url;
    }
  });

  const canvases = [document.getElementById('sky'), document.getElementById('final-sky')];
  const scenes = canvases.map(canvas => {
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0;
    const dust = [], sparks = [];
    const random = (a,b) => a + Math.random() * (b-a);
    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width; height = rect.height;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      dust.length = 0;
      for (let i=0;i<Math.min(170, width*height/550);i++) {
        dust.push({x:random(0,width),y:random(0,height),r:random(.35,1.35),p:random(0,6.28),v:random(2,9)});
      }
      sparks.length = 0;
      draw(0,0);
    }
    function burst() {
      const x = width * (Math.random()<.5 ? random(.08,.23) : random(.77,.92));
      const y = height * random(.20,.44);
      const count = Math.floor(random(28,49));
      const speed = random(65,110);
      for(let i=0;i<count;i++){
        const angle = i/count*Math.PI*2 + random(-.04,.04);
        const s = speed*random(.65,1.15);
        sparks.push({x,y,vx:Math.cos(angle)*s,vy:Math.sin(angle)*s,life:0,max:random(1.5,2.7),white:Math.random()<.23});
      }
    }
    function draw(dt,t) {
      ctx.clearRect(0,0,width,height);
      for(const d of dust){
        if (!reduced.matches) { d.y -= d.v*dt; if(d.y<0) d.y=height; }
        const alpha = .15 + .23*(.5+.5*Math.sin(d.p+t*.65));
        ctx.fillStyle = 'rgba(230,193,120,'+alpha+')';
        ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,Math.PI*2);ctx.fill();
      }
      for(let i=sparks.length-1;i>=0;i--){
        const s=sparks[i]; s.life+=dt;
        if(s.life>s.max){sparks.splice(i,1);continue;}
        const oldX=s.x, oldY=s.y;
        const drag=Math.exp(-1.25*dt);
        s.vx*=drag;s.vy=s.vy*drag+12*dt;
        s.x+=s.vx*dt;s.y+=s.vy*dt;
        const alpha=Math.pow(1-s.life/s.max,1.4);
        ctx.strokeStyle=s.white?'rgba(255,242,205,'+alpha+')':'rgba(220,170,79,'+alpha+')';
        ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(oldX,oldY);
        ctx.lineTo(s.x-s.vx*.035,s.y-s.vy*.035);ctx.stroke();
      }
    }
    let next = 1.2;
    return {
      resize,
      tick(dt,t){
        if(reduced.matches) return;
        next-=dt;
        if(next<=0){burst();next=3.8+Math.random()*3.8;}
        draw(dt,t);
      }
    };
  });
  const resize = () => scenes.forEach(scene => scene.resize());
  window.addEventListener('resize', resize);
  resize();
  let last=0, frame=0, elapsed=0;
  function animate(now){
    frame=0;
    if(document.hidden || reduced.matches){last=0;return;}
    const dt=last ? Math.min((now-last)/1000,.05) : 0;
    last=now;elapsed+=dt;
    scenes.forEach(scene=>scene.tick(dt,elapsed));
    frame=requestAnimationFrame(animate);
  }
  function resume(){
    if(!frame && !document.hidden && !reduced.matches) frame=requestAnimationFrame(animate);
  }
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener('change',()=>{resize();resume();});
  resume();
})();

