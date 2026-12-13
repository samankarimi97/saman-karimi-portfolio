const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s),root=document.documentElement;
function pref(k,v){try{return v?localStorage.setItem(k,v):localStorage.getItem(k)}catch{}}
let lang=(new URLSearchParams(location.search).get('lang')||pref('saman-portfolio-language'))==='de'?'de':'en';
root.dataset.theme=pref('portfolio-theme')==='light'?'light':'dark';
function mode(){one('#theme').textContent=root.dataset.theme==='dark'?(lang==='de'?'Heller Modus':'Light mode'):(lang==='de'?'Dunkler Modus':'Dark mode')}
function render(){
 root.lang=lang;
 document.title=lang==='de'?'Saman Karimi | Künstliche Intelligenz, Daten & Technik':'Saman Karimi | Artificial Intelligence, Data & Engineering';
 all('[data-de]').forEach(n=>{n.dataset.en??=n.textContent;n.textContent=n.dataset[lang]});
 all('a[download]').forEach((a,i)=>{const label=(lang==='de'?'PDF herunterladen: ':'Download PDF: ')+all('.pad h3')[i].textContent;a.title=label;a.setAttribute('aria-label',label)});
 all('.file a[target]').forEach((a,i)=>a.setAttribute('aria-label',all('.pad h3')[i].textContent+' '+a.textContent));
 all('.lang').forEach(n=>{n.textContent=lang==='de'?'EN':'DE';n.setAttribute('aria-label',lang==='de'?'English':'Deutsch')});mode()
}
render();
all('.lang').forEach(b=>b.onclick=()=>{lang=lang==='de'?'en':'de';pref('saman-portfolio-language',lang);render();
 const u=new URL(location.href);if(u.searchParams.has('lang')){u.searchParams.set('lang',lang);history.replaceState(null,'',u)}});
one('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';pref('portfolio-theme',root.dataset.theme);mode()};
function menu(open){one('#rail').classList.toggle('open',open);one('#menu').setAttribute('aria-expanded',open)}
one('#menu').onclick=()=>menu(!one('#rail').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu,#theme'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function filter(key){
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',key===b.dataset.filter));
 all('[data-kind]').forEach(c=>c.hidden=key==='all'?c.classList.contains('shortcut'):c.dataset.kind!==key)
}
all('[data-filter]').forEach(b=>b.onclick=()=>filter(b.dataset.filter));
function reveal(){const target=document.getElementById(location.hash.slice(1));if(target?.hidden){filter('all');target.scrollIntoView()}}
all('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
 const item=document.getElementById(a.hash.slice(1));
 if(item?.hidden)filter('all');
}));
window.addEventListener('hashchange',reveal);reveal();
const nav=all('nav a'),sections=all('main section');
function mark(){let key=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.32).pop()?.id||'overview';
 if(innerHeight+scrollY>=root.scrollHeight-3)key='contact';
 nav.forEach(a=>a.hash==='#'+key?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))}
addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark();
one('#copy').onclick=async e=>{const b=e.currentTarget,email=one('a[href^="mailto"]').textContent;
 try{await navigator.clipboard.writeText(email);b.textContent=lang==='de'?'Kopiert!':'Copied!';setTimeout(()=>b.textContent=lang==='de'?'E-Mail kopieren':'Copy email',1800)}
 catch{window.prompt('Email',email)}};

function portfolioMotion(){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const canvas=document.createElement('canvas');
 canvas.className='constellation';
 canvas.setAttribute('aria-hidden','true');
 document.body.prepend(canvas);
 const ctx=canvas.getContext('2d');
 let dots=[],w,h,small,frame,last=0;
 function resize(){
   if(!ctx)return;
   w=canvas.clientWidth;h=canvas.clientHeight;small=w<=850;
   const scale=Math.min(devicePixelRatio,small?1:1.5);
   canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
   ctx.setTransform(scale,0,0,scale,0,0);
   const count=small?20:Math.min(75,Math.ceil(w*h/16000));
   dots=Array.from({length:count},()=>{
     const angle=Math.random()*2*Math.PI,speed=4+Math.random()*6;
     return {x:w*Math.random(),y:h*Math.random(),dx:speed*Math.cos(angle),
       dy:speed*Math.sin(angle),r:1.2+Math.random()*1.5};
   });
 }
 function draw(now){
   if(now-last>=(small?65:32)){
     const dt=Math.min(.1,(now-last)/1000),range=small?102:148;
     last=now;
     ctx.clearRect(0,0,w,h);
     ctx.fillStyle=ctx.strokeStyle=root.dataset.theme==='dark'?'#99baff':'#4054b4';
     for(const p of dots){
       p.x+=dt*p.dx;p.y+=dt*p.dy;
       if(p.x<0||p.x>w)p.dx*=-1;
       if(p.y<0||p.y>h)p.dy*=-1;
     }
     for(let i=0;i<dots.length;i++){
       const p=dots[i];
       ctx.globalAlpha=.42;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,2*Math.PI);ctx.fill();
       for(let j=0;j<i;j++){
         const q=dots[j],d=(p.x-q.x)**2+(p.y-q.y)**2;
         if(d>=range*range)continue;
         ctx.globalAlpha=.21*(1-d/(range*range));
         ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
       }
     }
   }
   frame=requestAnimationFrame(draw);
 }
 function sync(){
   cancelAnimationFrame(frame);
   if(!ctx)return;
   if(reduced.matches)ctx.clearRect(0,0,w,h);
   else if(!document.hidden)frame=requestAnimationFrame(draw);
 }
 resize();sync();
 window.addEventListener('resize',resize);
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 if('IntersectionObserver' in window){
   // Observe individual cards, even when their heading is already visible.
   const targets=all('main section:not(#overview) h2,main article,main section > .panel');
   const observer=new IntersectionObserver(entries=>{
     for(const e of entries){
       const el=e.target;
       if(!e.isIntersecting){
         // Re-arm only below the screen; scrolling back up stays readable.
         if(e.boundingClientRect.top>=innerHeight || !el.offsetHeight){
           el.classList.remove('enter-view');
           el.classList.add('await-view');
         }
       }else if(e.intersectionRatio>=.12 && !el.classList.contains('enter-view')){
         const row=[...el.parentElement.children].filter(c=>c.matches('article:not([hidden])')&&c.offsetTop===el.offsetTop);
         el.style.setProperty('--delay',Math.max(0,row.indexOf(el))*130+'ms');
         el.classList.remove('await-view');
         el.classList.add('enter-view');
       }
     }
   },{threshold:[0,.12]});
   for(const el of targets){
     if(el.getBoundingClientRect().top>=innerHeight)el.classList.add('await-view');
     observer.observe(el);
   }
 }
}
portfolioMotion();
