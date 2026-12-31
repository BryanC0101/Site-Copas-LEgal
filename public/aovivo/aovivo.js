(()=>{
// Bandeiras pelo nome: o navegador traduz código ISO para português; a imagem vem do flagcdn.com.
const limpo=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const nomes={inglaterra:'gb-eng',escocia:'gb-sct','pais de gales':'gb-wls','irlanda do norte':'gb-nir','republica tcheca':'cz',holanda:'nl',eua:'us','coreia do sul':'kr','coreia do norte':'kp','costa do marfim':'ci',bosnia:'ba',turquia:'tr',myanmar:'mm',congo:'cg',palestina:'ps',kosovo:'xk'};
const dn=new Intl.DisplayNames(['pt-BR'],{type:'region'}),L='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
for(const x of L)for(const y of L){const c=x+y,n=dn.of(c);if(n&&n!==c&&!nomes[limpo(n)])nomes[limpo(n)]=c.toLowerCase();}
const bandeira=n=>nomes[limpo(n)]?`https://flagcdn.com/${nomes[limpo(n)]}.svg`:'';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
function time(n){const d=el('div','av-time'),u=bandeira(n);if(u){const i=el('img');i.src=u;i.alt='';d.append(i);}d.append(el('b',null,n));return d;}
function placar(j){const c=el('div','av-placar'),m=el('div','av-meio'),ult=[...j.eventos].reverse().find(e=>e.min);
 m.append(el('small',j.fim?'av-fim':'av-vivo',j.fim?'ENCERRADO':'● AO VIVO'+(ult?` ${ult.min}'`:'')),el('strong',null,`${j.placar[0]} x ${j.placar[1]}`),el('small',null,j.penaltis?`Pênaltis ${j.penaltis.join(' x ')}`:[j.competicao,j.fase].filter(Boolean).join(' · ')));
 c.append(time(j.a),m,time(j.b));return c;}
window.AoVivo={bandeira,placar,el};
const css=el('link');css.rel='stylesheet';css.href='/aovivo/aovivo.css';document.head.append(css);
const bloco=document.getElementById('aovivo-bloco'),linha=document.getElementById('av-linha');
if(!bloco)return;
async function buscar(){if(document.hidden)return;try{const {jogo:j}=await (await fetch('/api/aovivo')).json();
 if(!j||(!linha&&j.fim&&Date.now()-j.fim>864e5)){bloco.textContent=linha?'Nenhuma partida no momento.':'';return;}
 const p=placar(j);if(linha){bloco.replaceChildren(p);const icones={gol:'⚽',penalti_gol:'⚽',gol_contra:'⚽',disputa_gol:'✅',disputa_erro:'❌',amarelo:'🟨',vermelho:'🟥',perdeu:'😱',penalti_perdido:'❌',defesa:'🧤',virada:'🔄',substituicao:'🔁',fim:'🏁'};
  linha.replaceChildren(...[...j.eventos].reverse().map(e=>{const d=el('li',e.tipo.includes('gol')?'gol':''),t=el('div');t.append(el('b',null,[e.rotulo,e.lado&&j[e.lado],e.jogador].filter(Boolean).join(' · ')),el('p',null,e.texto));d.append(el('span','av-min',e.min?e.min+"'":''),el('span',null,icones[e.tipo]||'•'),t);return d;}));
 }else{const a=el('a','av-cartao');a.href='/aovivo/jogo.html';a.append(p,el('small','av-ver','Acompanhar lance a lance →'));bloco.replaceChildren(a);}
}catch{}}
buscar();setInterval(buscar,15000);
})();
