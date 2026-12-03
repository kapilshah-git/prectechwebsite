(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const dpr=Math.min(devicePixelRatio||1,2);

/* nav */
$$('.has-dd').forEach(li=>{const b=li.querySelector('button');let t;const o=v=>{li.classList.toggle('open',v);b.setAttribute('aria-expanded',v)};
  li.addEventListener('mouseenter',()=>{clearTimeout(t);$$('.has-dd.open').forEach(x=>x!==li&&x.classList.remove('open'));o(true)});
  li.addEventListener('mouseleave',()=>{t=setTimeout(()=>o(false),150)});b.addEventListener('click',()=>o(!li.classList.contains('open')))});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$$('.has-dd.open').forEach(x=>x.classList.remove('open'));const d=$('#drawer');if(d)d.hidden=true}});
const bur=$('#burger'),dr=$('#drawer');if(bur&&dr){bur.onclick=()=>dr.hidden=false;$('#closeD').onclick=()=>dr.hidden=true;$$('#drawer a').forEach(a=>a.addEventListener('click',()=>dr.hidden=true))}

/* globe: services orbit the globe as satellites; a scan sweeps it Innovate → Transform → Succeed */
function globe(gc,opt){
  const g=gc.getContext('2d');let S,rotY=opt.rotY??-1.15,rotX=-.38,drag=null,hover=-1,mx=-1,my=-1;
  const pts=[];const N=opt.n||1500;for(let i=0;i<N;i++){const y=1-(i/(N-1))*2,r=Math.sqrt(1-y*y),th=i*2.399963;pts.push([Math.cos(th)*r,y,Math.sin(th)*r,Math.random()])}
  let sats=[];try{sats=JSON.parse(gc.dataset.sats||'[]')}catch(e){}
  if(!sats.length)sats=[...Array(8)].map(()=>({n:''}));
  const rings=[{tx:.42,tz:.18,r:1.2,sp:.18},{tx:-.30,tz:-.55,r:1.33,sp:-.13},{tx:1.25,tz:.1,r:1.46,sp:.1}];
  sats.forEach((s,i)=>{s.ring=i%3;const same=sats.filter((_,j)=>j%3===i%3).indexOf(s);const cnt=sats.filter((_,j)=>j%3===i%3).length;s.a0=same/cnt*Math.PI*2+i*.3});
  const rotV=(p,ry,rx)=>{let [x,y,z]=p;const cy=Math.cos(ry),sy=Math.sin(ry);[x,z]=[x*cy+z*sy,-x*sy+z*cy];const cx=Math.cos(rx),sx=Math.sin(rx);[y,z]=[y*cx-z*sx,y*sx+z*cx];return [x,y,z]};
  const ringPt=(rg,a)=>{let p=[Math.cos(a)*rg.r,0,Math.sin(a)*rg.r];let [x,y,z]=p;
    const ct=Math.cos(rg.tx),st=Math.sin(rg.tx);[y,z]=[y*ct-z*st,y*st+z*ct];const cz=Math.cos(rg.tz),sz=Math.sin(rg.tz);[x,y]=[x*cz-y*sz,x*sz+y*cz];return rotV([x,y,z],0,rotX)};
  const size=()=>{const r=gc.getBoundingClientRect();S=r.width;gc.width=S*dpr;gc.height=S*dpr;g.setTransform(dpr,0,0,dpr,0,0)};
  if(opt.interactive){
    gc.addEventListener('pointerdown',e=>{if(hover>=0)return;drag={x:e.clientX,ry:rotY};gc.setPointerCapture(e.pointerId)});
    gc.addEventListener('pointermove',e=>{const r=gc.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;if(drag)rotY=drag.ry+(e.clientX-drag.x)*.008});
    gc.addEventListener('pointerup',()=>drag=null);gc.addEventListener('pointercancel',()=>drag=null);gc.addEventListener('pointerleave',()=>{mx=my=-1;hover=-1});
    gc.addEventListener('click',()=>{if(hover>=0&&sats[hover].f)location.href=sats[hover].f});
  }
  const cap=opt.caption?[...opt.caption.querySelectorAll('span')]:[];
  let visible=true;new IntersectionObserver(es=>es.forEach(e=>{const was=visible;visible=e.isIntersecting;if(visible&&!was&&!reduce)requestAnimationFrame(draw)})).observe(gc);
  const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
  function pill(x,y,txt,on){g.font=`500 ${Math.max(10,S*.019)}px "IBM Plex Mono", monospace`;const w=g.measureText(txt).width+18,h=Math.max(22,S*.04);
    const left=x>S/2;const px=left?x-w-12:x+12;let py=y-h/2;for(let k=0;k<4;k++){const hit=placed.find(r=>px<r[0]+r[2]&&px+w>r[0]&&py<r[1]+r[3]+4&&py+h+4>r[1]);if(!hit)break;py=py<hit[1]?hit[1]-h-6:hit[1]+hit[3]+6}placed.push([px,py,w,h]);y=py+h/2;g.fillStyle=on?'#2440FF':'rgba(14,16,24,.82)';g.strokeStyle=on?'#6E80FF':'rgba(110,128,255,.28)';g.lineWidth=1;
    g.beginPath();g.roundRect(px,py,w,h,h/2);g.fill();g.stroke();g.fillStyle=on?'#fff':'#C9CEEA';g.textBaseline='middle';g.fillText(txt,px+9,y+.5);return [px,py,w,h]}
  let placed=[];
  function draw(now){
    const t=now/1000;if(!drag&&!reduce&&hover<0)rotY+=opt.speed||.0018;
    const c=S/2,R=S*(opt.labels?.3:.36);g.clearRect(0,0,S,S);
    // phase of the scan: 0..1 Innovate, Transform, Succeed
    const cyc=reduce?.75:(t/9)%1, scanY=1.15-cyc*2.6; // y from top (+1) to bottom (-1)
    cap.forEach((s,i)=>s.classList.toggle('on',Math.floor(cyc*3)===i||reduce&&i===2));
    // halo
    const hg=g.createRadialGradient(c,c,R*.9,c,c,R*1.7);hg.addColorStop(0,'rgba(36,64,255,.20)');hg.addColorStop(1,'rgba(36,64,255,0)');g.fillStyle=hg;g.beginPath();g.arc(c,c,R*1.7,0,7);g.fill();
    // orbits: compute ring paths + satellites
    const sp=sats.map(s=>{const rg=rings[s.ring];const a=s.a0+(reduce?0:t*rg.sp);return {s,q:ringPt(rg,a)}});
    const ringPath=(rg,front)=>{g.beginPath();let f=true;for(let i=0;i<=120;i++){const q=ringPt(rg,i/120*Math.PI*2);const vis=front?q[2]>=0:q[2]<0;if(!vis){f=true;continue}const x=c+q[0]*R,y=c-q[1]*R;f?g.moveTo(x,y):g.lineTo(x,y);f=false}g.stroke()};
    g.lineWidth=1;g.strokeStyle='rgba(110,128,255,.16)';rings.forEach(rg=>ringPath(rg,false));
    sp.filter(o=>o.q[2]<0).forEach(o=>{g.fillStyle='rgba(110,128,255,.35)';g.beginPath();g.arc(c+o.q[0]*R,c-o.q[1]*R,2.5,0,7);g.fill()});
    // sphere
    const bg=g.createRadialGradient(c-R*.35,c-R*.4,R*.1,c,c,R);bg.addColorStop(0,'#151B3D');bg.addColorStop(1,'#07080D');g.fillStyle=bg;g.beginPath();g.arc(c,c,R,0,7);g.fill();
    g.strokeStyle='rgba(110,128,255,.4)';g.beginPath();g.arc(c,c,R,0,7);g.stroke();
    // dots, transformed by the scan
    for(const p of pts){const q=rotV(p,rotY,rotX);if(q[2]<0)continue;const k=ease((q[1]-scanY)*3); // 1 = already scanned
      const band=Math.max(0,1-Math.abs(q[1]-scanY)*9);const a=.18+q[2]*.6;
      const r=Math.round(170+(36-170)*k*.0+ (k>0? -90*k:0)),gg=Math.round(180-100*k),b=Math.round(215+40*k);
      g.fillStyle=band>0?`rgba(255,255,255,${Math.min(1,a+band)})`:`rgba(${r},${gg},${b},${a*(1+k*.5)})`;
      const sz=1.3+k*.6+band*1.4+(p[3]>.97?1:0);g.fillRect(c+q[0]*R-sz/2,c-q[1]*R-sz/2,sz,sz)}
    // scan line on the visible disc
    if(scanY<1&&scanY>-1){const yy=c-scanY*R*Math.cos(rotX),hw=Math.sqrt(Math.max(0,1-scanY*scanY))*R;const lg=g.createLinearGradient(c-hw,0,c+hw,0);lg.addColorStop(0,'rgba(110,128,255,0)');lg.addColorStop(.5,'rgba(160,172,255,.9)');lg.addColorStop(1,'rgba(110,128,255,0)');g.strokeStyle=lg;g.lineWidth=1.5;g.beginPath();g.moveTo(c-hw,yy);g.lineTo(c+hw,yy);g.stroke()}
    // front rings + satellites
    g.lineWidth=1;g.strokeStyle='rgba(110,128,255,.38)';rings.forEach(rg=>ringPath(rg,true));
    let newHover=-1;const boxes=[];placed=[];
    sp.forEach((o,i)=>{if(o.q[2]<0)return;const x=c+o.q[0]*R,y=c-o.q[1]*R;const on=hover===i;
      g.fillStyle=on?'#FF6B2C':'#fff';g.shadowColor='#6E80FF';g.shadowBlur=on?18:10;g.beginPath();g.arc(x,y,on?5:3.5,0,7);g.fill();g.shadowBlur=0;
      if(opt.labels&&o.s.n){const bx=pill(x,y,o.s.n,on);boxes.push([i,x,y,bx])}});
    if(opt.interactive){boxes.forEach(([i,x,y,[px,py,w,h]])=>{if((mx>=px&&mx<=px+w&&my>=py&&my<=py+h)||Math.hypot(mx-x,my-y)<14)newHover=i});hover=newHover;gc.style.cursor=hover>=0?'pointer':(drag?'grabbing':'grab')}
    if(!reduce&&visible)requestAnimationFrame(draw);
  }
  size();addEventListener('resize',()=>{size();if(reduce)draw(0)});requestAnimationFrame(draw);
}
const hg=$('#globe');if(hg)globe(hg,{interactive:true,labels:true,caption:$('#gcap')});
$$('canvas.mini-globe').forEach(c=>globe(c,{n:1000,speed:.0014,rotY:-1.3}));


/* ---------- hero: build journey morph ---------- */
const rotV=(p,ry,rx)=>{let [x,y,z]=p;const cy=Math.cos(ry),sy=Math.sin(ry);[x,z]=[x*cy+z*sy,-x*sy+z*cy];const cx=Math.cos(rx),sx=Math.sin(rx);[y,z]=[y*cx-z*sx,y*sx+z*cx];return [x,y,z]};
const fib=n=>{const a=[];for(let i=0;i<n;i++){const y=1-(i/(n-1))*2,r=Math.sqrt(1-y*y),th=i*2.399963;a.push([Math.cos(th)*r,y,Math.sin(th)*r])}return a};
function setup(c){const o={c,g:c.getContext('2d'),S:0,mx:-1,my:-1,down:false};const sz=()=>{const r=c.getBoundingClientRect();o.S=r.width;c.width=o.S*dpr;c.height=o.S*dpr;o.g.setTransform(dpr,0,0,dpr,0,0)};o.size=sz;
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();o.mx=e.clientX-r.left;o.my=e.clientY-r.top});c.addEventListener('pointerleave',()=>{o.mx=o.my=-1;o.down=false});return o}
const STEPS=[
 {k:'idea',n:'Your Idea',d:'Put forward your requirement. Within 24 hours our team is in touch.'},
 {k:'wire',n:'Discovery & Prototyping',d:'Design thinking and sprints turn the idea into wireframes and an interactive prototype.'},
 {k:'code',n:'MVP Development',d:'Our engineers build the Minimum Viable Product on a modern tech stack.'},
 {k:'test',n:'Testing & QA',d:'Functional, performance and security testing before anything ships.'},
 {k:'cloud',n:'Cloud Deployment',d:'Secure, scalable release on AWS or Azure.'},
 {k:'launch',n:'Product Launch',d:'Your product reaches real users on web and mobile.'},
 {k:'scale',n:'Product Scaling',d:'New features as you gain traction, so the product keeps growing.'},
 {k:'globe',n:'Future-Ready Solutions',d:'Innovate. Transform. Succeed.'}];
function journey(cv){const o=setup(cv),g=o.g;const N=1300;const sph=fib(N);let ry=0,stage=0,stageT=null,shapes={};const off=document.createElement('canvas'),ox=off.getContext('2d',{willReadFrequently:true});
  const P=sph.map(p=>({x:0,y:0,s:p,r:Math.random(),j:Math.random()*6.28}));
  function draw2(ctx,kind,m){ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineCap='round';ctx.lineJoin='round';
    if(kind==='idea'){ctx.lineWidth=m*.13;ctx.beginPath();ctx.arc(0,-m*.22,m*.52,Math.PI*.78,Math.PI*2.22);ctx.lineTo(m*.2,m*.42);ctx.lineTo(-m*.2,m*.42);ctx.closePath();ctx.stroke();
      ctx.fillRect(-m*.24,m*.55,m*.48,m*.11);ctx.fillRect(-m*.17,m*.74,m*.34,m*.11);
      for(let i=0;i<7;i++){const an=Math.PI*(1.0+i/6);const r1=m*.72,r2=m*.95;ctx.lineWidth=m*.08;ctx.beginPath();ctx.moveTo(Math.cos(an)*r1,-m*.22+Math.sin(an)*r1);ctx.lineTo(Math.cos(an)*r2,-m*.22+Math.sin(an)*r2);ctx.stroke()}}
    if(kind==='wire'){ctx.lineWidth=m*.06;ctx.beginPath();ctx.roundRect(-m,-m*.78,m*2,m*1.56,m*.08);ctx.stroke();ctx.beginPath();ctx.moveTo(-m,-m*.5);ctx.lineTo(m,-m*.5);ctx.stroke();
      [-.88,-.78,-.68].forEach(x=>{ctx.beginPath();ctx.arc(m*x,-m*.64,m*.035,0,7);ctx.fill()});
      ctx.strokeRect(-m*.86,-m*.36,m*.42,m*1.0);[[-.32,-.36,.54,.44],[.3,-.36,.56,.44],[-.32,.16,1.18,.48]].forEach(([x,y,w,h])=>ctx.strokeRect(m*x,m*y,m*w,m*h));
      ctx.lineWidth=m*.04;[-.2,-.08].forEach(y=>{ctx.beginPath();ctx.moveTo(-m*.78,m*y);ctx.lineTo(-m*.52,m*y);ctx.stroke()})}
    if(kind==='code'){ctx.font=`700 ${m*1.25}px "IBM Plex Mono", monospace`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('</>',0,-m*.18);
      ctx.lineWidth=m*.07;[[-.9,.62,.5],[-.3,.62,.9],[-.9,.86,.9],[.1,.86,.8]].forEach(([x,y,w])=>{ctx.beginPath();ctx.moveTo(m*x,m*y);ctx.lineTo(m*(x+w),m*y);ctx.stroke()})}
    if(kind==='test'){ctx.lineWidth=m*.12;ctx.beginPath();ctx.moveTo(0,-m);ctx.lineTo(m*.78,-m*.66);ctx.lineTo(m*.78,0);ctx.quadraticCurveTo(m*.7,m*.66,0,m);ctx.quadraticCurveTo(-m*.7,m*.66,-m*.78,0);ctx.lineTo(-m*.78,-m*.66);ctx.closePath();ctx.stroke();
      ctx.lineWidth=m*.17;ctx.beginPath();ctx.moveTo(-m*.36,0);ctx.lineTo(-m*.06,m*.3);ctx.lineTo(m*.4,-m*.26);ctx.stroke()}
    if(kind==='cloud'){ctx.beginPath();ctx.arc(-m*.5,m*.1,m*.42,0,7);ctx.arc(m*.02,-m*.24,m*.6,0,7);ctx.arc(m*.58,m*.14,m*.4,0,7);ctx.fill();ctx.fillRect(-m*.5,m*.1,m*1.08,m*.44);
      ctx.globalCompositeOperation='destination-out';ctx.lineWidth=m*.13;ctx.beginPath();ctx.moveTo(0,m*.42);ctx.lineTo(0,-m*.3);ctx.stroke();ctx.beginPath();ctx.moveTo(-m*.26,-m*.04);ctx.lineTo(0,-m*.32);ctx.lineTo(m*.26,-m*.04);ctx.stroke()}
    if(kind==='launch'){ctx.lineWidth=m*.1;ctx.beginPath();ctx.roundRect(-m*.52,-m,m*1.04,m*2,m*.18);ctx.stroke();ctx.fillRect(-m*.16,m*.78,m*.32,m*.07);
      for(let r=0;r<3;r++)for(let c=0;c<3;c++){ctx.beginPath();ctx.roundRect(-m*.38+c*m*.27,-m*.7+r*m*.3,m*.2,m*.2,m*.05);ctx.fill()}
      ctx.fillRect(-m*.38,m*.3,m*.74,m*.08);ctx.fillRect(-m*.38,m*.48,m*.5,m*.08)}
    if(kind==='scale'){[.3,.48,.62,.82,1].forEach((v,i)=>ctx.fillRect(-m+i*m*.42,m-v*m*1.5,m*.28,v*m*1.5));
      ctx.lineWidth=m*.1;ctx.beginPath();ctx.moveTo(-m*.95,-m*.05);ctx.lineTo(-m*.3,-m*.35);ctx.lineTo(m*.15,-m*.2);ctx.lineTo(m*.85,-m*.85);ctx.stroke();ctx.beginPath();ctx.moveTo(m*.5,-m*.9);ctx.lineTo(m*.9,-m*.9);ctx.lineTo(m*.9,-m*.5);ctx.stroke()}
    ctx.globalCompositeOperation='source-over'}
  function sample(kind){const W=320;off.width=off.height=W;ox.clearRect(0,0,W,W);ox.save();ox.translate(W/2,W/2);draw2(ox,kind,W*.37);ox.restore();const d=ox.getImageData(0,0,W,W).data,pts=[];
    for(let y=0;y<W;y+=4)for(let x=0;x<W;x+=4)if(d[(y*W+x)*4+3]>128)pts.push([(x-W/2)/(W/2),(y-W/2)/(W/2)]);for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]]}return pts}
  const build=()=>STEPS.forEach(s=>{if(s.k!=='globe')shapes[s.k]=sample(s.k)});build();
  if(document.fonts)document.fonts.ready.then(build);
  let jump=null;o.c.addEventListener('click',()=>{jump=(stage+1)%STEPS.length});
  function setStep(i){stage=i;const st=$('#mstep');if(st)st.textContent=`Stage ${String(i+1).padStart(2,'0')} of ${String(STEPS.length).padStart(2,'0')}`;const n=$('#mname'),d=$('#mdesc');if(n)n.textContent=STEPS[i].n;if(d)d.textContent=STEPS[i].d;
    $$('#msteps button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.classList.toggle('done',j<i)})}
  return {o,setStep,get stage(){return stage},jumpTo(i){jump=i},draw(t){const S=o.S,c=S/2,R=S*.34;g.clearRect(0,0,S,S);if(!reduce)ry+=.004;
    if(jump!==null){setStep(jump);jump=null;stageT=t}
    if(stageT===null){stageT=t;setStep(stage)}
    const hold=STEPS[stage].k==='globe'?3.2:3.4;if(!reduce&&t-stageT>hold){setStep((stage+1)%STEPS.length);stageT=t}
    const k=STEPS[stage].k,isG=k==='globe',sh=shapes[k];
    const hg=g.createRadialGradient(c,c,R*.3,c,c,R*1.6);hg.addColorStop(0,'rgba(36,64,255,.18)');hg.addColorStop(1,'rgba(36,64,255,0)');g.fillStyle=hg;g.beginPath();g.arc(c,c,R*1.6,0,7);g.fill();
    if(isG){g.strokeStyle='rgba(110,128,255,.3)';g.lineWidth=1;g.beginPath();g.arc(c,c,R,0,7);g.stroke()}
    const prog=Math.min(1,(t-stageT)/1.2);
    P.forEach((p,i)=>{let tx,ty,z=1,inShape=true;
      if(isG){const q=rotV(p.s,ry,-.35);tx=c+q[0]*R;ty=c-q[1]*R;z=q[2]}
      else{inShape=i<sh.length;const q=sh[i%sh.length];const wob=reduce?0:Math.sin(t*2+p.j)*S*.002;tx=c+q[0]*R*1.05+wob;ty=c+q[1]*R*1.05+(reduce?0:Math.cos(t*2+p.j)*S*.002)}
      const sp=reduce?1:.05+p.r*.06;if(!p.x){p.x=tx;p.y=ty}p.x+=(tx-p.x)*sp;p.y+=(ty-p.y)*sp;
      let a,col,sz;
      if(isG){a=z>0?.25+z*.7:.06;col=z>0?(p.r>.96?'#FF6B2C':'#C9CEEA'):'#6E80FF';sz=1.3+Math.max(0,z)}
      else{a=inShape?.92:.07;col=p.r>.95?'#FF6B2C':(p.r>.45?'#FFFFFF':'#8E9BFF');sz=inShape?1.9:1.2}
      g.globalAlpha=a;g.fillStyle=col;g.fillRect(p.x-sz/2,p.y-sz/2,sz,sz)});
    g.globalAlpha=1;
    // stage ring progress around the canvas
    if(!reduce){const rr=R*1.32;g.strokeStyle='rgba(110,128,255,.12)';g.lineWidth=2;g.beginPath();g.arc(c,c,rr,0,7);g.stroke();
      const total=(stage+Math.min(1,(t-stageT)/hold))/STEPS.length;g.strokeStyle='#6E80FF';g.beginPath();g.arc(c,c,rr,-Math.PI/2,-Math.PI/2+total*Math.PI*2);g.stroke();
      STEPS.forEach((s,i)=>{const an=-Math.PI/2+i/STEPS.length*Math.PI*2;g.fillStyle=i<=stage?'#6E80FF':'#2A2E44';g.beginPath();g.arc(c+Math.cos(an)*rr,c+Math.sin(an)*rr,i===stage?5:3.5,0,7);g.fill()})}
    o.c.style.cursor='pointer'}}}


const jc=$('#journey');
if(jc){const J=journey(jc);J.o.size();addEventListener('resize',()=>J.o.size());
  $$('#msteps button').forEach(b=>b.onclick=()=>J.jumpTo(+b.dataset.s));J.setStep(0);
  let vis=true;new IntersectionObserver(es=>es.forEach(e=>{const was=vis;vis=e.isIntersecting;if(vis&&!was&&!reduce)requestAnimationFrame(loop)})).observe(jc);
  function loop(now){J.draw(now/1000);if(!reduce&&vis)requestAnimationFrame(loop)}requestAnimationFrame(loop)}

/* services index accordion */
$$('.index li').forEach(li=>{const b=li.querySelector('button');b.addEventListener('click',()=>{const open=!li.classList.contains('open');li.parentElement.querySelectorAll('li').forEach(x=>{x.classList.remove('open');x.querySelector('button').setAttribute('aria-expanded',false)});if(open){li.classList.add('open');b.setAttribute('aria-expanded',true)}})});

/* scroll: nav + why counter */
const ws=$$('.wstep'),wnum=$('#wnum'),nav=$('#nav');
function onScroll(){if(nav)nav.classList.toggle('solid',scrollY>20);
  if(ws.length){let a=0;ws.forEach((w,i)=>{if(w.getBoundingClientRect().top<innerHeight*.55)a=i});ws.forEach((w,i)=>w.classList.toggle('on',i===a));if(wnum)wnum.textContent=String(a+1).padStart(2,'0')}}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* case hover previews */
const pv=$('#preview');
if(pv&&fine){let px=0,py=0,tx=0,ty=0;const pvs=$$('#preview .pv');
  $$('.clist a').forEach(a=>{a.addEventListener('mouseenter',()=>{pvs.forEach(p=>p.classList.toggle('on',p.dataset.i===a.dataset.p));pv.classList.add('on')});a.addEventListener('mouseleave',()=>pv.classList.remove('on'))});
  addEventListener('pointermove',e=>{tx=e.clientX+30;ty=e.clientY-130},{passive:true});
  (function loop(){px+=(tx-px)*.14;py+=(ty-py)*.14;pv.style.transform=`translate(${px}px,${py}px) rotate(${(tx-px)*.03}deg)`;requestAnimationFrame(loop)})();}

/* testimonials */
$$('.voices').forEach(v=>{const qs=[...v.querySelectorAll('.q')],qb=[...v.querySelectorAll('.vctrl button')],cnt=v.querySelector('.qcount');if(!qs.length)return;let qi=0,qt;
  const setQ=i=>{qi=i;qs.forEach((q,j)=>q.classList.toggle('on',j===i));qb.forEach((b,j)=>b.classList.toggle('on',j===i));if(cnt)cnt.textContent=`0${i+1} / 0${qs.length}`};
  qb.forEach((b,i)=>b.onclick=()=>{clearInterval(qt);setQ(i)});if(!reduce)qt=setInterval(()=>setQ((qi+1)%qs.length),10000)});

/* forms (design preview: validate, never send) */
$$('form.gt').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const n=f.querySelector('.note');
  const bad=[...f.querySelectorAll('[data-req]')].find(el=>el.type==='radio'?!f.querySelector(`[name="${el.name}"]:checked`):!String(el.value).trim());
  if(bad){const lab=f.querySelector(`label[for="${bad.id}"]`)||bad.closest('.fld')?.querySelector('label,legend');n.textContent=`Please fill in ${lab?lab.textContent.replace('*','').trim():'all required fields'}.`;bad.focus();return}
  const em=f.querySelector('input[type=email]');if(em&&!/^\S+@\S+\.\S+$/.test(em.value.trim())){n.textContent='Please enter a valid email address, like name@company.com.';em.focus();return}
  n.textContent='This is a design preview. On the live site, this form will send your details to the Prectech team.'}));

/* "Other" project interest reveals a text field */
const pi=$('#c-interest'),po=$('#c-other-wrap');if(pi&&po){const u=()=>po.hidden=pi.value!=='Other';pi.addEventListener('change',u);u()}

/* file inputs show chosen name */
$$('.drop input[type=file]').forEach(i=>i.addEventListener('change',()=>{const s=i.closest('.drop').querySelector('span');if(i.files[0])s.textContent=i.files[0].name}));
})();
