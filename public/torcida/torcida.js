(()=>{
const raiz=document.getElementById('torcida');if(!raiz)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const ler=()=>{try{return JSON.parse(localStorage.getItem('votos'))||{};}catch{return {};}};
const votos=ler(),vistos=new Set(),fila=new Map();let desvio=0,csrf,alvo='',primeira=true;
const feed=el('div','tw-feed'),aviso=el('p','tw-aviso','Carregando…'),pops=el('div','tw-pops');pops.setAttribute('aria-hidden','true');
raiz.append(el('h2',null,'Twitter das Copas'),aviso,feed);document.body.append(pops);
// Caixa flutuante: fechar só esconde; as mensagens continuam ali.
const abrir=el('button','tw-abrir','💬 Twitter das Copas'),fechar=el('button','tw-fechar','✕');abrir.type=fechar.type='button';fechar.setAttribute('aria-label','Fechar');
function alternar(sim){raiz.classList.toggle('aberto',sim);abrir.hidden=sim;pops.hidden=sim;}
abrir.onclick=()=>alternar(true);fechar.onclick=()=>alternar(false);document.body.append(raiz,abrir);raiz.prepend(fechar);
const agora=()=>Date.now()+desvio;
const idade=t=>{const m=Math.floor((agora()-t)/60000);return m<1?'agora':m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' d';};
const BICHOS=['🐶','🐱','🦊','🐸','🐵','🐔','🦆','🐴','🦄','🐢','🐙','🦖','🐧','🐼','🦜','🐊','🌵','🍕','⚽','🤖','👽','🎃','🍉','🧉'];
function cabeca(p){const h=el('div','tw-cab'),n=[...p.arroba].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),f=el('i','tw-foto',BICHOS[n%BICHOS.length]);f.style.background=`hsl(${n%360} 65% 78%)`;f.setAttribute('aria-hidden','true');h.append(f,el('b',null,p.autor),el('span',null,' @'+p.arroba));return h;}
// Curtidas sobem aos poucos até o alvo de cada post.
const curtidas=p=>Math.floor((p.curtidas||0)*(1-Math.exp(-Math.max(0,agora()-p.t)/900000)));
const vivos=new Set();
function botaoCurtir(p){const b=el('button');let on=false;const f=()=>b.textContent=(on?'♥ ':'♡ ')+(curtidas(p)+on);b.onclick=()=>{on=!on;f();};f();vivos.add({n:b,f});return b;}
function cartao(p){const a=el('article','tw-post lado-'+p.lado),h=cabeca(p),q=el('time',null,' · '+idade(p.t));q.dataset.t=p.t;h.append(q);a.append(h,el('p',null,p.texto));
 if(p.enquete)a.append(enquete(p));
 const barra=el('div','tw-barra'),r=el('div','tw-respostas'),ver=el('button');r.hidden=p.arroba!=='voce';ver.onclick=()=>r.hidden=!r.hidden;barra.append(botaoCurtir(p),ver);
 const falta=[...p.respostas];const f=()=>{while(falta.length&&!(falta[0].t>agora())){const x=falta.shift(),d=el('div');d.append(cabeca(x),el('p',null,(x.para?'@'+x.para+' ':'')+x.texto));if(x.t)d.append(botaoCurtir(x));r.append(d);}const n=r.children.length;ver.textContent='💬 '+n;ver.hidden=!n;};f();vivos.add({n:ver,f});
 if(csrf){const b=el('button',null,'↩ Responder');b.onclick=()=>{alvo=p.texto;info.textContent='Respondendo: '+p.texto.slice(0,50)+'…';campo.focus();};barra.append(b);}
 a.append(barra,r);return a;}
setInterval(()=>vivos.forEach(v=>v.n.isConnected?v.f():vivos.delete(v)),4000);
function popup(p){const d=el('div','tw-pop lado-'+p.lado);d.append(cabeca(p),el('p',null,p.texto));d.onclick=()=>{d.remove();alternar(true);};pops.append(d);
 while(pops.children.length>2)pops.firstChild.remove();setTimeout(()=>d.remove(),7000);}
function entrar(p,anima){if(vistos.has(p.id))return;vistos.add(p.id);const c=cartao(p);if(anima){c.classList.add('novo');popup(p);}feed.prepend(c);while(feed.children.length>60)feed.lastChild.remove();}
function soltar(){const prontos=[...fila.values()].filter(p=>p.t<=agora()).sort((a,b)=>a.t-b.t);prontos.forEach(p=>fila.delete(p.id));
 (primeira?prontos.slice(-30):prontos).forEach(p=>entrar(p,!primeira&&!document.hidden&&agora()-p.t<30000));
 if(feed.children.length){primeira=false;aviso.textContent='';}}
async function buscar(){if(document.hidden)return;try{const d=await (await fetch('/api/torcida/feed')).json();desvio=d.agora-Date.now();d.posts.forEach(p=>{if(!vistos.has(p.id))fila.set(p.id,p);});soltar();if(!feed.children.length)aviso.textContent='A torcida está chegando…';}catch{aviso.textContent='Não foi possível carregar os comentários.';}}
const caixa=el('div','tw-compor'),campo=el('textarea'),ops=el('input'),enviar=el('button',null,'Publicar'),info=el('small');
campo.placeholder='Comente ou pergunte algo à torcida';ops.placeholder='Enquete (opcional): opções separadas por ;';
enviar.onclick=async()=>{if(!campo.value.trim())return;enviar.disabled=true;info.textContent='Enviando…';
 try{const r=await fetch('/api/admin/torcida',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({acao:'comentar',texto:campo.value,alvo,opcoes:ops.value.split(';')})});if(!r.ok)throw 0;entrar(await r.json(),true);campo.value=ops.value=alvo='';info.textContent='';}catch{info.textContent='Não deu para enviar. Tente de novo.';}enviar.disabled=false;};
fetch('/api/admin/status').then(r=>r.json()).then(s=>{if(s.logado){csrf=s.csrf;caixa.append(campo,ops,enviar,info);raiz.insertBefore(caixa,aviso);}}).catch(()=>{}).finally(()=>{buscar();setInterval(buscar,20000);setInterval(soltar,1000);setInterval(()=>feed.querySelectorAll('time').forEach(q=>q.textContent=' · '+idade(+q.dataset.t)),30000);});
})();
