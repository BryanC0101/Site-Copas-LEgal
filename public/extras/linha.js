(async()=>{
const raiz=document.querySelector('#tempo');if(!raiz)return;
const [d,r]=await Promise.all([get('/api/extras'),get('/api/ranking')]);
const igual=(a,b)=>!!a&&!!b&&a.trim().toLowerCase()===b.trim().toLowerCase();
let E=(d.edicoes||[]).filter(e=>!/^s/i.test(e.oculta||''));
const previa=location.search.includes('previa');
if(previa)try{E=[JSON.parse(localStorage.getItem('previa'))]}catch{}
if(!E.length){raiz.append(el('p','vazio','Cadastre a primeira Copa no ADMIN.'));return}
const bandeira=n=>(r.selecoes||[]).find(s=>igual(s.nome,n))?.bandeira||E.find(e=>igual(e.campea,n)&&e.foto)?.foto;
const img=(src,c,alt='')=>{if(!src)return el('span',c+' semfoto',alt.slice(0,1)||'?');const i=el('img',c);i.src=src;i.alt=alt;i.loading='lazy';return i};
const bt=(c,t,f,rotulo)=>{const b=el('button',c,t);b.type='button';b.onclick=f;if(rotulo)b.setAttribute('aria-label',rotulo);return b};
const palco=el('section','palco'),trilho=el('div','trilho');
const nos=E.map((e,i)=>{const b=bt('no'+(/^s/i.test(e.destaque||'')||i===E.length-1?' grande':''),null,()=>{if(!arrastou)abrir(i)});
b.append(el('strong','',e.nome||'Copa'),el('small','',e.ano||''),img('/images/copadomundo.png','taca'),img(e.foto||bandeira(e.campea),'band',e.campea),el('span','',e.campea||'A definir'));trilho.append(b);return b});
const passo=p=>trilho.scrollBy({left:p*trilho.clientWidth*.6,behavior:'smooth'});
palco.append(bt('seta','‹',()=>passo(-1),'Edições anteriores'),trilho,bt('seta dir','›',()=>passo(1),'Próximas edições'));
for(let n=0;n<18;n++){const p=el('i','po');p.style.cssText=`left:${n*37%100}%;top:${n*53%100}%;animation-delay:-${n%7}s`;palco.append(p)}
raiz.append(palco);
let x0=null,s0=0,arrastou=false;
trilho.onpointerdown=ev=>{arrastou=false;if(ev.pointerType==='mouse'){x0=ev.clientX;s0=trilho.scrollLeft}};
addEventListener('pointermove',ev=>{if(x0===null)return;const dx=ev.clientX-x0;if(Math.abs(dx)>6)arrastou=true;trilho.scrollLeft=s0-dx});
addEventListener('pointerup',()=>x0=null);
trilho.addEventListener('wheel',ev=>{if(Math.abs(ev.deltaY)<=Math.abs(ev.deltaX))return;const m=trilho.scrollWidth-trilho.clientWidth;if(ev.deltaY>0?trilho.scrollLeft<m-1:trilho.scrollLeft>0){ev.preventDefault();trilho.scrollLeft+=ev.deltaY}},{passive:false});
const dlg=el('dialog','final');document.body.append(dlg);let atual=0;
const pessoa=n=>[...(d.jogadores||[]),...(d.tecnicos||[])].find(p=>igual(p.nome,n));
function abrir(i){atual=(i+E.length)%E.length;const e=E[atual];
nos.forEach((n,k)=>n.classList.toggle('ativo',k===atual));nos[atual].scrollIntoView({inline:'center',block:'nearest'});
const time=(n,f,c)=>{const t=el('div','time '+c);t.append(img(f||bandeira(n),'band',n),el('b','',n||'A definir'),el('small','',c==='ouro'?'Campeã':'Vice'));return t};
const placar=el('div','placar');placar.append(time(e.campea,e.foto,'ouro'),el('strong','',(e.placar||'?').split('(')[0]),time(e.vice,e.bandeiraVice,''));
const c=el('div','folha');c.append(bt('fechar','×',()=>dlg.close(),'Fechar'),img(e.taca||'/images/copadomundo.png','trofeu','Troféu'),el('h2','',e.nome||'Copa'),el('p','quando',[e.ano,e.data,e.estadio].filter(Boolean).join(', ')),placar);
const nota=(e.placar||'').match(/\((.*)\)/);if(nota)c.append(el('p','quando',nota[1]));
if(e.historia)c.append(el('p','historia',e.historia));
const P=[...(e.premios||[])];
for(const[k,cat]of[['artilheiro','Artilheiro'],['craque','Melhor jogador']])if(e[k]&&!P.some(p=>igual(p.categoria,cat)))P.push({categoria:cat,nome:e[k]});
if(P.length){const g=el('div','premios');P.forEach((p,k)=>{const q=pessoa(p.nome),a=el('article'),pais=p.pais||q?.nacionalidade;a.style.animationDelay=k*90+'ms';
a.append(img(p.foto||q?.foto,'rosto',p.nome),el('em','',p.categoria),el('b','',p.nome));
const l=el('p');if(bandeira(pais))l.append(img(bandeira(pais),'mini',pais));l.append([pais,p.selecao&&'jogou por '+p.selecao].filter(Boolean).join(', '));a.append(l,el('p','',p.desc));
if((d.tecnicos||[]).some(t=>igual(t.nome,p.nome))){const h=el('a','','Ver técnicos');h.href='/extras/tecnicos.html';a.append(h)}g.append(a)});c.append(el('h3','','Heróis da Copa'),g)}
const F=(e.galeria||[]).filter(f=>f.foto);
if(F.length){const g=el('div','galeria');F.forEach(f=>{const b=bt('',null,()=>{const z=el('dialog','zoom');z.append(img(f.foto,'',f.legenda),el('b','',f.legenda),el('p','',f.desc));z.onclick=()=>z.close();z.onclose=()=>z.remove();document.body.append(z);z.showModal()});b.append(img(f.foto,'',f.legenda),el('span','',f.legenda));g.append(b)});c.append(el('h3','','Momentos históricos'),g)}
const nav=el('div','nav');nav.append(bt('','Edição anterior',()=>abrir(atual-1)),bt('','Próxima edição',()=>abrir(atual+1)));if(E.length>1)c.append(nav);
dlg.replaceChildren(c);if(!dlg.open)dlg.showModal();dlg.scrollTop=0}
dlg.onkeydown=ev=>{if(ev.key==='ArrowLeft')abrir(atual-1);if(ev.key==='ArrowRight')abrir(atual+1)};
if(previa)abrir(0);
})();
