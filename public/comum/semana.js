(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;};
if(!document.querySelector('link[href="/comum/semana.css"]')){const l=el('link');l.rel='stylesheet';l.href='/comum/semana.css';document.head.append(l);}
const flag=n=>{const u=window.AoVivo?.bandeira(n);if(!u)return null;const i=el('img');i.src=u;i.alt='';return i;};
const hora=t=>new Date(t).toLocaleString('pt-BR',{weekday:'short',hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'});
function caminho(d){const g=el('div','sm-g');d.caminho.forEach(c=>{const x=el('article','sm-c'),h=el('h3'),n=el('div','sm-n'),f=el('div','sm-f');const b=flag(c.time);if(b)h.append(b);h.append(el('span',null,c.time));
 [[c.v,'vitórias'],[c.e,'empates'],[c.d,'derrotas'],[`${c.gp}:${c.gc}`,'gols']].forEach(([v,t])=>{const k=el('div');k.append(el('b',null,v),el('span','sm-s',t));n.append(k);});
 c.jogos.forEach(j=>{const a=el('a',j.r,j.r);a.href='/aovivo/partida.html?id='+j.id;a.title=`${c.time} ${j.placar[0]} x ${j.placar[1]} ${j.adversario}`;a.setAttribute('aria-label',a.title);f.append(a);});
 x.append(h,el('div','sm-s','Técnico: '+c.tecnico),el('p',null,c.clima+(c.aproveitamento===null?'':` (${c.aproveitamento}% de aproveitamento)`)),n,f);
 if(c.artilheiro)x.append(el('p',null,`⚽ Destaque: ${c.artilheiro.nome} (${c.artilheiro.gols})`));
 if(c.proximo){x.append(el('p',null,`Próximo: ${c.proximo.adversario}, ${hora(c.proximo.inicio)}`));if(c.proximo.fora.length)x.append(el('p','sm-s','🚫 Desfalques: '+c.proximo.fora.map(p=>`${p.nome} (${p.motivo})`).join(', ')));}
 g.append(x);});return g;}
function premios(d){const g=el('div','sm-g'),art=el('article','sm-c'),sel=el('article','sm-c');art.append(el('h3',null,'⚽ Artilharia da semana'));
 d.artilharia.forEach((p,i)=>{const l=el('div','sm-a'),n=el('div');n.append(el('b',null,p.nome),el('div','sm-s',p.time));l.append(el('span',null,i+1+'º'),n,el('b',null,p.gols));art.append(l);});
 if(!d.artilharia.length)art.append(el('p',null,'Ninguém marcou ainda nesta semana.'));
 sel.append(el('h3',null,'⭐ Seleção da semana'),el('p','sm-s','Melhores notas médias, por posição.'));
 const campo=el('div','sm-campo');d.selecao.filter(l=>l.length).forEach(l=>{const f=el('div','sm-l');l.forEach(p=>{const j=el('div','sm-j');j.title=p.time;j.append(el('b',null,p.nota.toFixed(1)),el('div',null,p.nome),el('small',null,p.time));f.append(j);});campo.append(f);});
 sel.append(campo.children.length?campo:el('p',null,'Aparece depois dos primeiros jogos.'));g.append(art,sel);return g;}
const buscar=()=>fetch('/api/semana').then(r=>r.ok?r.json():Promise.reject()),titulo=t=>el('h2',null,t);
// Página própria de artilharia e seleção.
const pagina=document.getElementById('semana');
if(pagina){buscar().then(d=>pagina.replaceChildren(premios(d))).catch(()=>pagina.textContent='Não foi possível carregar.');return;}
// Página inicial: aba do Caminho até a Copa, de sexta a domingo (?caminho=1 para testar).
const principal=document.querySelector('.pagina');if(!principal)return;
const dia=new Date(Date.now()-108e5).getUTCDay();if(![5,6,0].includes(dia)&&!new URLSearchParams(location.search).has('caminho'))return;
const abas=el('div','abas-casa'),painel=el('div','sm');painel.hidden=true;
const botoes=['Página inicial','🏆 Caminho até a Copa'].map((t,i)=>{const b=el('button',i?'':'on',t);b.type='button';b.onclick=()=>mostrar(i);abas.append(b);return b;});
async function mostrar(i){botoes.forEach((b,k)=>{b.className=k===i?'on':'';b.setAttribute('aria-pressed',k===i);});principal.style.display=i?'none':'';const av=document.getElementById('aovivo-bloco');for(let n=av;n&&n!==principal&&n!==painel;n=n.nextElementSibling)n.hidden=!!i;painel.hidden=!i;
 if(i){painel.textContent='Carregando…';try{const d=await buscar();painel.replaceChildren(titulo('Caminho até a Copa'),el('p','sm-s',`A semana das seleções: ${d.jogos} amistosos encerrados.`),caminho(d),titulo('Quem brilhou'),premios(d));}catch{painel.textContent='Não foi possível carregar.';}}}
(document.getElementById('aovivo-bloco')||principal).before(abas,painel);
})();
