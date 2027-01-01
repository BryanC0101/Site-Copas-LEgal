(()=>{
const s=document.createElement('style');s.textContent=`
body{background:radial-gradient(ellipse at top,#0f6b3a,#06241a 50%,#020b12) fixed!important}
.wc{position:relative;overflow:hidden;text-align:center;padding:38px 12px;color:#fff;font-family:system-ui,sans-serif;border-block:4px solid #ffd54a;background:repeating-linear-gradient(90deg,#0b7a3b 0 60px,#096a33 60px 120px)}
.wc h2{margin:6px;font-size:clamp(26px,7vw,58px);letter-spacing:2px;background:linear-gradient(90deg,#c9971c,#fff6c2,#ffd54a,#c9971c);background-size:300%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:wcb 4s linear infinite}
.wc i{display:inline-block;font-style:normal;font-size:56px;animation:wcp 1.6s ease-in-out infinite}.wc .bola{position:absolute;left:-60px;bottom:6px;font-size:34px;animation:wcr 9s linear infinite}
.wc-c{position:fixed;top:-14px;width:8px;height:14px;pointer-events:none;z-index:1050;animation:wcc linear infinite}
body .pagina>div,body main article{box-shadow:0 0 0 2px #ffd54a88,0 0 30px #ffd54a33;border-radius:12px}
@keyframes wcb{to{background-position:-300%}}@keyframes wcp{50%{transform:translateY(-12px) rotate(8deg) scale(1.12)}}@keyframes wcr{to{left:110%;transform:rotate(1440deg)}}@keyframes wcc{to{transform:translateY(105vh) rotate(720deg)}}
@media(prefers-reduced-motion:reduce){.wc *{animation:none!important}.wc h2{color:#ffd54a}.wc-c{display:none}}`;
const b=document.createElement('div');b.className='wc';b.innerHTML='<i>🏆</i><h2>FIM DE SEMANA DE COPA DO MUNDO</h2><p>O planeta parou. Só um vai levantar a taça.</p><span class="bola">⚽</span>';
document.head.append(s);document.body.prepend(b);
for(let i=0;i<28;i++){const c=document.createElement('span');c.className='wc-c';c.style.cssText=`left:${Math.random()*100}vw;background:${['#ffd54a','#fff','#2ecc71','#e74c3c','#3498db'][i%5]};animation-duration:${5+Math.random()*6}s;animation-delay:-${Math.random()*8}s`;document.body.append(c);}
})();
