(()=>{
const {placar,el}=window.AoVivo,hist=document.getElementById('am-hist'),bloco=document.getElementById('aovivo-bloco');
if(!document.querySelector('link[href="/comum/semana.css"]')){const l=el('link');l.rel='stylesheet';l.href='/comum/semana.css';document.head.append(l);}
const area=hist||el('div');if(!hist)bloco.after(area);
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
function cartao(j){const c=el('div','av-cartao'),p=placar({a:j.a,b:j.b,fim:j.status==='fim',placar:j.placar,eventos:[{min:String(j.min)}],competicao:'Amistoso',fase:j.tecnico}),m=p.querySelector('.av-meio');
 if(j.status==='agendado'){m.children[0].textContent='HOJE';m.children[0].className='';m.children[1].textContent=hora(j.inicio);}
 else if(hist)m.children[0].textContent=j.dia.split('-').reverse().join('/');
 c.append(p);if(j.status!=='agendado'){c.style.cursor='pointer';c.onclick=()=>location.href='/aovivo/partida.html?id='+j.id;}if(j.gols.length){const g=el('div','am-gols');for(const l of ['a','b'])g.append(el('div',null,j.gols.filter(x=>x.lado===l).map(x=>`⚽ ${x.nome} ${x.min}'`).join('\n')));c.append(g);}if(j.status!=='agendado'){const v=el('a','av-ver',j.status==='fim'?'Ver estatísticas e notas →':'● Acompanhar lance a lance →');v.href='/aovivo/partida.html?id='+j.id;c.append(v);}return c;}
function botaoCalendario(pequeno){const a=el('a','bt-cal'+(pequeno?' mini':''));a.href='/aovivo/historico.html';const t=el('span','bt-t');t.append(el('b',null,pequeno?'Calendário de jogos':'Histórico e calendário'),el('small',null,'Resultados e próximos amistosos'));const i=el('span','bt-i','📅');i.setAttribute('aria-hidden','true');a.append(i,t,el('span','bt-s','→'));return a;}
// Encerrados ficam pequenos na lateral, só com bandeiras e placar.
let quadro;
async function encerrados(hoje){
 const lado=document.getElementById('lateral');if(!lado)return;
 let m=null;try{m=(await (await fetch('/api/aovivo')).json()).jogo;}catch{}
 const itens=hoje.filter(j=>j.status==='fim').map(j=>({...j,url:'/aovivo/partida.html?id='+j.id}));
 if(m?.fim&&Date.now()-m.fim<864e5)itens.unshift({a:m.a,b:m.b,placar:m.placar,url:'/aovivo/jogo.html'});
 if(!quadro){quadro=el('section');quadro.id='fim';lado.prepend(quadro);document.head.append(el('style',null,'#fim h2{margin:0 0 8px}#fim .g{display:grid;grid-template-columns:1fr 1fr;gap:8px}#lateral #fim .m{display:flex;align-items:center;justify-content:center;gap:8px;border:1px solid #e3e8f0;border-radius:12px;padding:8px 4px;background:linear-gradient(180deg,#fff,#f4f7fb);transition:transform .2s,box-shadow .2s}#lateral #fim .m:hover{transform:translateY(-2px);box-shadow:0 5px 14px #0002}#fim img{width:28px;height:19px;object-fit:cover;border-radius:4px;box-shadow:0 1px 4px #0004}#fim b{white-space:nowrap}'));}
 const time=n=>{const u=window.AoVivo.bandeira(n);if(!u)return el('small',null,n.slice(0,3).toUpperCase());const i=el('img');i.src=u;i.alt=i.title=n;return i;};
 const g=el('div','g');itens.forEach(j=>{const a=el('a','m');a.href=j.url;a.title=`${j.a} ${j.placar[0]} x ${j.placar[1]} ${j.b}`;a.setAttribute('aria-label',a.title);a.append(time(j.a),el('b',null,`${j.placar[0]} x ${j.placar[1]}`),time(j.b));g.append(a);});
 const h=botaoCalendario(true);
 quadro.replaceChildren(el('h2',null,'Encerrados'),g,h);quadro.hidden=!itens.length;
}
async function buscar(){let espera=30000;if(!document.hidden)try{const d=await (await fetch('/api/amistosos')).json();
 const l=hist?d.historico:d.hoje;area.replaceChildren(...l.filter(j=>hist||j.status!=='fim').map(cartao));if(!hist)await encerrados(d.hoje);
 if(hist&&!l.length)area.textContent='Ainda não há amistosos encerrados.';
 if(!hist&&l.some(j=>j.status!=='fim')){area.append(botaoCalendario());}
 if(d.hoje.some(j=>j.status==='ao_vivo'||(j.inicio>d.agora&&j.inicio-d.agora<30000)))espera=3000;
}catch{if(hist)area.textContent='Não foi possível carregar.';}setTimeout(buscar,espera);}
buscar();
})();
