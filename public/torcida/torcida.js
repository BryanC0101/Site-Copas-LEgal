(()=>{
const raiz=document.getElementById('torcida');if(!raiz)return;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
const ler=()=>{try{return JSON.parse(localStorage.getItem('votos'))||{};}catch{return {};}};
const votos=ler(),vistos=new Set(),fila=new Map();let desvio=0,csrf,alvo='',primeira=true;
const feed=el('div','tw-feed'),aviso=el('p','tw-aviso','Carregando…'),pops=el('div','tw-pops');pops.setAttribute('aria-hidden','true');
const topo=el('div','tw-topo'),alta=el('div','tw-alta');topo.append(el('h2',null,'Twitter das Copas'),el('small',null,'Em alta na torcida · toque para filtrar'),alta);
raiz.append(topo,aviso,feed);
// Assuntos mais falados, contados nos próprios comentários.
const ASSUNTOS=[['⚽ Gols','\\bgo+l'],['Johnny Schorros','johnny|schorr'],['Esqueleto','esqueleto'],['Cláudio','claudio|goodbarras|good barras'],['Everto','everto|camargo'],['Mascarado','mascarad'],['Fedo','fedo|scafaldi'],['Andrey','andrey|djangov'],['🏆 Copa do Mundo','copa do mundo|mundial|hexa'],['Eurocopa','eurocopa|\\beuro\\b'],['Copa América','copa america'],['Pênalti','penalt|penalidade'],['Arbitragem','\\bvar\\b|juiz|arbitr'],['Amistosos','amistoso'],['Cartões','cartao|expuls|amarelo|vermelho']];
const limpo=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();let filtro=null,times=[];
const textoDe=p=>limpo([p.texto,...p.respostas.filter(r=>!(r.t>agora())).map(r=>r.texto)].join(' '));
const mostrados=new Map();
function assuntos(){const posts=[...mostrados.values()].map(x=>textoDe(x.p)),tags=new Set(posts.flatMap(x=>x.match(/#[a-z0-9_]{3,}/g)||[]));
 const lista=[...ASSUNTOS,...times.map(n=>[n,limpo(n)]),...[...tags].map(x=>[x,x+'\\b'])].map(([nome,re])=>{const r=new RegExp(re);return{nome,r,n:posts.filter(x=>r.test(x)).length};}).filter(x=>x.n).sort((a,b)=>b.n-a.n).slice(0,8);
 if(filtro&&!lista.some(x=>x.nome===filtro.nome))lista.push({...filtro,n:posts.filter(x=>filtro.r.test(x)).length});
 const chip=(nome,n,on,fn)=>{const b=el('button',on?'on':'',nome);b.type='button';b.setAttribute('aria-pressed',on);if(n!=null)b.append(el('span',null,n));b.onclick=fn;return b;};
 alta.replaceChildren(chip('Tudo',null,!filtro,()=>filtrar(null)),...lista.map(x=>chip(x.nome,x.n,filtro?.nome===x.nome,()=>filtrar(x))));}
function aplicar(){for(const x of mostrados.values())x.n.hidden=!!filtro&&!filtro.r.test(textoDe(x.p));}
function filtrar(x){filtro=x;aplicar();assuntos();raiz.scrollTo({top:0,behavior:'smooth'});}
setInterval(()=>{assuntos();aplicar();},8000);
fetch('/api/amistosos').then(r=>r.json()).then(d=>times=[...new Set(d.hoje.flatMap(j=>[j.a,j.b]))]).catch(()=>{});document.body.append(pops);
// Caixa flutuante: fechar só esconde; as mensagens continuam ali.
const abrir=el('button','tw-abrir','💬 Twitter das Copas'),fechar=el('button','tw-fechar','✕');abrir.type=fechar.type='button';fechar.setAttribute('aria-label','Fechar');
function alternar(sim){raiz.classList.toggle('aberto',sim);abrir.hidden=sim;pops.hidden=sim;}
abrir.onclick=()=>alternar(true);fechar.onclick=()=>alternar(false);document.body.append(raiz,abrir);raiz.prepend(fechar);
const agora=()=>Date.now()+desvio;
const idade=t=>{const m=Math.floor((agora()-t)/60000);return m<1?'agora':m<60?m+' min':m<1440?Math.floor(m/60)+' h':Math.floor(m/1440)+' d';};
const BICHOS=['🐶','🐱','🦊','🐸','🐵','🐔','🦆','🐴','🦄','🐢','🐙','🦖','🐧','🐼','🦜','🐊','🌵','🍕','⚽','🤖','👽','🎃','🍉','🧉'];
const foto=p=>{const n=[...p.arroba].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),f=el('i','tw-foto',BICHOS[n%BICHOS.length]);f.style.background=`hsl(${n%360} 65% 78%)`;f.setAttribute('aria-hidden','true');return f;};
function cabeca(p){const h=el('div','tw-cab');h.append(el('b',null,p.autor),el('span',null,'@'+p.arroba));return h;}
const D={resp:'M4 12a8 7 0 1 1 4 6l-4 2 1-4a7 7 0 0 1-1-4z',re:'M5 9l3-3 3 3M8 6v9a3 3 0 0 0 3 3h3M19 15l-3 3-3-3M16 18V9a3 3 0 0 0-3-3h-3',like:'M12 20S4 15 4 9.500A4 4 0 0 1 12 7a4 4 0 0 1 8 2.500C20 15 12 20 12 20z',envio:'M12 15V4M8 8l4-4 4 4M5 14v5h14v-5'};
function acao(tipo,rotulo){const b=el('button','tw-a '+tipo);b.type='button';b.setAttribute('aria-label',rotulo);b.innerHTML=`<i><svg viewBox="0 0 24 24"><path d="${D[tipo]}"/></svg></i>`;b.n=el('span');b.append(b.n);return b;}
// Curtidas sobem aos poucos até o alvo de cada post.
const curtidas=p=>Math.floor((p.curtidas||0)*(1-Math.exp(-Math.max(0,agora()-p.t)/900000)));
const vivos=new Set();
function botaoCurtir(p){const b=acao('like','Curtir');let on=false;const f=()=>b.n.textContent=curtidas(p)+on||'';b.onclick=()=>{on=!on;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);f();};f();vivos.add({n:b,f});return b;}
function coluna(p,extra){const c=el('div','tw-col'),h=cabeca(p);if(extra)h.append(extra);c.append(h);return c;}
function selecionarResposta(p,indice,alvoTexto,autor){alvo={id:p.id,indice};info.textContent='Respondendo a @'+autor+': '+alvoTexto.slice(0,65);campo.focus();}
function cartao(p){const a=el('article','tw-post lado-'+p.lado),q=el('time',null,'· '+idade(p.t));q.dataset.t=p.t;const c=coluna(p,q);a.append(foto(p),c);if(p.respondendo)c.append(el('small',null,'Respondendo a @'+p.respondendo.arroba));c.append(el('p',null,p.texto));
 if(p.enquete)c.append(enquete(p));
 const barra=el('div','tw-barra'),r=el('div','tw-respostas'),ver=acao('resp','Ver respostas');r.hidden=p.arroba!=='voce';ver.onclick=()=>r.hidden=!r.hidden;
 const re=acao('re','Repostar'),env=acao('envio','Copiar texto');let meu=false;const fr=()=>re.n.textContent=Math.floor(curtidas(p)/7)+meu||'';re.onclick=()=>{meu=!meu;re.classList.toggle('on',meu);re.setAttribute('aria-pressed',meu);fr();};fr();vivos.add({n:re,f:fr});
 env.onclick=()=>navigator.clipboard?.writeText(`${p.texto} (@${p.arroba})`).then(()=>{env.n.textContent='copiado';setTimeout(()=>env.n.textContent='',1500);});
 barra.append(ver,re,botaoCurtir(p),env);
 const falta=p.respostas.map((x,indice)=>({x,indice}));const f=()=>{while(falta.length&&!(falta[0].x.t>agora())){const {x,indice}=falta.shift(),d=el('div','tw-resp'),k=coluna(x);d.append(foto(x),k);if(x.para)k.append(el('small',null,'Respondendo a @'+x.para));k.append(el('p',null,x.texto));if(x.t){const bar=el('div','tw-barra');bar.append(botaoCurtir(x));k.append(bar);}if(csrf){const b=el('button','tw-link','Responder');b.type='button';b.onclick=()=>selecionarResposta(p,indice,x.texto,x.arroba);k.append(b);}r.append(d);}ver.n.textContent=r.children.length||'';};f();vivos.add({n:ver,f});
 if(csrf){const b=el('button','tw-link','Responder');b.type='button';b.onclick=()=>selecionarResposta(p,null,p.texto,p.arroba);c.append(barra,b,r);}else c.append(barra,r);
 return a;}
setInterval(()=>vivos.forEach(v=>v.n.isConnected?v.f():vivos.delete(v)),4000);
function popup(p){const d=el('div','tw-pop lado-'+p.lado),c=coluna(p);c.append(el('p',null,p.texto));d.append(foto(p),c);d.onclick=()=>{d.remove();alternar(true);};pops.append(d);
 while(pops.children.length>2)pops.firstChild.remove();setTimeout(()=>d.remove(),7000);}
function entrar(p,anima){if(vistos.has(p.id))return;vistos.add(p.id);const c=cartao(p);if(anima){c.classList.add('novo');popup(p);}feed.prepend(c);mostrados.set(p.id,{p,n:c});while(feed.children.length>60){const u=feed.lastChild;for(const [k,v] of mostrados)if(v.n===u)mostrados.delete(k);u.remove();}}
function soltar(){const prontos=[...fila.values()].filter(p=>p.t<=agora()).sort((a,b)=>a.t-b.t);prontos.forEach(p=>fila.delete(p.id));
 (primeira?prontos.slice(-30):prontos).forEach(p=>entrar(p,!primeira&&!document.hidden&&agora()-p.t<30000));
 if(prontos.length){assuntos();aplicar();}if(feed.children.length){primeira=false;aviso.textContent='';}}
async function buscar(){if(document.hidden)return;try{const d=await (await fetch('/api/torcida/feed')).json();desvio=d.agora-Date.now();d.posts.forEach(p=>{if(!vistos.has(p.id))fila.set(p.id,p);});soltar();if(!feed.children.length)aviso.textContent='A torcida está chegando…';}catch{aviso.textContent='Não foi possível carregar os comentários.';}}
const caixa=el('div','tw-compor'),campo=el('textarea'),ops=el('input'),enviar=el('button',null,'Publicar'),info=el('small');
campo.placeholder='Comente ou pergunte algo à torcida';ops.placeholder='Enquete (opcional): opções separadas por ;';
enviar.onclick=async()=>{if(!campo.value.trim())return;enviar.disabled=true;info.textContent='Enviando…';
 try{const r=await fetch('/api/admin/torcida',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({acao:'comentar',texto:campo.value,alvoId:alvo?.id,alvoIndice:alvo?.indice,opcoes:ops.value.split(';')})});if(!r.ok)throw 0;entrar(await r.json(),true);campo.value=ops.value=alvo='';info.textContent='';}catch{info.textContent='Não deu para enviar. Tente de novo.';}enviar.disabled=false;};
fetch('/api/admin/status').then(r=>r.json()).then(s=>{if(s.logado){csrf=s.csrf;caixa.append(campo,ops,enviar,info);raiz.insertBefore(caixa,aviso);}}).catch(()=>{}).finally(()=>{buscar();setInterval(buscar,20000);setInterval(soltar,1000);setInterval(()=>feed.querySelectorAll('time').forEach(q=>q.textContent='· '+idade(+q.dataset.t)),30000);});
})();
