(async()=>{const d=await get('/api/extras'),st=d.jogadores?[]:(await get('/api/estatisticas')).jogadores||[];
const J=d.jogadores||st,T=d.tecnicos||[],num=v=>parseInt(v)||0,igual=(a,b)=>(a||'').trim().toLowerCase()===(b||'').trim().toLowerCase();
const tacas=n=>(d.trofeus||[]).filter(t=>igual(t.vencedor,n));
function perfil(p){if(!p)return;const g=el('dialog','perfil'),c=card(p),x=el('button','','Fechar');
for(const[k,n]of[['gols','Gols'],['assistencias','Assistências']])if(p[k])c.append(el('p','',n+': '+p[k]));
const e=el('div','estante');tacas(p.nome).forEach(t=>{const f=el('figure'),i=el('img');i.src=t.foto||'/images/copadomundo.png';i.alt=t.nome;f.append(i,el('figcaption','',t.nome));e.append(f)});
if(e.children.length)c.append(el('h3','','Estante de troféus'),e);x.onclick=()=>g.close();g.onclose=()=>g.remove();g.append(c,x);document.body.append(g);g.showModal()}
addEventListener('click',ev=>{const q=ev.target.closest('#craques .quem');if(q)perfil(J.find(j=>j.nome===q.querySelector('b').textContent));
const c=ev.target.closest('[data-lista=tecnicos] .card');if(c)perfil(T.find(t=>t.nome===c.querySelector('h2').textContent))});

const lt=document.querySelector('[data-lista=tecnicos]');
if(lt&&T.length){const F=d.confrontos||[];const res=n=>{let v=0,e=0,der=0;for(const f of F){const a=igual(f.tecnico1,n),b=igual(f.tecnico2,n);if(!a&&!b)continue;const s=(num(f.gols1)-num(f.gols2))*(a?1:-1);s>0?v++:s<0?der++:e++}return{v,e,der}};
const l=T.map(t=>({t,tit:Math.max(tacas(t.nome).length,num(t.copas)),...res(t.nome)})).sort((a,b)=>b.tit-a.tit||b.v-a.v);
const s=el('section','disputa');s.append(el('h2','','Disputa entre os técnicos'));const pod=el('div','podio');
l.slice(0,3).forEach((x,i)=>{const c=el('div','degrau p'+i);c.append(el('span','medalha',['👑','🥈','🥉'][i]),el('b','',x.t.nome),el('p','',x.tit+' título(s)'),el('small','',x.v+'V '+x.e+'E '+x.der+'D'));pod.append(c)});
const vs=el('div','vs'),a=el('select'),b=el('select'),r=el('strong');for(const sl of[a,b]){sl.setAttribute('aria-label','Técnico');T.forEach(t=>sl.add(new Option(t.nome)))}if(T[1])b.selectedIndex=1;
const calc=()=>{let x=0,y=0,z=0;for(const f of F){let g=num(f.gols1)-num(f.gols2);if(igual(f.tecnico2,a.value)&&igual(f.tecnico1,b.value))g=-g;else if(!(igual(f.tecnico1,a.value)&&igual(f.tecnico2,b.value)))continue;g>0?x++:g<0?y++:z++}r.textContent=x+' x '+y+' ('+z+' empates)'};
a.onchange=b.onchange=calc;calc();vs.append(a,r,b);s.append(pod,el('h3','','Frente a frente'),vs);lt.before(s)}

const tl=document.querySelector('#tempo');
if(tl){const rc=document.querySelector('#recordes');(d.recordes||[]).forEach(x=>{const c=el('article','card recorde');c.append(el('h2','',x.valor),el('b','',x.nome),el('p','',x.quem));rc.append(c)});if(!rc.children.length)rc.previousElementSibling.hidden=true}

const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(!calma){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visto');o.unobserve(e.target)}}));
document.querySelectorAll('.marco,.card,.caixa-news,.imagem-moment').forEach(n=>{n.classList.add('surge');o.observe(n)});
addEventListener('pointerdown',e=>{for(let i=0;i<7;i++){const s=el('span','faisca','✦');s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.style.setProperty('--x',Math.cos(i*.9)*45+'px');s.style.setProperty('--y',Math.sin(i*.9)*45+'px');document.body.append(s);setTimeout(()=>s.remove(),700)}})}})();
