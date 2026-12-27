{
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const svc=i=>SERVICES.find(s=>s.id===i),prj=i=>PROJECTS.find(p=>p.id===i);
const pic=p=>`<svg viewBox="0 0 560 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${p.v}</svg>`;
const st={svc:'desktop',eng:'part'};

/* theme */
const root=document.documentElement,isDark=()=>getComputedStyle(root).colorScheme==='dark'||(getComputedStyle(root).colorScheme.includes(' ')&&matchMedia('(prefers-color-scheme:dark)').matches);
const label=()=>{const t=isDark()?'Light theme':'Dark theme';$('modeT').textContent=t;$('mode').setAttribute('aria-label',t)};
$('mode').onclick=()=>{const m=isDark()?'light':'dark';root.dataset.mode=m;try{localStorage.setItem('mode',m)}catch{}label()};label();
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',label);const themeWatch=new MutationObserver(label);themeWatch.observe(root,{attributeFilter:['data-theme']});

/* views */
const views=['home','services','work','about','contact'],links=[...document.querySelectorAll('.rail nav a')];
let view,demo=0;
const show=()=>{const h=location.hash.slice(1);view=views.includes(h)?h:'home';views.forEach(v=>$(v).hidden=v!==view);links.forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0);if(view==='home')DEMOS[demo].draw()};
const go=v=>{location.hash===`#${v}`?show():location.hash=v};
addEventListener('hashchange',show);

/* arrow keys on any tab list */
document.querySelectorAll('[role=tablist]').forEach(l=>l.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d)return;e.preventDefault();const b=[...l.querySelectorAll('[role=tab]')],n=b[(b.indexOf(document.activeElement)+d+b.length)%b.length];n.click();[...l.querySelectorAll('[role=tab]')][b.indexOf(n)].focus()}));
const mark=(b,on)=>{b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1};

/* demos */
const tabs=[0,1,2,3].map(i=>$('t'+i));
const pickDemo=i=>{demo=i;tabs.forEach((b,j)=>{mark(b,j===i);$('p'+j).hidden=j!==i});if(!$('home').hidden)DEMOS[i].draw()};
tabs.forEach((b,i)=>b.onclick=()=>pickDemo(i));
let last=0;const loop=t=>{const dt=Math.min((t-last)/1000,.1);last=t;if(view==='home')DEMOS[demo].step(dt);requestAnimationFrame(loop)};
const sizeWatch=new ResizeObserver(()=>{if(view==='home')DEMOS[demo].draw()});for(let i=0;i<4;i++)sizeWatch.observe($('c'+i));

/* services */
$('needs').innerHTML=NEEDS.map(([t,s])=>`<button type="button" data-n="${s}">${esc(t)}</button>`).join('');
$('needs').onclick=e=>{const b=e.target.closest('[data-n]');if(b){st.svc=b.dataset.n;all();go('services')}};
const drawSvc=()=>{const s=svc(st.svc);
 $('svL').innerHTML=SERVICES.map(x=>`<button role="tab" type="button" data-s="${x.id}" aria-selected="${x===s}" tabindex="${x===s?0:-1}">${esc(x.name)}</button>`).join('');
 $('svD').innerHTML=`<h3>${esc(s.name)}</h3><p>${esc(s.line)}</p><div class="two"><div><h4>What I can do</h4><ul>${s.can.map(c=>`<li>${esc(c)}</li>`).join('')}</ul></div><div><h4>Related work</h4><div class="lk">${s.proof.map(p=>`<button type="button" data-p="${p}">${esc(prj(p).t)}</button>`).join('')}</div><h4 style="margin-top:12px">Tools</h4>${esc(s.tools)}</div></div>
 <div class="how"><h4>How we could work together</h4><div class="seg">${Object.entries(MODES).map(([k,v])=>`<button type="button" data-e="${k}" aria-pressed="${k===st.eng}">${v}</button>`).join('')}</div><p>${esc(s[st.eng])}</p><a class="btn" href="#contact">Ask about this</a></div>`};
$('svL').onclick=e=>{const b=e.target.closest('[data-s]');if(b){st.svc=b.dataset.s;all()}};
$('svD').onclick=e=>{const b=e.target.closest('[data-e]'),p=e.target.closest('[data-p]');if(b){st.eng=b.dataset.e;all();$('svD').querySelector(`[data-e=${st.eng}]`).focus()}if(p)open(p.dataset.p)};

/* projects */
const FL={all:'All',desktop:'Desktop',vision:'Vision',ml:'Machine learning',hardware:'Hardware'};let fl='all',cur=0;
const list=()=>PROJECTS.filter(p=>fl==='all'||p.a.includes(fl));
const drawWork=()=>{$('flt').innerHTML=Object.entries(FL).map(([k,v])=>`<button type="button" data-f="${k}" aria-pressed="${k===fl}">${v}</button>`).join('');$('grid').innerHTML=list().map(p=>`<button type="button" data-p="${p.id}">${pic(p)}<b>${esc(p.t)}</b><span>${esc(p.s)}</span></button>`).join('')};
$('flt').onclick=e=>{const b=e.target.closest('[data-f]');if(b){fl=b.dataset.f;drawWork();$('flt').querySelector(`[data-f=${fl}]`).focus()}};
$('grid').onclick=e=>{const b=e.target.closest('[data-p]');if(b)open(b.dataset.p)};
const fill=()=>{const p=PROJECTS[cur];$('dB').innerHTML=`<div class="art" style="background:${p.v.match(/fill="(#\w+)"/)[1]}">${pic(p)}</div><div class="tx"><h3 id="dT">${esc(p.t)}</h3>${p.p.map(x=>`<p>${esc(x)}</p>`).join('')}${p.bars?`<div class="pr">${p.bars.map(([t,a,b])=>`<span>${esc(t)}</span><b>${a.toFixed(1)}% to ${b.toFixed(1)}%</b><i style="--a:${a}%;--b:${b}%"></i>`).join('')}</div><p class="st">${esc(p.barNote)}</p>`:''}<p class="st">${esc(p.k)}</p>${p.l?`<a href="${p.l}" target="_blank" rel="noopener">View the code on GitHub</a>`:''}</div>`;$('dlg').scrollTop=0};
function open(id){cur=PROJECTS.findIndex(p=>p.id===id);fill();if(!$('dlg').open)$('dlg').showModal();$('dX').focus({preventScroll:true});$('dlg').scrollTop=0}
const step=d=>{cur=(cur+d+PROJECTS.length)%PROJECTS.length;fill()};
$('dP').onclick=()=>step(-1);$('dN').onclick=()=>step(1);$('dX').onclick=()=>$('dlg').close();
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};$('dlg').onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
document.body.append($('dlg'));

/* about */
const ab=[...$('abT').children];ab.forEach((b,i)=>b.onclick=()=>ab.forEach((x,j)=>{mark(x,i===j);$('a'+j).hidden=i!==j}));ab[0].click();

/* contact */
const MAIL='hamzatauqeer.nust@gmail.com',framed=(()=>{try{return self!==top}catch{return true}})();
const mail=(s,b)=>framed?`https://mail.google.com/mail/?view=cm&fs=1&to=${MAIL}${s?`&su=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`:''}`:`mailto:${MAIL}${s?`?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(b)}`:''}`;
document.querySelectorAll('[data-mail],#gM').forEach(a=>{a.href=mail();if(framed)a.target='_blank'});
const text=()=>{const n=$('fN').value.trim(),m=$('fM').value.trim();return`Hi Hamza,${n?` this is ${n}.`:''} I need help with ${svc(st.svc).name.replace(/^[A-Z](?=[a-z])/,c=>c.toLowerCase())} (${MODES[st.eng].toLowerCase()}).${m?`\n\n${m}`:''}`};
const sync=()=>{$('gW').href='https://wa.me/923155222936?text='+encodeURIComponent(text());$('gM').href=mail('Work enquiry: '+svc(st.svc).name,text())};
const drawCt=()=>{$('kS').innerHTML=SERVICES.map(s=>`<button type="button" data-s="${s.id}" aria-pressed="${s.id===st.svc}">${esc(s.name)}</button>`).join('');$('kE').innerHTML=Object.entries(MODES).map(([k,v])=>`<button type="button" data-e="${k}" aria-pressed="${k===st.eng}">${v}</button>`).join('');sync()};
$('fm').onclick=e=>{const b=e.target.closest('[data-s],[data-e]');if(!b)return;const k=b.dataset.s?'s':'e';b.dataset.s?st.svc=b.dataset.s:st.eng=b.dataset.e;all();$('fm').querySelector(`[data-${k}=${k==='s'?st.svc:st.eng}]`).focus()};
$('fm').oninput=sync;$('fm').onsubmit=e=>e.preventDefault();
$('gC').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('cn').textContent=`Message copied. Paste it into WhatsApp or an email to ${MAIL}.`}catch{$('cn').textContent='Copying is blocked in this browser. Use WhatsApp or email instead.'}};
function all(){drawSvc();drawCt()}

/* start; keeps typed text if a new version of the page arrives */
const hot=self.claude?.hot;hot?.snapshot?.(()=>({...st,n:$('fN').value,m:$('fM').value}));
const start=d=>{if(d?.svc&&svc(d.svc)){st.svc=d.svc;if(MODES[d.eng])st.eng=d.eng;$('fN').value=d.n||'';$('fM').value=d.m||''}all();drawWork();pickDemo(0);show();requestAnimationFrame(loop)};
hot?.ready?hot.ready(start):start(hot?.data);
document.fonts?.ready.then(()=>view==='home'&&DEMOS[demo].draw());
}
