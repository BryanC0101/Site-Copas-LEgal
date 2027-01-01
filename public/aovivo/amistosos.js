(()=>{
const {placar,el}=window.AoVivo,hist=document.getElementById('am-hist'),bloco=document.getElementById('aovivo-bloco');
const area=hist||el('div');if(!hist)bloco.after(area);
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
function cartao(j){const c=el('div','av-cartao'),p=placar({a:j.a,b:j.b,fim:j.status==='fim',placar:j.placar,eventos:[{min:String(j.min)}],competicao:'Amistoso',fase:j.tecnico}),m=p.querySelector('.av-meio');
 if(j.status==='agendado'){m.children[0].textContent='HOJE';m.children[0].className='';m.children[1].textContent=hora(j.inicio);}
 else if(hist)m.children[0].textContent=j.dia.split('-').reverse().join('/');
 c.append(p);if(j.status!=='agendado'){c.style.cursor='pointer';c.onclick=()=>location.href='/aovivo/partida.html?id='+j.id;}if(j.gols.length){const g=el('div','am-gols');for(const l of ['a','b'])g.append(el('div',null,j.gols.filter(x=>x.lado===l).map(x=>`⚽ ${x.nome} ${x.min}'`).join('\n')));c.append(g);}if(j.status!=='agendado'){const v=el('a','av-ver',j.status==='fim'?'Ver estatísticas e notas →':'● Acompanhar lance a lance →');v.href='/aovivo/partida.html?id='+j.id;c.append(v);}return c;}
async function buscar(){let espera=30000;if(!document.hidden)try{const d=await (await fetch('/api/amistosos')).json();
 const l=hist?d.historico:d.hoje;area.replaceChildren(...l.map(cartao));
 if(hist&&!l.length)area.textContent='Ainda não há amistosos encerrados.';
 if(!hist&&l.length){const a=el('a','av-ver','Ver histórico de amistosos →');a.href='/aovivo/historico.html';area.append(a);}
 if(d.hoje.some(j=>j.status==='ao_vivo'||(j.inicio>d.agora&&j.inicio-d.agora<30000)))espera=3000;
}catch{if(hist)area.textContent='Não foi possível carregar.';}setTimeout(buscar,espera);}
buscar();
})();
