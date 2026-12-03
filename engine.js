/* Prectech Intelligence Engine — hero demo: four AI capabilities processing real-looking inputs. */
(function(){
const root=document.getElementById('engine');if(!root)return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
const IN=$('#egIn'),OUT=$('#egOut'),ST=$('#egStatus'),META=$('#egMeta'),tabs=$$('.eg-tabs button');
const DUR=8200;let timers=[],raf=null,cur=0,vis=true,started=0,paused=false;
const at=(ms,fn)=>timers.push(setTimeout(fn,reduce?0:ms));
const clear=()=>{timers.forEach(clearTimeout);timers=[];if(raf)cancelAnimationFrame(raf);raf=null};
const status=(t,live=true)=>{ST.innerHTML=(live?'<i class="eg-spin"></i>':'<i class="eg-ok"></i>')+t};
function type(el,txt,ms=26,done){if(reduce){el.textContent=txt;done&&done();return}let i=0;el.textContent='';el.classList.add('typing');
  const step=()=>{el.textContent=txt.slice(0,++i);if(i<txt.length)timers.push(setTimeout(step,ms));else{el.classList.remove('typing');done&&done()}};step()}
const kv=(k,id)=>`<div class="kv" data-k="${id}"><span>${k}</span><b></b></div>`;
function fill(id,val,ms){const r=OUT.querySelector(`[data-k="${id}"]`);r.classList.add('show');type(r.querySelector('b'),val,ms||22)}
const chip=(t)=>`<div class="eg-chip"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>${t}</div>`;
const showChip=()=>OUT.querySelector('.eg-chip').classList.add('show');

const SCENES=[
/* 1 — Document & Data Intelligence */
{meta:'MangoAI · Document AI',run(){
  IN.innerHTML=`<div class="doc"><div class="doc-h"><b>TAX INVOICE</b><span>INV-2026-0418</span></div>
  <div class="doc-f" data-f="v"><i>Vendor</i><b>Shree Steel Traders</b></div>
  <div class="doc-f" data-f="g"><i>GSTIN</i><b>24AABCS1429B1Z5</b></div>
  <div class="doc-f" data-f="d"><i>Date</i><b>18 Nov 2026</b></div>
  <div class="doc-t">${[62,48,70,40].map((w,i)=>`<div><span style="width:${w}%"></span><em>${['18,400','9,850','14,200','5,800'][i]}</em></div>`).join('')}</div>
  <div class="doc-f tot" data-f="t"><i>Total</i><b>₹48,250.00</b></div><div class="scan"></div></div>`;
  OUT.innerHTML=kv('Vendor','v')+kv('GSTIN','g')+kv('Invoice date','d')+kv('Line items','l')+kv('Total amount','t')+
   `<div class="conf"><span>Confidence</span><div><i></i></div><b>98.6%</b></div>`+chip('Posted to SAP · 1.4 s');
  status('Reading document…');
  at(300,()=>IN.querySelector('.scan').classList.add('go'));
  [['v',900,'Shree Steel Traders'],['g',1500,'24AABCS1429B1Z5'],['d',2000,'18 Nov 2026'],['l',2600,'4 · matched to PO'],['t',3300,'₹48,250.00']].forEach(([f,ms,val])=>{
    at(ms,()=>{const el=IN.querySelector(`[data-f="${f}"]`);if(el)el.classList.add('hit');if(f==='l')IN.querySelector('.doc-t').classList.add('hit');fill(f,val)})});
  at(1000,()=>status('Extracting fields…'));
  at(4100,()=>{status('Validating against PO-7731…');OUT.querySelector('.conf').classList.add('show')});
  at(5300,()=>{showChip();status('Structured and posted to ERP',false)});
}},
/* 2 — Voice AI */
{meta:'Voice AI · Calling agent',run(){
  IN.innerHTML=`<div class="call"><div class="call-h"><span class="ava">R</span><div><b>Incoming call</b><span>+91 98••• ••210 · Hindi</span></div><span class="tm">00:00</span></div>
  <div class="wave">${'<i></i>'.repeat(34)}</div><div class="tr"></div></div>`;
  OUT.innerHTML=kv('Intent','i')+kv('Item','it')+kv('Quantity','q')+kv('Delivery','dl')+kv('Sentiment','s')+chip('Order SO-10482 created in ERP');
  const bars=[...IN.querySelectorAll('.wave i')],tm=IN.querySelector('.tm'),tr=IN.querySelector('.tr');let speaker=0,t0=performance.now();
  const say=(who,txt,ms)=>at(ms,()=>{speaker=who==='c'?1:2;const b=document.createElement('p');b.className=who;b.innerHTML=`<span>${who==='c'?'Customer':'AI agent'}</span><em></em>`;tr.appendChild(b);requestAnimationFrame(()=>b.classList.add('show'));type(b.querySelector('em'),txt,24,()=>{speaker=0})});
  const wave=now=>{const t=(now-t0)/1000;tm.textContent='00:'+String(Math.min(59,Math.floor(t*1.6))).padStart(2,'0');
    bars.forEach((b,i)=>{const amp=speaker?(0.35+0.65*Math.abs(Math.sin(t*9+i*.7)*Math.sin(t*3.3+i*.31))):0.06+0.04*Math.sin(t*2+i);b.style.transform=`scaleY(${amp.toFixed(3)})`;b.className=speaker===2?'ai':''});
    raf=requestAnimationFrame(wave)};
  if(!reduce)raf=requestAnimationFrame(wave);
  status('Listening…');
  say('c','Mujhe Monday tak 40 bags OPC cement chahiye.',300);
  at(1700,()=>{status('Understanding intent…');fill('i','New order');});
  at(2200,()=>fill('it','OPC 53 Cement'));
  at(2600,()=>fill('q','40 bags'));
  say('a','Done — 40 bags OPC 53, delivery Monday 7 Dec. Confirm karun?',3000);
  at(3900,()=>fill('dl','Mon, 7 Dec · Site B'));
  say('c','Haan, confirm.',5300);
  at(6000,()=>{fill('s','Positive');showChip();status('Order captured in ERP',false)});
}},
/* 3 — Video Intelligence */
{meta:'Video Intelligence · ANPR',run(){
  IN.innerHTML=`<div class="cam"><canvas></canvas><span class="rec"><i></i>CAM 03 · LIVE</span><span class="zone">Junction 14 · NH-48</span></div>`;
  OUT.innerHTML=`<div class="vstats"><div><span>Vehicles</span><b data-c="n">0</b></div><div><span>Trucks</span><b data-c="t">0</b></div><div><span>Avg speed</span><b data-c="s">—</b></div></div>`+
    kv('Last plate read','p')+kv('Classification','c')+kv('Alert','a')+chip('Traffic dashboard updated');
  const cv=IN.querySelector('canvas'),g=cv.getContext('2d');const dpr=Math.min(devicePixelRatio||1,2);let W,H;
  const size=()=>{const r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0)};size();
  const PL=['GJ 01 KX 4821','GJ 18 BT 0937','MH 04 FZ 6612','GJ 05 RA 2290','RJ 14 CB 7105'];let pi=0,n=0,trk=0,spd=[];
  const mk=(z)=>{const truck=Math.random()<.28;return{z:z??Math.random()*.15,lane:[-0.62,-0.2,0.2,0.62][Math.random()*4|0],v:.0022+Math.random()*.0018,truck,conf:(0.91+Math.random()*.08).toFixed(2),read:false,col:truck?'#9AA3C7':['#D7DBEA','#7E8AB8','#C9CEEA','#5D6890'][Math.random()*4|0]}};
  const cars=[mk(.1),mk(.35),mk(.6),mk(.82)];const el=s=>OUT.querySelector(`[data-c="${s}"]`);
  let off=0;
  const draw=()=>{g.clearRect(0,0,W,H);const hz=H*.2,cx=W/2;
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#0A0D18');sky.addColorStop(1,'#141A2E');g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle='#1B2238';g.beginPath();g.moveTo(cx-W*.06,hz);g.lineTo(cx+W*.06,hz);g.lineTo(W*1.05,H);g.lineTo(-W*.05,H);g.fill();
    off=(off+(reduce?0:.012))%1;g.strokeStyle='rgba(201,206,234,.35)';
    [-0.41,0,0.41].forEach(l=>{for(let k=0;k<9;k++){const z1=((k+off)/9),z2=z1+.05;const y1=hz+Math.pow(z1,1.7)*(H-hz),y2=hz+Math.pow(z2,1.7)*(H-hz);g.lineWidth=.6+z1*2.2;g.beginPath();g.moveTo(cx+l*z1*W*.62,y1);g.lineTo(cx+l*z2*W*.62,y2);g.stroke()}});
    g.strokeStyle='rgba(255,107,44,.5)';g.setLineDash([4,4]);g.lineWidth=1;g.beginPath();const ly=hz+Math.pow(.72,1.7)*(H-hz);g.moveTo(cx-.72*W*.6,ly);g.lineTo(cx+.72*W*.6,ly);g.stroke();g.setLineDash([]);
    cars.sort((a,b)=>a.z-b.z).forEach((c,i)=>{if(!reduce)c.z+=c.v*(0.6+c.z);
      if(c.z>1.08){Object.assign(c,mk(0));return}
      const y=hz+Math.pow(c.z,1.7)*(H-hz),x=cx+c.lane*c.z*W*.62,s=Math.max(.06,c.z),w=(c.truck?64:52)*s,h=(c.truck?70:42)*s;
      g.fillStyle=c.col;g.beginPath();g.roundRect(x-w/2,y-h,w,h,4*s);g.fill();g.fillStyle='rgba(10,13,24,.55)';g.fillRect(x-w*.36,y-h*.82,w*.72,h*.28);
      g.fillStyle='#FFD25C';g.fillRect(x-w*.42,y-h*.22,w*.14,h*.08);g.fillRect(x+w*.28,y-h*.22,w*.14,h*.08);
      if(c.z>.18){const p=6*s+3;g.strokeStyle=c.read?'#FF6B2C':'#6E80FF';g.lineWidth=1.4;g.strokeRect(x-w/2-p,y-h-p,w+p*2,h+p*2);
        g.font='500 10px "IBM Plex Mono",monospace';const lab=`${c.truck?'TRUCK':'CAR'} ${c.conf}`;const tw=g.measureText(lab).width+8;g.fillStyle=c.read?'#FF6B2C':'#6E80FF';g.fillRect(x-w/2-p,y-h-p-15,tw,14);g.fillStyle='#fff';g.fillText(lab,x-w/2-p+4,y-h-p-4)}
      if(!c.read&&c.z>.72){c.read=true;n++;if(c.truck)trk++;spd.push(36+Math.random()*18|0);const plate=PL[pi++%PL.length];
        el('n').textContent=n;el('t').textContent=trk;el('s').textContent=Math.round(spd.reduce((a,b)=>a+b)/spd.length)+' km/h';
        const r=OUT.querySelector('[data-k="p"]');r.classList.add('show');r.querySelector('b').textContent=plate;r.classList.remove('flash');void r.offsetWidth;r.classList.add('flash');
        const r2=OUT.querySelector('[data-k="c"]');r2.classList.add('show');r2.querySelector('b').textContent=`${c.truck?'Truck · heavy':'Car · light'} · ${c.conf}`}
    });
    if(!reduce)raf=requestAnimationFrame(draw)};
  raf=requestAnimationFrame(draw);
  status('Detecting vehicles…');
  at(3600,()=>status('Reading number plates…'));
  at(5200,()=>{fill('a','None · flow normal');});
  at(6000,()=>{showChip();status('Insights streamed to dashboard',false)});
}},
/* 4 — Enterprise AI */
{meta:'Enterprise AI · RAG',run(){
  IN.innerHTML=`<div class="ask"><div class="q"><span>Ask</span><em></em></div><div class="srcs">${['PO_Register_Q3.xlsx','GRN_Records_Q3.pdf','Vendor_Emails (214)','SLA_Policy_v4.docx'].map(s=>`<div><i></i>${s}<b>indexed</b></div>`).join('')}</div></div>`;
  OUT.innerHTML=`<div class="ans"><p></p><div class="rank">${[['Shree Steel Traders',92,'4.2 days'],['Om Logistics',61,'2.8 days'],['Patel Packaging',41,'1.9 days']].map(([n,w,d])=>`<div><span>${n}</span><i><em style="--w:${w}%"></em></i><b>${d}</b></div>`).join('')}</div></div>`+chip('3 sources cited · shared with Procurement');
  status('Understanding question…');
  type(IN.querySelector('.q em'),'Which vendors delayed deliveries last quarter?',28);
  [...IN.querySelectorAll('.srcs div')].forEach((d,i)=>{at(1700+i*380,()=>d.classList.add('show'));at(2300+i*380,()=>{d.classList.add('hit');d.querySelector('b').textContent='retrieved'})});
  at(1700,()=>status('Searching enterprise knowledge…'));
  at(3500,()=>{status('Generating answer…');type(OUT.querySelector('.ans p'),'3 vendors missed delivery SLAs in Q3. Shree Steel Traders had the most delays across 6 purchase orders.',16)});
  at(5300,()=>OUT.querySelector('.rank').classList.add('show'));
  at(6200,()=>{showChip();status('Answer delivered with citations',false)});
}}];

function go(i,user){clear();cur=i;started=performance.now();
  tabs.forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',j===i);const bar=b.querySelector('i');bar.style.transition='none';bar.style.width=j<i&&!user?'100%':'0%';
    if(j===i&&!reduce){void bar.offsetWidth;bar.style.transition=`width ${DUR}ms linear`;bar.style.width='100%'}});
  root.dataset.scene=i;META.textContent=SCENES[i].meta;
  IN.classList.remove('in');OUT.classList.remove('in');void IN.offsetWidth;IN.classList.add('in');OUT.classList.add('in');
  SCENES[i].run();
  if(!reduce)at(DUR,()=>{if(vis)go((cur+1)%SCENES.length)})}
tabs.forEach((b,i)=>b.addEventListener('click',()=>go(i,true)));
new IntersectionObserver(es=>es.forEach(e=>{const was=vis;vis=e.isIntersecting;if(vis&&!was)go(cur);if(!vis)clear()})).observe(root);
go(0);
})();
