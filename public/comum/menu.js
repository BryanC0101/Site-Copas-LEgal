(()=>{
// Para criar uma opção nova no menu, acrescente uma linha aqui.
const itens=[['Início','/'],['Notícias','/noticias/portalnews.html'],['Notícias da temporada','/temporada/temporada.html'],['Calendário','/aovivo/calendario.html'],['Artilharia e seleção','/aovivo/semana.html'],['Copa do Mundo','/mundial/mundial.html'],['Amistosos','/aovivo/historico.html'],['Torneios continentais','/torneios/torneios.html'],['Ranking','/Ranking/ranking.html'],['Estatísticas','/Estatisticas/estatisticas.html'],['Técnicos','/extras/tecnicos.html'],['Troféus','/extras/trofeus.html'],['Copas','/extras/copas.html']];
const css=document.createElement('style');css.textContent='nav .menu,nav .hamburger,main>nav{display:none!important}.mh-b{position:fixed;top:12px;right:12px;z-index:1100;font-size:24px;border:0;border-radius:10px;padding:4px 12px;background:#111;color:#fff;cursor:pointer}.mh-m{position:fixed;top:0;right:0;bottom:0;z-index:1099;width:min(280px,80vw);background:#111;padding:70px 20px;overflow-y:auto}.mh-m[hidden]{display:none}.mh-m a{display:block;color:#fff;text-decoration:none;padding:12px 0;border-bottom:1px solid #333;font:16px system-ui,sans-serif}';
const b=document.createElement('button'),m=document.createElement('div');b.className='mh-b';b.textContent='☰';b.type='button';b.setAttribute('aria-label','Menu');b.setAttribute('aria-expanded','false');m.className='mh-m';m.hidden=true;
for(const [n,u] of itens){const a=document.createElement('a');a.textContent=n;a.href=u;m.append(a);}
const abrir=v=>{m.hidden=!v;b.textContent=v?'✕':'☰';b.setAttribute('aria-expanded',v);};
b.onclick=()=>abrir(m.hidden);m.onclick=()=>abrir(false);addEventListener('keydown',e=>e.key==='Escape'&&abrir(false));
document.head.append(css);document.body.append(b,m);
// Visual especial de Copa (fim de semana) e de torneio (quarta).
const f=document.createElement('script');f.src='/comum/festa.js';document.body.append(f);
})();
