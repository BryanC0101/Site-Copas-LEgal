(()=>{
// Sábado e domingo: Copa do Mundo. Quarta: torneio continental. Para testar em outro dia: ?festa=copa ou ?festa=torneio
const dia=new Date(Date.now()-108e5).getUTCDay(),teste=new URLSearchParams(location.search).get('festa');
const modo=['copa','torneio'].includes(teste)?teste:dia%6===0?'copa':dia===3?'torneio':'';
if(!modo)return;
const copa=modo==='copa',raiz=document.documentElement;raiz.classList.add('tema-evento','festa-'+modo);
const folha=document.createElement('link');folha.rel='stylesheet';folha.href='/comum/semana.css';document.head.append(folha);
const layout=document.createElement('link');layout.rel='stylesheet';layout.href='/comum/evento-layout.css';document.head.append(layout);
const [c1,c2,fundo]=copa?['#ffd54a','#fff6c2','radial-gradient(ellipse at top,#0f7a44,#063323 45%,#020a14)']:['#c4b5fd','#fff','radial-gradient(ellipse at top,#5b21b6,#1e0b45 45%,#080414)'];
const css=document.createElement('style');css.textContent=`
html.tema-evento{background:${fundo} fixed!important}html.tema-evento body{background:transparent!important}
.fs{position:relative;overflow:hidden;text-align:center;padding:46px 12px 30px;color:#fff;font-family:system-ui,sans-serif;border-bottom:4px solid ${c1};background:radial-gradient(circle at 50% 120%,${c1}55,transparent 60%)}
.fs h2{margin:8px;font-size:clamp(28px,8vw,66px);line-height:1.05;letter-spacing:2px;background:linear-gradient(100deg,${c1} 30%,${c2} 50%,${c1} 70%);background-size:300%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fs-luz 3s linear infinite}
.fs .taca{display:inline-block;font-size:84px;filter:drop-shadow(0 0 24px ${c1});animation:fs-pula 1.8s ease-in-out infinite}
.fs .bandeirinhas{position:absolute;top:0;left:0;right:0;display:flex;justify-content:center}.fs .bandeirinhas i{width:34px;height:30px;flex:none;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;animation:fs-balanca 2s ease-in-out infinite alternate}
.fs .faixa{display:flex;width:max-content;gap:14px;margin-top:18px;animation:fs-corre 30s linear infinite}.fs .faixa img{width:48px;height:32px;object-fit:cover;border-radius:6px;box-shadow:0 3px 10px #0008}
.fs-p{position:fixed;pointer-events:none;z-index:1050;top:-16px;width:8px;height:14px;animation:fs-cai linear infinite}
.fs-f{position:fixed;pointer-events:none;z-index:1050;width:6px;height:6px;border-radius:50%;animation:fs-fogo 1.1s ease-out forwards}
html.tema-evento .av-placar,html.tema-evento .placar{border:3px solid transparent;background:linear-gradient(135deg,${copa?'#0b4d2c,#07192b':'#3b1680,#10082b'}) padding-box,linear-gradient(90deg,${c1},${c2},${c1},#b8860b,${c1}) border-box;background-size:100%,300%;animation:fs-borda 3s linear infinite;box-shadow:0 0 28px ${c1}77;color:#fff}
html.tema-evento .av-placar::before,html.tema-evento .placar::before{content:'${copa?'🏆 FIM DE SEMANA DE COPA 🏆':'⭐ NOITE DE TORNEIO ⭐'}';grid-column:1/-1;justify-self:center;font-weight:800;font-size:12px;letter-spacing:2px;color:${c1}}
html.tema-evento .av-meio strong,html.tema-evento .placar .num{color:${c1};text-shadow:0 0 18px ${c1}99}
html.tema-evento .av-time img,html.tema-evento .placar img{box-shadow:0 0 0 2px ${c1},0 0 18px ${c1}88;animation:fs-pula 2.4s ease-in-out infinite}
html.tema-evento #torcida{border:3px solid ${c1}}html.tema-evento #torcida h2::after{content:' ${copa?'🏆':'⭐'}'}html.tema-evento .tw-pop{border:2px solid ${c1}}html.tema-evento .tw-abrir{background:${c1};color:#1b1200;animation:fs-pulsa 1.6s infinite}
html.tema-evento #lateral section,html.tema-evento body main article,html.tema-evento .caixa-news{box-shadow:0 0 0 2px ${c1}99,0 0 26px ${c1}44;border-radius:14px}
@keyframes fs-luz{to{background-position:-300%}}@keyframes fs-pula{50%{transform:translateY(-9px) scale(1.06)}}@keyframes fs-balanca{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}@keyframes fs-corre{to{transform:translateX(-50%)}}@keyframes fs-cai{to{transform:translateY(106vh) rotate(760deg)}}@keyframes fs-fogo{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}@keyframes fs-borda{to{background-position:0 0,-300% 0}}@keyframes fs-pulsa{50%{box-shadow:0 0 0 10px transparent}0%{box-shadow:0 0 0 0 ${c1}}}
@media(prefers-reduced-motion:reduce){html.tema-evento *{animation:none!important}.fs-p,.fs-f{display:none}.fs h2{color:${c1}}}`;
document.head.append(css);
const cores=[c1,'#fff','#2ecc71','#e74c3c','#3498db'],el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
// Na quarta a página inicial já tem o banner do torneio.
if(copa||!document.getElementById('lateral')){
 const s=el('div','fs'),b=el('div','bandeirinhas'),faixa=el('div','faixa');
 for(let i=0;i<44;i++){const f=el('i');f.style.background=cores[i%5];f.style.animationDelay=-i*.15+'s';b.append(f);}
 const paises=copa?['br','ar','fr','de','es','it','gb-eng','pt','nl','uy','hu','mk','ec','jp','ma','mx']:['fr','es','gb-eng','pt','nl','de','br','ar','uy','jp','kr','ma','sn','hu','mk','ec'];
 [...paises,...paises].forEach(c=>{const i=el('img');i.src=`https://flagcdn.com/w80/${c}.png`;i.alt='';faixa.append(i);});
 s.append(b,el('div','taca',copa?'🏆':'⭐'),el('h2',null,copa?'COPA DO MUNDO':'QUARTA DE DECISÃO'),el('p',null,copa?'O planeta parou. É fim de semana de fazer história.':'Os continentes entram em campo. Vale taça!'),faixa);document.body.prepend(s);}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
for(let i=0;i<34;i++){const p=el('span','fs-p');p.style.cssText=`left:${Math.random()*100}vw;background:${cores[i%5]};animation-duration:${5+Math.random()*6}s;animation-delay:-${Math.random()*9}s`;document.body.append(p);}
// Fogos de artifício de tempos em tempos.
const fogos=()=>{if(document.hidden)return;const x=10+Math.random()*80,y=8+Math.random()*35,cor=cores[Math.floor(Math.random()*5)];
 for(let i=0;i<22;i++){const f=el('span','fs-f'),a=i/22*6.283,r=50+Math.random()*60;f.style.cssText=`left:${x}vw;top:${y}vh;background:${cor};box-shadow:0 0 8px ${cor};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r}px`;document.body.append(f);setTimeout(()=>f.remove(),1200);}};
fogos();setInterval(fogos,3500);
})();
