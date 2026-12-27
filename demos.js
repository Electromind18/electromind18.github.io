/* Four live demos. Each has draw() and step(dt); only the visible one runs. */
const $=i=>document.getElementById(i);
const DEMOS=(()=>{
const D=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const unit=()=>parseFloat(getComputedStyle(document.documentElement).fontSize)/16||1;
const fit=cv=>{const u=unit(),w=cv.clientWidth/u,h=cv.clientHeight/u,d=Math.min(devicePixelRatio||1,2)*u,W=Math.round(w*d),H=Math.round(h*d);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h]};
const press=(b,v)=>b.setAttribute('aria-pressed',v);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* 1. Live display: vessels on closed routes, map of 1000 x 640 */
{const cv=$('c0');
const routes=[[[60,560],[250,420],[430,300],[620,180],[900,60],[940,130],[680,270],[500,400],[320,540],[120,610]],[[480,60],[700,40],[930,220],[780,330],[560,300],[420,200]],[[285,245],[480,325],[690,420],[500,360]],[[80,440],[220,360],[360,300],[420,460],[260,590],[90,590]]];
const paths=routes.map(p=>{const o=[],n=p.length;for(let i=0;i<n;i++){const[a,b,c,d]=[p[(i+n-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]];for(let k=0;k<40;k++){const t=k/40,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t);o.push([f(0),f(1)])}}
const L=[0];for(let i=0;i<o.length;i++){const q=o[(i+1)%o.length];L.push(L[i]+Math.hypot(q[0]-o[i][0],q[1]-o[i][1]))}return{o,L,len:L.at(-1)}});
const at=(r,s)=>{const{o,L,len}=paths[r];s=((s%len)+len)%len;let a=0,b=o.length;while(b-a>1){const m=a+b>>1;L[m]<=s?a=m:b=m}const p=o[a],q=o[(a+1)%o.length],t=(s-L[a])/(L[a+1]-L[a]||1);return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]};
const ships=[[0,60,'Cargo',12],[0,560,'Cargo',11],[0,900,'Tanker',9],[0,1350,'Cargo',13],[0,1720,'Tanker',10],[1,60,'Pilot',19],[1,520,'Cargo',12],[1,1040,'Tanker',10],[2,40,'Ferry',16],[2,500,'Ferry',15],[3,60,'Pilot',20],[3,460,'Ferry',14],[3,930,'Cargo',11]].map(([r,s,ty,v],i)=>({r,s,ty,v,id:'V-'+(101+i*7)}));
let sel=ships[1],pause=still,trail=true,fast=false,k=1,x0=0,y0=0;
const A='M-300-300H410V0C400 80 330 90 290 130S230 200 190 235 90 300 0 340L-300 460z',B='M1300 330H1000C930 330 890 370 830 400S720 450 690 500 620 580 600 640V940H1300z';
const draw=()=>{const[g,w,h]=fit(cv);if(!w)return;k=Math.max(w/1000,h/640);x0=(w-1000*k)/2;y0=(h-640*k)/2;g.save();g.translate(x0,y0);g.scale(k,k);g.lineJoin='round';
 for(const[c,u]of[['#ffffff12',80],['#ffffff1c',34]]){g.strokeStyle=c;g.lineWidth=u;for(const p of[A,B])g.stroke(new Path2D(p))}
 g.fillStyle='#dfe5ff';for(const p of[A,B])g.fill(new Path2D(p));g.fillStyle='#b9c6ff';g.fill(new Path2D('M-300-300H340V0C330 60 260 70 220 110S150 170 0 250L-300 380z'));g.fill(new Path2D('M1300 400H1000C930 400 850 460 790 510S690 600 680 640V940H1300z'));
 g.fillStyle='#fff';g.fill(new Path2D('M232 190 242 180 292 226 282 236zM700 430 712 440 748 470 738 482 690 440z'));
 let near=0;for(const s of ships){s.p=at(s.r,s.s);const q=at(s.r,s.s+4);s.a=Math.atan2(q[1]-s.p[1],q[0]-s.p[0])}
 g.strokeStyle='#ffd95a';g.lineWidth=2/k;for(let i=0;i<ships.length;i++)for(let j=i+1;j<ships.length;j++){const a=ships[i].p,b=ships[j].p;if(Math.hypot(a[0]-b[0],a[1]-b[1])<62){near++;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();for(const c of[a,b]){g.beginPath();g.arc(c[0],c[1],17/k,0,7);g.stroke()}}}
 for(const s of ships){const on=s===sel,z={Tanker:14,Cargo:12,Ferry:10,Pilot:7}[s.ty]/k*(w<480?.75:1),[x,y]=s.p;
  if(trail)for(let i=1;i<18;i++){const t=at(s.r,s.s-i*8);g.globalAlpha=(on?1:.6)*(1-i/18);g.fillStyle=on?'#ffc4d9':'#fff';g.beginPath();g.arc(t[0],t[1],(on?2:1.4)/k,0,7);g.fill()}g.globalAlpha=1;
  g.save();g.translate(x,y);g.rotate(s.a);g.fillStyle=on?'#ffc4d9':'#fff';g.beginPath();g.moveTo(z,0);g.quadraticCurveTo(z*.6,-z*.42,z*.2,-z*.42);g.lineTo(-z,-z*.36);g.lineTo(-z,z*.36);g.lineTo(z*.2,z*.42);g.quadraticCurveTo(z*.6,z*.42,z,0);g.fill();g.restore();
  if(on){const b=23/k,e=9/k;g.strokeStyle='#ffc4d9';g.lineWidth=2.5/k;for(const[i,j]of[[1,1],[1,-1],[-1,1],[-1,-1]]){g.beginPath();g.moveTo(x+i*b,y+j*(b-e));g.lineTo(x+i*b,y+j*b);g.lineTo(x+i*(b-e),y+j*b);g.stroke()}g.strokeStyle='#ffd95a';g.lineWidth=2/k}}
 g.restore();$('v1').textContent=sel.id;$('v2').textContent=sel.ty;$('v3').textContent=sel.v+' knots';$('v4').textContent=String(Math.round(sel.a*180/Math.PI+450)%360).padStart(3,'0')+'°';$('v5').textContent=near};
const setP=v=>{pause=v;$('vPause').textContent=v?'Play':'Pause'};setP(pause);
$('vPause').onclick=()=>setP(!pause);$('vNext').onclick=()=>{sel=ships[(ships.indexOf(sel)+1)%ships.length];draw()};
$('vTrail').onclick=e=>{trail=!trail;press(e.currentTarget,trail);draw()};$('vFast').onclick=e=>{fast=!fast;press(e.currentTarget,fast)};
cv.style.cursor='crosshair';cv.onclick=e=>{const r=cv.getBoundingClientRect(),u=unit(),x=((e.clientX-r.left)/u-x0)/k,y=((e.clientY-r.top)/u-y0)/k;let b=44/k,hit;for(const s of ships){const d=Math.hypot(s.p[0]-x,s.p[1]-y);if(d<b){b=d;hit=s}}if(hit){sel=hit;draw()}};
D.push({draw,step(dt){if(pause)return;for(const s of ships)s.s+=s.v*dt*(fast?7:1.8);draw()}})}

/* 2. Image AI: port of the two-threshold router in github.com/Electromind18/detect-then-enhance
      (src/common.py, models/thresholds.json, Qwen2-VL-2B lookup table: clean none, haze dehaze, low light gamma) */
{const cv=$('c1'),W=480,H=300,N=W*H,T={low:0.31775356528086596,haze:0.370957463979721};
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const src=mk(),inp=mk(),out=mk();let cond='haze',cut=.5,own=false;
const scene=()=>{const g=src.getContext('2d'),r=rng(11),R=(a,b)=>a+r()*(b-a);
 g.fillStyle='#6f8a4e';g.fillRect(0,0,W,H);
 for(const[p,c]of[['M0 0H170L130 120 0 140z','#a99a5c'],['M330 0H480V90L350 110z','#8aa35a'],['M0 210 120 190 150 300H0z','#7c9b57'],['M300 215 480 190V300H320z','#b3a468']]){g.fillStyle=c;g.fill(new Path2D(p))}
 g.lineWidth=1;for(let i=0;i<26;i++){g.strokeStyle='#00000026';g.beginPath();g.moveTo(i*7,0);g.lineTo(i*6-14,138);g.stroke();g.beginPath();g.moveTo(310+i*8,300);g.lineTo(300+i*8,200);g.stroke()}
 g.lineCap='round';g.strokeStyle='#4f7f8d';g.lineWidth=34;const rv=new Path2D('M500 130C420 120 400 170 330 165S210 210 180 320');g.stroke(rv);g.strokeStyle='#3b6675';g.lineWidth=24;g.stroke(rv);
 const rd=[new Path2D('M-10 165C90 150 160 130 230 110S400 60 490 30'),new Path2D('M215-10 260 110 285 310'),new Path2D('M40 160 70 310')];for(const p of rd){g.strokeStyle='#8f8b84';g.lineWidth=13;g.stroke(p);g.strokeStyle='#5d5b58';g.lineWidth=10;g.stroke(p);g.strokeStyle='#e9e4d2';g.lineWidth=1;g.setLineDash([6,6]);g.stroke(p);g.setLineDash([])}
 const house=(x,y,a)=>{const w=R(15,24),h=R(12,18),c=['#b5583f','#a8492f','#d9d4c8','#7d7f86','#c98a5a'][r()*5|0];g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#1c241688';g.fillRect(3,4,w,h);g.fillStyle=c;g.fillRect(0,0,w,h);g.fillStyle='#0000002e';g.fillRect(0,h/2,w,h/2);g.fillStyle='#ffffff55';g.fillRect(0,h/2-.6,w,1.2);g.restore()};
 for(let i=0;i<7;i++){house(20+i*28,176-i*5.500,-.2);house(12+i*27,128-i*4,-.2)}for(let i=0;i<5;i++){house(236+i*3.500,150+i*27,-.14);house(292+i*5,18+i*17,-.35)}for(let i=0;i<5;i++)house(300+i*32,84-i*11,-.33);for(let i=0;i<4;i++){house(80+i*4,200+i*24,-.2)}
 const tree=(x,y,s)=>{g.fillStyle='#10180f8c';g.beginPath();g.arc(x+2,y+2.500,s,0,7);g.fill();g.fillStyle=['#2f4f2a','#3a5e31','#28452a'][r()*3|0];g.beginPath();g.arc(x,y,s,0,7);g.fill();g.fillStyle='#ffffff1c';g.beginPath();g.arc(x-s*.3,y-s*.3,s*.5,0,7);g.fill()};
 for(let i=0;i<120;i++)tree(R(350,480),R(120,196)-(i%2?0:28)*r(),R(3,6.500));for(let i=0;i<60;i++)tree(R(120,215),R(215,300),R(3,6));for(let i=0;i<70;i++)tree(R(0,480),R(0,300),R(2,4.500));
 g.fillStyle='#4fb6d6';g.fillRect(262,60,12,8);g.fillRect(150,186,10,7);for(let i=0;i<14;i++){g.fillStyle=['#fff','#c23b3b','#26304f','#e3c34a'][r()*4|0];g.save();g.translate(20+i*32,161-i*8.800+(i>7?-4:0));g.rotate(-.22);g.fillRect(0,0,5,2.500);g.restore()}
 const d=g.getImageData(0,0,W,H),q=d.data;for(let i=0;i<q.length;i+=4){const n=(r()-.5)*20;q[i]+=n;q[i+1]+=n;q[i+2]+=n}g.putImageData(d,0,0)};
const erode=(a,w,h,n=15)=>{const R=n>>1,t=new Float32Array(w*h),o=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=9;for(let i=Math.max(0,x-R);i<=Math.min(w-1,x+R);i++){const v=a[y*w+i];if(v<m)m=v}t[y*w+x]=m}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let m=9;for(let i=Math.max(0,y-R);i<=Math.min(h-1,y+R);i++){const v=t[i*w+x];if(v<m)m=v}o[y*w+x]=m}return o};
const box=(a,w,h,n=30)=>{const S=new Float64Array((w+1)*(h+1)),o=new Float32Array(w*h),R=n>>1;for(let y=0;y<h;y++){let s=0;for(let x=0;x<w;x++){s+=a[y*w+x];S[(y+1)*(w+1)+x+1]=S[y*(w+1)+x+1]+s}}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a0=Math.max(0,x-R),b0=Math.min(w,x+R),c0=Math.max(0,y-R),d0=Math.min(h,y+R);o[y*w+x]=(S[d0*(w+1)+b0]-S[c0*(w+1)+b0]-S[d0*(w+1)+a0]+S[c0*(w+1)+a0])/((b0-a0)*(d0-c0))}return o};
const dehaze=(q,o)=>{const w=256,h=160,n=w*h,c=mk(w,h),g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(inp,0,0,w,h);const s=g.getImageData(0,0,w,h).data,m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=Math.min(s[i*4],s[i*4+1],s[i*4+2])/255;
 const dk=erode(m,w,h),ix=[...dk.keys()].sort((a,b)=>dk[b]-dk[a]).slice(0,Math.max(1,n/1000|0)),A=[0,1,2].map(j=>Math.max(.1,...ix.map(i=>s[i*4+j]/255)));
 for(let i=0;i<n;i++)m[i]=Math.min(s[i*4]/A[0],s[i*4+1]/A[1],s[i*4+2]/A[2])/255;const e=erode(m,w,h),p=e.map(v=>1-.95*v),I=new Float32Array(n);for(let i=0;i<n;i++)I[i]=(.299*s[i*4]+.587*s[i*4+1]+.114*s[i*4+2])/255;
 const mI=box(I,w,h),mp=box(p,w,h),ip=box(I.map((v,i)=>v*p[i]),w,h),ii=box(I.map(v=>v*v),w,h),a=new Float32Array(n),b=new Float32Array(n);for(let i=0;i<n;i++){a[i]=(ip[i]-mI[i]*mp[i])/(ii[i]-mI[i]**2+1e-3);b[i]=mp[i]-a[i]*mI[i]}const ma=box(a,w,h),mb=box(b,w,h),t=ma.map((v,i)=>v*I[i]+mb[i]);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=Math.min(w-1.001,Math.max(0,(x+.5)*w/W-.5)),v=Math.min(h-1.001,Math.max(0,(y+.5)*h/H-.5)),i=u|0,j=v|0,f=u-i,l=v-j,z=j*w+i,tt=Math.min(1,Math.max(.1,(t[z]*(1-f)+t[z+1]*f)*(1-l)+(t[z+w]*(1-f)+t[z+w+1]*f)*l)),k=(y*W+x)*4;for(let c=0;c<3;c++)o[k+c]=((q[k+c]/255-A[c])/tt+A[c])*255}};
const run=()=>{const s=$('rS').value/100,g=inp.getContext('2d'),d=src.getContext('2d').getImageData(0,0,W,H),q=d.data,r=rng(5);
 if(cond==='haze'){const t=1-.85*s;for(let i=0;i<q.length;i++)if(i%4<3)q[i]=q[i]*t+224*(1-t)}
 if(cond==='low'){const gm=1+1.800*s,sc=1-.72*s;for(let i=0;i<q.length;i+=4){const n=(r()+r()+r()-1.500)*8*s;for(let c=0;c<3;c++)q[i+c]=255*sc*(q[i+c]/255)**gm+n}}
 g.putImageData(d,0,0);let lum=0;const mn=new Float32Array(N);for(let i=0;i<N;i++){const a=q[i*4],b=q[i*4+1],c=q[i*4+2];lum+=.299*a+.587*b+.114*c;mn[i]=Math.min(a,b,c)/255}lum/=N*255;let hz=0;const dk=erode(mn,W,H);for(const v of dk)hz+=v;hz/=N;
 const det=lum<T.low?'low':hz>T.haze?'haze':'clean',o=out.getContext('2d'),e=new ImageData(new Uint8ClampedArray(q),W,H);
 if(det==='low'){const m=Math.max(1e-3,lum),gm=Math.min(3,Math.max(.3,Math.log(.5)/Math.log(m)));for(let i=0;i<e.data.length;i++)if(i%4<3)e.data[i]=255*(q[i]/255)**gm}
 if(det==='haze')dehaze(q,e.data);o.putImageData(e,0,0);
 $('r1').textContent={low:'Low light',haze:'Haze',clean:'Clean image'}[det];$('r2').textContent={low:'Brighten',haze:'Remove haze',clean:'None needed'}[det];$('r3').textContent=lum.toFixed(2);$('r4').textContent=hz.toFixed(2);D[1].last={lum,hz,det};draw()};
const draw=()=>{const[g,w,h]=fit(cv);if(!w)return;const s=Math.max(w/W,h/H),x=(w-W*s)/2,y=(h-H*s)/2,c=w*cut;g.imageSmoothingQuality='high';g.drawImage(out,x,y,W*s,H*s);g.save();g.beginPath();g.rect(0,0,c,h);g.clip();g.drawImage(inp,x,y,W*s,H*s);g.restore();
 g.fillStyle='#fff';g.fillRect(c-1.500,0,3,h);g.beginPath();g.arc(c,h/2,17,0,7);g.fill();g.strokeStyle='#11152b';g.lineWidth=2.500;g.beginPath();g.moveTo(c-4,h/2-6);g.lineTo(c-10,h/2);g.lineTo(c-4,h/2+6);g.moveTo(c+4,h/2-6);g.lineTo(c+10,h/2);g.lineTo(c+4,h/2+6);g.stroke();
 g.font='700 14px "Schibsted Grotesk",system-ui,sans-serif';g.textBaseline='middle';for(const[t,r]of[['Input',0],['Result',1]]){const u=g.measureText(t).width+20,X=r?w-u-10:10;if(r?c>X-6:c<u+16)continue;g.fillStyle=r?'#ffc4d9':'#11152b';g.fillRect(X,10,u,28);g.fillStyle=r?'#11152b':'#fff';g.fillText(t,X+10,25)}};
let on=false;const mv=e=>{const r=cv.getBoundingClientRect();cut=Math.min(.98,Math.max(.02,(e.clientX-r.left)/r.width));draw()};cv.onpointerdown=e=>{on=true;try{cv.setPointerCapture(e.pointerId)}catch{}mv(e)};cv.onpointermove=e=>on&&mv(e);cv.onpointerup=cv.onpointercancel=()=>on=false;
const btn=[...document.querySelectorAll('[data-c]')];btn.forEach(b=>b.onclick=()=>{cond=b.dataset.c;btn.forEach(x=>press(x,x===b));$('rS').disabled=cond==='clean';run()});btn.forEach(x=>press(x,x.dataset.c===cond));
let q=0;$('rS').oninput=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;run()})};
$('rF').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await createImageBitmap(f),s=Math.max(W/b.width,H/b.height),g=src.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(b,(W-b.width*s)/2,(H-b.height*s)/2,b.width*s,b.height*s);btn[0].click()}catch{$('r1').textContent='Photo not readable'}};
let ready=false;D.push({draw(){if(!ready){ready=true;scene();D[1].inp=inp;D[1].out=out;run()}else draw()},step(){}})}

/* 3. Sensor data: average per wind bin against the most common power per bin */
{const cv=$('c2');let seed=3,pts=[],mean=[],rob=[];const f=v=>v<3?0:v>12.500?1:1/(1+Math.exp(-(v-7.800)*1.050));
const make=()=>{const r=rng(seed),bad=$('wS').value/100,G=()=>{let s=0;for(let i=0;i<6;i++)s+=r();return(s-3)/.707};pts=[];for(let i=0;i<1500;i++){const v=2+Math.min(1,Math.sqrt(r())*.55+r()*.5)*14,u=r(),kd=r();let p=f(v)+G()*.022,b=false;if(u<bad){b=true;p=kd<.4?Math.max(0,G()*.01):kd<.75?Math.min(f(v),.45+G()*.012):f(v)*(.35+r()*.5)}pts.push([v,Math.max(0,Math.min(1.080,p)),b])}
 mean=[];rob=[];for(let v=2.250;v<15.800;v+=.5){const b=pts.filter(p=>Math.abs(p[0]-v)<=.25);if(b.length<6)continue;mean.push([v,b.reduce((s,p)=>s+p[1],0)/b.length]);let best=0,at=0;for(let y=0;y<=1.040;y+=.01){let s=0;for(const p of b){const z=(p[1]-y-(f0(p[0])-f0(v)))/.045;s+=Math.exp(-z*z/2)}s*=1+.35*y;if(s>best){best=s;at=y}}rob.push([v,at])}
 const e=a=>(100*Math.sqrt(a.reduce((s,[v,p])=>s+(p-f(v))**2,0)/a.length)).toFixed(1)+'%';$('w1').textContent=e(mean);$('w2').textContent=e(rob);$('wT').textContent=$('wS').value+'%'};
const f0=()=>0;
const draw=()=>{const[g,w,h]=fit(cv);if(!w)return;const L=52,B=46,X=v=>L+(v-2)/14*(w-L-18),Y=p=>h-B-p/1.120*(h-B-18);g.font='14px "Schibsted Grotesk",system-ui,sans-serif';g.fillStyle='#cfd8ff';g.strokeStyle='#ffffff2e';g.lineWidth=1;g.textAlign='right';g.textBaseline='middle';for(const p of[0,.5,1]){g.beginPath();g.moveTo(L,Y(p));g.lineTo(w-18,Y(p));g.stroke();g.fillText(p*100+'%',L-8,Y(p))}g.textAlign='center';for(let v=4;v<=16;v+=4)g.fillText(v,X(v),h-B+14);g.fillText('Wind speed (m/s)',(L+w)/2,h-12);g.textAlign='left';g.fillText('Power output',L+8,h>200?Y(1)-14+(Y(1)<30?30:0):Y(1)+12);
 for(const[v,p,b]of pts){g.fillStyle=b?'#ff9f86a6':'#9fb1ff80';g.beginPath();g.arc(X(v),Y(p),2,0,7);g.fill()}
 for(const[a,c,d]of[[mean,'#fff',[7,6]],[rob,'#ffc4d9',[]]]){g.strokeStyle=c;g.lineWidth=d.length?3:4.500;g.setLineDash(d);g.lineJoin='round';g.beginPath();a.forEach(([v,p],i)=>i?g.lineTo(X(v),Y(p)):g.moveTo(X(v),Y(p)));g.stroke()}g.setLineDash([]);
 const lx=X(9.700),ly=Y(.26);[['Robust fit','#ffc4d9',[]],['Average','#fff',[7,6]],['Faulty readings','#ff9f86',0]].forEach(([t,c,d],i)=>{const y=ly+i*21;g.fillStyle='#132a9cd9';g.fillRect(lx-6,y-11,150,22);g.strokeStyle=g.fillStyle=c;if(d){g.setLineDash(d);g.lineWidth=3.500;g.beginPath();g.moveTo(lx,y);g.lineTo(lx+24,y);g.stroke();g.setLineDash([])}else{g.beginPath();g.arc(lx+12,y,4,0,7);g.fill()}g.fillStyle='#fff';g.fillText(t,lx+32,y)})};
$('wS').oninput=()=>{make();draw()};$('wN').onclick=()=>{seed++;make();draw()};make();D.push({draw,step(){}})}

/* 4. 3D motion: board on the left, twin on the right driven by noisy readings */
{const cv=$('c3');let real=[.5,-.6,.12],twin=[...real],raw=[...real],smooth=true,t=0,idle=!still,drag=null;
const rot=([p,y,r])=>{const[a,b,c,d,e,f]=[Math.cos(p),Math.sin(p),Math.cos(y),Math.sin(y),Math.cos(r),Math.sin(r)];return([x,Y,z])=>{let X=x*e-Y*f,V=x*f+Y*e,Z=z;[X,Z]=[X*c+Z*d,-X*d+Z*c];[V,Z]=[V*a-Z*b,V*b+Z*a];return[X,V,Z]}};
const F=[[[0,1,3,2],[0,0,-1]],[[4,5,7,6],[0,0,1]],[[0,1,5,4],[0,-1,0]],[[2,3,7,6],[0,1,0]],[[0,2,6,4],[-1,0,0]],[[1,3,7,5],[1,0,0]]];
const bx=(g,R,cx,cy,s,[x,y,z,w,h,d],col,wire)=>{const v=[];for(const k of[0,1])for(const j of[0,1])for(const i of[0,1])v.push(R([x+(i-.5)*w,y+(j-.5)*h,z+(k-.5)*d]));for(const[q,n]of F){const m=R(n);if(m[2]<=0)continue;g.beginPath();q.forEach((i,j)=>{const pt=[cx+v[i][0]*s,cy-v[i][1]*s];j?g.lineTo(...pt):g.moveTo(...pt)});g.closePath();if(wire){g.strokeStyle='#ffc4d9';g.lineWidth=2.500;g.fillStyle='#ffc4d91a';g.fill();g.stroke()}else{const l=.55+.45*Math.max(0,m[1]*.7+m[2]*.5);g.fillStyle=`rgb(${col.map(c=>c*l|0)})`;g.fill()}}};
const parts=[[0,0,0,2.200,.12,1.300,[92,122,255]],[-.1,.12,0,.62,.12,.62,[30,36,74]],[.75,.1,-.35,.34,.09,.26,[230,235,255]],[.75,.1,.3,.24,.08,.24,[255,196,217]],[-.98,.14,0,.26,.18,.44,[205,212,240]],[-.55,.1,.42,.16,.06,.1,[255,217,90]]];
const board=(g,a,cx,cy,s,w)=>{const R=rot(a),up=R([0,1,0])[2]>0,l=up?parts:[...parts.slice(1),parts[0]];for(const p of l)bx(g,R,cx,cy,s,p,p[6],w)};
const draw=()=>{const[g,w,h]=fit(cv);if(!w)return;const s=Math.min(w*.17,h*.34),y=h*.5;board(g,real,w*.27,y,s,false);board(g,smooth?twin:raw,w*.73,y,s,true);g.font='700 15px "Schibsted Grotesk",system-ui,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText('Your board',w*.27,h-20);g.fillStyle='#ffc4d9';g.fillText('3D twin',w*.73,h-20);const d=a=>{const v=Math.round(a*180/Math.PI);return(v===0?0:v)+'°'},q=smooth?twin:raw;['m1','m2','m3'].forEach((i,j)=>$(i).textContent=d(q[j]))};
const cl=v=>Math.max(-1.300,Math.min(1.300,v));
cv.onpointerdown=e=>{idle=false;drag=[e.clientX,e.clientY,...real];try{cv.setPointerCapture(e.pointerId)}catch{}cv.style.cursor='grabbing'};cv.onpointermove=e=>{if(!drag)return;const x=(e.clientX-drag[0])/110,y=(e.clientY-drag[1])/110;real=[cl(drag[2]+y),drag[3]+x,drag[4]]};cv.onpointerup=cv.onpointercancel=()=>{drag=null;cv.style.cursor='grab'};
cv.onkeydown=e=>{const m={ArrowLeft:[1,-.12],ArrowRight:[1,.12],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(m){e.preventDefault();idle=false;real[m[0]]=m[0]?real[1]+m[1]:cl(real[0]+m[1])}};
$('mS').onclick=e=>{smooth=!smooth;press(e.currentTarget,smooth)};$('mR').onclick=()=>{idle=false;real=[.5,0,0]};
D.push({draw,step(dt){t+=dt;if(idle)real=[.55+.28*Math.sin(t*.9),-.6+.5*Math.sin(t*.6),.22*Math.sin(t*1.300)];raw=real.map(v=>v+(Math.random()-.5)*.16);const k=1-Math.exp(-dt*7);twin=twin.map((v,i)=>v+(raw[i]-v)*k);draw()}})}
return D})();
