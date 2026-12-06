(()=> {
 const wrapped=location.pathname.startsWith('/wrapped/2026');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hour=new Date().getHours();
 const greeting=hour<5?'Hello, night owl.':hour<12?'Good morning.':hour<17?'Good afternoon.':'Good evening.';
 const phrases={home:['Compiling curiosity.','Building what comes next.','Ideas into reality.','Ready to explore.','A little more discovery.','Welcome to my corner of the web.','Make room for curiosity.','Always a work in progress.','Explore something new.','Built with intent.','From thought to form.','Good to have you here.','One idea at a time.','Beyond the ordinary.','Engineering the next chapter.'],wrapped:['A year in the making.','Every milestone tells a story.','Rewind the journey.','Relive the highlights.','From curiosity to progress.','The moments that mattered.','A little progress every day.','One year, many chapters.','Look how far we came.'],back:['Back to the journey.','More to discover.','The story continues.','Onward to new ideas.','Welcome back.','Pick up where you left off.','Back to the workbench.']};
 function phrase(mode){const a=phrases[mode];let n=Math.floor(Math.random()*a.length);try{const old=sessionStorage.getItem('ap-greeting-'+mode);if(String(n)===old)n=(n+1)%a.length;sessionStorage.setItem('ap-greeting-'+mode,String(n))}catch{}return a[n]}
 let mode=wrapped?'wrapped':'home';try{if(!wrapped&&sessionStorage.getItem('ap-return')==='1'){mode='back';sessionStorage.removeItem('ap-return')}}catch{}
 const font=document.createElement('link');font.rel='stylesheet';font.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Sora:wght@500&family=Space+Grotesk:wght@700&display=swap';document.head.append(font);const style=document.createElement('style');style.textContent=`
 #ap-transition{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;overflow:hidden;background:#07080c;color:#f7f5ef;isolation:isolate;transition:transform .55s cubic-bezier(.76,0,.24,1),opacity .45s;pointer-events:auto;cursor:none!important} #ap-transition *{cursor:none!important}
 #ap-transition:before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 25% 25%,#163b4a55,transparent 48%),radial-gradient(ellipse at 78% 70%,#49305c55,transparent 50%);pointer-events:none}
 #ap-transition .ap-brand{animation:ap-brand-in .65s cubic-bezier(.22,1,.36,1) both}
 #ap-transition .ap-brand img{filter:drop-shadow(0 0 18px #b7a0ff38)}
 #ap-transition .ap-brand strong{animation:ap-text-in .55s .08s both cubic-bezier(.22,1,.36,1)}
 #ap-transition .ap-brand small{color:#b9b9c6}
 #ap-transition[data-mode=wrapped] .ap-brand small{color:#25213d}
 #ap-transition[data-mode=wrapped]:before{background:linear-gradient(145deg,transparent 30%,#f6ebdd66 48%,transparent 66%);transform:translateX(-100%);animation:ap-sweep .85s ease-out forwards}
 @keyframes ap-brand-in{from{opacity:0;transform:translateY(12px) scale(.96)}to{opacity:1;transform:none}}
 @keyframes ap-text-in{from{clip-path:inset(100% 0 0);transform:translateY(12px)}to{clip-path:inset(0);transform:none}}
 @keyframes ap-sweep{to{transform:translateX(100%)}}
 #ap-transition[data-mode=wrapped]{background:#b7a0ff;color:#25213d}
 #ap-transition .ap-brand{display:grid;justify-items:center;gap:14px;text-align:center;padding:24px;position:relative;z-index:1}
 #ap-transition img{width:150px;height:150px;object-fit:contain}
 #ap-transition strong{font:600 clamp(26px,4vw,44px)/1.1 'Sora',sans-serif;letter-spacing:-.045em}
 #ap-transition[data-mode=wrapped] strong{font:900 italic clamp(32px,7vw,90px)/.95 'Space Grotesk',sans-serif;letter-spacing:-.065em}
 #ap-transition small{font:400 13px/1.5 'Inter',sans-serif;letter-spacing:.01em}
 #ap-transition .ap-line{width:min(120px,45vw);height:1px;background:currentColor;opacity:.55;overflow:hidden}
 #ap-transition .ap-line:after{content:'';display:block;width:40%;height:100%;background:currentColor;animation:ap-progress 1s ease-in-out infinite alternate}
 #ap-transition.ap-leave{transform:translateY(-100%);pointer-events:none}
 #ap-transition.ap-enter{animation:ap-enter .45s cubic-bezier(.76,0,.24,1) both}
 @keyframes ap-enter{from{transform:translateY(100%)}to{transform:translateY(0)}}
 @keyframes ap-progress{from{transform:translateX(0)}to{transform:translateX(150%)}}
 #ap-transition .ap-brand{width:min(90vw,850px)}
 #ap-transition[data-mode=wrapped] strong{font-size:clamp(28px,7.2vw,84px);line-height:1.15;letter-spacing:-.045em;max-width:100%;overflow-wrap:normal;clip-path:none;animation:ap-brand-in .65s both}
 #ap-transition[data-mode=wrapped] .ap-brand small{max-width:85vw;text-wrap:balance}
 #ap-transition:not([data-mode=wrapped]):before{inset:-15%;animation:ap-ambient 4s ease-in-out infinite alternate}
 #ap-transition .ap-brand img{animation:ap-float 2.4s ease-in-out infinite}
 #ap-transition .ap-line{width:min(180px,55vw);height:2px;margin-top:14px}
 #ap-transition .ap-line:after{width:100%;transform-origin:left;animation:ap-load 2.8s cubic-bezier(.2,.7,.3,1) both}
 @keyframes ap-load{from{transform:scaleX(.04)}to{transform:scaleX(1)}}
 @keyframes ap-ambient{from{transform:translate3d(-3%,2%,0) scale(1)}to{transform:translate3d(3%,-2%,0) scale(1.08)}}
 @keyframes ap-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
 @media(prefers-reduced-motion:reduce){#ap-transition,#ap-transition *{animation:none!important;transition:none!important}}
 `;document.head.append(style);
 let overlay,busy=false,shownAt=0,greetingTimer=0,revealTimer=0,revealing=false;
 function show(m,enter=false){clearInterval(greetingTimer);clearTimeout(revealTimer);revealing=false;shownAt=performance.now();overlay?.remove();overlay=document.createElement('div');overlay.id='ap-transition';overlay.dataset.mode=m;overlay.setAttribute('role','status');if(enter)overlay.className='ap-enter';const brand=document.createElement('div');brand.className='ap-brand';const img=document.createElement('img');img.src='/APPLOGOV4.png';img.alt='AP';const title=document.createElement('strong');title.textContent=m==='wrapped'?'2026 WRAPPED':greeting;const sub=document.createElement('small');sub.textContent=(m==='wrapped'?greeting+' · ':'')+phrase(m);const line=document.createElement('div');line.className='ap-line';brand.append(img,title,sub,line);overlay.append(brand);document.body.append(overlay);greetingTimer=setInterval(()=>{sub.textContent=phrase(m);sub.animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:320})},1100)}
 function reveal(){if(busy||!overlay||revealing)return;revealing=true;revealTimer=setTimeout(()=>{clearInterval(greetingTimer);const el=overlay;el.classList.add('ap-leave');setTimeout(()=>{el.remove();window.dispatchEvent(new Event('ap:ready'))},reduced?0:600)},Math.max(0,(mode==='home'?2800:2200)-(performance.now()-shownAt)))}
 function navigate(url,m){if(busy)return;busy=true;if(m==='back')try{sessionStorage.setItem('ap-return','1')}catch{}if(reduced){location.assign(url);return}show(m,true);setTimeout(()=>location.assign(url),650)}
 window.APTransition={navigate};
 if(!reduced)show(mode);
 const ready=()=>{if(wrapped||document.getElementById('root')?.childElementCount){requestAnimationFrame(reveal);return}const root=document.getElementById('root');if(!root){reveal();return}const observer=new MutationObserver(()=>{if(root.childElementCount){observer.disconnect();requestAnimationFrame(reveal)}});observer.observe(root,{childList:true});setTimeout(()=>{observer.disconnect();reveal()},6000)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
 if(!wrapped)document.addEventListener('click',e=>{const a=e.target instanceof Element?e.target.closest('a.career-wrapped-link'):null;if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();navigate(a.href,'wrapped')});
 window.addEventListener('pageshow',e=>{if(e.persisted){busy=false;clearInterval(greetingTimer);clearTimeout(revealTimer);overlay?.remove()}});
})();