// Placar recebido do programa do PES: cartão da página inicial e página /placar.
(()=>{
const pagina=document.getElementById('pes-pagina'),antes=document.getElementById('aovivo-bloco');
const caixa=pagina||document.createElement('div');
if(!pagina){if(!antes)return;antes.before(caixa);}
if(!document.querySelector('link[href="/aovivo/aovivo.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href='/aovivo/aovivo.css';document.head.append(l);}
const limpo=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const nomes={'rd congo':'cd',inglaterra:'gb-eng',escocia:'gb-sct','pais de gales':'gb-wls','irlanda do norte':'gb-nir','republica tcheca':'cz',holanda:'nl',eua:'us','coreia do sul':'kr','coreia do norte':'kp','costa do marfim':'ci',bosnia:'ba',turquia:'tr'};
const dn=new Intl.DisplayNames(['pt-BR'],{type:'region'});
for(const x of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')for(const y of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){const c=x+y,n=dn.of(c);if(n&&n!==c&&!nomes[limpo(n)])nomes[limpo(n)]=c.toLowerCase();}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
function time(n){const d=el('div','av-time'),c=nomes[limpo(n)];if(c){const i=el('img');i.src=`https://flagcdn.com/${c}.svg`;i.alt='';i.loading='lazy';d.append(i);}d.append(el('b',null,n));return d;}
const ESTADO={ao_vivo:'● AO VIVO',pausado:'PAUSADO',jogo_parado:'JOGO SEM RESPONDER',sem_sinal:'SEM SINAL DO PC',encerrado:'ENCERRADO'};
const PERIODO={1:'1º tempo',2:'2º tempo',3:'1º tempo da prorrogação',4:'2º tempo da prorrogação',5:'Pênaltis'};
const LANCE={gol:'⚽',penalti_gol:'⚽ (pênalti)',gol_contra:'⚽ (contra)',penalti_erro:'❌ Pênalti perdido',amarelo:'🟨',vermelho:'🟥'};
const dois=n=>String(n??0).padStart(2,'0');
let anterior=null,historicoHora=0;
function competencia(p){return p.competicao||'Amistoso';}
function tipoVisual(p){return p.tipo_torneio==='copa'?'copa':p.tipo_torneio==='outro'?'personalizado':'amistoso';}
function historico(partidas){
  const area=el('section','av-historico'),head=el('div','av-hist-head');head.append(el('span','av-hist-kicker','HISTÓRICO'),el('h2',null,'Partidas ao vivo'));
  const lista=el('div','av-hist-list');
  if(!partidas?.length)lista.append(el('p','av-hist-empty','As partidas encerradas pelo programa aparecerão aqui.'));
  for(const j of (partidas||[]).slice(0,30)){
    const item=el('article','av-hist-item'),times=el('div','av-hist-times'),meta=el('div','av-hist-meta');
    times.append(el('strong',null,`${j.mandante?.nome||'Seleção'}  ${j.gols_mandante??0} x ${j.gols_visitante??0}  ${j.visitante?.nome||'Seleção'}`));
    const data=new Date(j.fim_em||j.recebido||Date.now());
    meta.append(el('span',null,competencia(j)),el('span',null,data.toLocaleDateString('pt-BR')));
    if(j.fase)meta.append(el('span',null,j.fase));
    item.append(times,meta);lista.append(item);
  }
  area.append(head,lista);return area;
}
function desenhar(p,partidas){
  if(!p){caixa.replaceChildren(...(pagina?[el('p','av-ver','Nenhuma partida do PES agora. Ela aparece aqui sozinha.')]:[]));if(pagina)caixa.append(historico(partidas));return;}
  const c=el('div','av-placar'),m=el('div','av-meio'),fim=p.estado==='encerrado';
  const placar=[p.gols_mandante??0,p.gols_visitante??0],mudou=anterior?.id===p.id_partida&&anterior.score&&placar[0]+placar[1]>anterior.score[0]+anterior.score[1];
  const qualLado=mudou&&placar[0]>anterior.score[0]?'mandante':mudou&&placar[1]>anterior.score[1]?'visitante':'';
  if(qualLado)c.classList.add(`av-gol-${qualLado}`);
  m.append(el('small',fim?'av-fim':'av-vivo',ESTADO[p.estado]||'AO VIVO'));
  m.append(el('strong',mudou?'av-score av-score-gol':'av-score',`${placar[0]} x ${placar[1]}`));
  if(!fim)m.append(el('small','av-clock',`${dois(p.minuto)}:${dois(p.segundo)}${p.acrescimo?` +${p.acrescimo}`:''}`),el('small','av-periodo',PERIODO[p.periodo]||''));
  if(p.penaltis_mandante||p.penaltis_visitante)m.append(el('small','av-penaltis',`Pênaltis ${p.penaltis_mandante} x ${p.penaltis_visitante}`));
  c.append(time(p.mandante.nome),m,time(p.visitante.nome));
  const lances=el('div','am-gols');
  for(const lado of ['mandante','visitante']){
    // Gol contra é registrado pelo time que chutou e entra no placar do adversário.
    const meus=(p.eventos||[]).filter(e=>e.tipo==='gol_contra'?e.lado!==lado:e.lado===lado);
    lances.append(el('div',null,meus.map(e=>`${LANCE[e.tipo]||'⚽'} ${e.jogador||''} ${e.minuto??0}'`).join('\n')));
  }
  const cartao=el(pagina?'div':'a',`av-cartao av-torneio-${tipoVisual(p)}`);if(!pagina)cartao.href='/placar';
  const tag=el('span','av-comp',competencia(p));if(p.fase)tag.append(el('small',null,p.fase));
  cartao.append(tag,c,lances);caixa.replaceChildren(cartao);
  if(pagina){const jogadores=el('div','am-gols av-jogadores');for(const t of [p.mandante,p.visitante])jogadores.append(el('div',null,t.jogadores?.length?`Jogadores: ${t.nome}\n${t.jogadores.join('\n')}`:''));cartao.append(jogadores);if(partidas)caixa.append(historico(partidas));}
  anterior={id:p.id_partida,score:placar};
}
let tem=false,historicoLista=[];
async function atualizar(){
  if(!document.hidden){
    try{const r=await fetch('/api/placar',{cache:'no-store'});if(r.ok){const d=await r.json();tem=!!d.partida;let partidas;
      if(pagina&&Date.now()-historicoHora>20000){const h=await fetch('/api/placar/historico',{cache:'no-store'});if(h.ok){historicoLista=(await h.json()).partidas||[];historicoHora=Date.now();}}
      desenhar(d.partida,pagina?historicoLista:undefined);
    }}catch{/* tenta de novo na próxima volta */}
  }
  setTimeout(atualizar,tem?3000:10000);
}
atualizar();
})();
