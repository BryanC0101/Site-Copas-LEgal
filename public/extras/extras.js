const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const get=u=>fetch(u,{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({}));
const R={vencedor:'🏅 Conquistado por',idade:'Idade',nacionalidade:'Nacionalidade',selecao:'Seleção',copas:'Copas do Mundo',outrasCopas:'Outras copas',puskas:'Prêmios Puskás',artilheiro:'Artilheiro da Copa',bolas:'Bolas de Ouro',obs:''};
function card(i){const c=el('article','card');if(i.foto){const m=el('img');m.src=i.foto;m.alt=i.nome;c.append(m)}c.append(el('h2','',i.nome));
for(const k in R)if(i[k])c.append(el('p','',R[k]?R[k]+': '+i[k]:i[k]));return c}
(async()=>{const d=await get('/api/extras'),g=document.querySelector('[data-lista]');
if(g&&g.dataset.lista!=='jogadores'){const k=g.dataset.lista;let l=d[k];
g.replaceChildren(...(l||[]).map(card));if(!(l||[]).length)g.append(el('p','vazio','Nada cadastrado ainda. Adicione pela página de ADMIN.'))}
const m=document.querySelector('.images-moments');
if(m&&d.momentos&&d.momentos.length)m.replaceChildren(...d.momentos.map(i=>{const b=el('figure','imagem-moment'),f=el('img','show');f.src=i.foto;f.alt=i.nome;b.append(f);if(i.nome)b.append(el('figcaption','',i.nome));return b}));
const t=document.querySelector('.tabela');
if(t&&d.ranking&&d.ranking.length){const s=el('section','outros');s.append(el('h2','','Outros títulos'));
for(const p of new Set(d.ranking.map(r=>r.pais))){const c=el('article','card');c.append(el('h2','',p));d.ranking.filter(r=>r.pais===p).forEach(r=>c.append(el('p','',r.trofeu+': '+(r.qtd||1))));s.append(c)}t.after(s)}
const b=document.querySelector('#hamburger');if(b&&document.body.dataset.pg)b.onclick=()=>document.querySelector('#menu').classList.toggle('ativo');})();

(async()=>{const tb=document.querySelector('#craques');if(!tb)return;const d=await get('/api/extras');
const l=d.jogadores||(await get('/api/estatisticas')).jogadores||[],s=document.querySelector('#ordem'),n=v=>parseInt(v)||0;
function draw(){const k=s.value;tb.replaceChildren(...[...l].sort((a,b)=>n(b[k])-n(a[k])).map((j,i)=>{const r=el('tr'),q=el('td','quem');
if(j.foto){const m=el('img');m.src=j.foto;m.alt='';q.append(m)}const t=el('div');t.append(el('b','',j.nome));
const x=['idade','puskas','artilheiro','bolas','outrasCopas'].filter(c=>j[c]).map(c=>R[c]+': '+j[c]).join(', ');if(x)t.append(el('small','',x));q.append(t);
r.append(el('td','',i+1),q,el('td','',j.selecao));for(const c of ['gols','assistencias','copas'])r.append(el('td',(c===k?'foco ':'')+(c==='copas'&&n(j[c])?'trofeus':''),(c==='copas'&&n(j[c])?'🏆 ':'')+n(j[c])));return r}))}
s.onchange=draw;draw()})();
addEventListener('click',e=>{const t=e.target.closest('.cups img,.trofeus,.hall .card');if(!t)return;t.classList.add('brilha');setTimeout(()=>t.classList.remove('brilha'),1600)});
(async()=>{const h=document.querySelector('.stock-ticker');if(!h)return;const c=await get('/api/config'),r=await get('/api/ranking');
const f=c.bandeira||h.querySelector('img').getAttribute('src'),nome=(r.selecoes||[]).find(x=>x.bandeira===f)?.nome||(/Macedonia/.test(f)?'Macedônia do Norte':'');
const b=el('section','festa'),i=el('img');i.src=f;i.alt='';const t=el('div');t.append(el('p','','Campeã do mundo'),el('h2','',nome||'Parabéns!'));
const cup=el('img','taca');cup.src='/images/copadomundo.png';cup.alt='Taça';b.append(i,t,cup);
for(let n=0;n<45;n++){const p=el('span','confete');p.style.cssText=`left:${n*37%100}%;background:hsl(${n*47},90%,60%);animation-delay:${-(n%9)*.6}s;animation-duration:${4+n%4}s`;b.append(p)}h.after(b)})();
