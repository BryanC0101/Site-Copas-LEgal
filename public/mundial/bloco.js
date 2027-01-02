(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const principal=document.querySelector('.pagina');if(!principal)return;
const fds=[0,6].includes(new Date(Date.now()-108e5).getUTCDay())||new URLSearchParams(location.search).has('copa');
document.head.append(el('style',null,`.mb{display:block;position:relative;overflow:hidden;max-width:1000px;margin:18px auto;padding:34px 14px;border-radius:24px;text-align:center;text-decoration:none;color:#fff;font-family:system-ui,sans-serif;border:3px solid #ffd54a;background:linear-gradient(120deg,#7a0c3b,#1b1464,#006b54,#b8860b,#7a0c3b);background-size:400%;animation:mb-g 10s ease infinite;box-shadow:0 0 35px #ffd54a88}
.mb h2{margin:6px;font-size:clamp(28px,8vw,56px);letter-spacing:2px}.mb i{display:inline-block;font-style:normal;font-size:70px;animation:mb-p 1.8s ease-in-out infinite}.mb span{display:inline-block;margin-top:10px;background:#ffd54a;color:#2a1500;font-weight:800;border-radius:30px;padding:11px 26px}.mb:hover span{transform:scale(1.08)}
.mb::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,#fff5 50%,transparent 60%);transform:translateX(-100%);animation:mb-b 3.5s infinite}
#lateral a.mm{display:flex;gap:8px;align-items:center;padding:10px 12px;margin-bottom:14px;border-radius:12px;border:1px solid #d9b44a;background:#fffaf0;color:#6b4e00;font-weight:700;text-decoration:none}
@keyframes mb-g{50%{background-position:100%}}@keyframes mb-p{50%{transform:translateY(-10px) rotate(8deg)}}@keyframes mb-b{60%,100%{transform:translateX(100%)}}@media(prefers-reduced-motion:reduce){.mb,.mb i,.mb::after{animation:none}}`));
fetch('/api/mundial').then(r=>r.json()).then(d=>{const e=d.edicoes[0];
 if(fds){const a=el('a','mb');a.href='/mundial/mundial.html';a.append(el('i',null,'🏆'),el('h2',null,'COPA DO MUNDO'),el('p',null,e?.campeao?`${e.campeao} é campeão do mundo!`:'Grupos, 16-avos e o caminho até a taça'),el('span',null,'Entrar na Copa →'));(document.querySelector('.abas-casa')||document.getElementById('aovivo-bloco')||principal).before(a);}
 else if(d.edicoes.length){const a=el('a','mm');a.href='/mundial/mundial.html';a.append(el('span',null,'🏆'),el('span',null,`Copas do Mundo disputadas: ${d.edicoes.length}`));document.getElementById('lateral')?.append(a);}}).catch(()=>{});
})();
