(async()=>{
const {el,bandeira}=window.AoVivo,raiz=document.getElementById('cal');
const css=el('style',null,`body{background:#f1f5fb!important}#cal,.ag{font:14px/1.4 system-ui,sans-serif;color:#1f1f1f}.ag{background:#fff;border:1px solid #dadce0;border-radius:20px;overflow:hidden;box-shadow:0 6px 24px #1a73e822}
.ag-topo{display:flex;align-items:center;gap:8px;padding:12px}.ag-topo h2{margin:0 auto 0 4px;font-size:20px;text-transform:capitalize}.ag button{cursor:pointer;font:inherit}.ag-nav{border:1px solid #dadce0;background:#fff;border-radius:30px;padding:6px 14px}.ag-nav:hover{background:#e8f0fe}
.ag-grade{display:grid;grid-template-columns:repeat(7,minmax(0,1fr))}.ag-sem{text-align:center;font-size:11px;font-weight:700;color:#70757a;padding:6px 0;text-transform:uppercase}.ag-d{min-height:86px;border:0;border-top:1px solid #e6e8eb;border-left:1px solid #e6e8eb;background:#fff;padding:4px 2px;display:flex;flex-direction:column;gap:3px;align-items:stretch;min-width:0}.ag-d:hover{background:#f6f9fe}.ag-d.fora{opacity:.35}.ag-d.sel{background:#e8f0fe}
.ag-n{align-self:center;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font-size:12px}.hoje .ag-n{background:#1a73e8;color:#fff;font-weight:700}
.ag-chip{display:flex;justify-content:center;align-items:center;gap:2px;border-radius:6px;padding:2px;font-size:11px;font-weight:700;color:#fff;background:#1a73e8;flex-wrap:wrap;overflow:hidden}.ag-chip.fim{background:#5f6368}.ag-chip.vivo{background:#d93025}.ag-chip.classico{background:linear-gradient(90deg,#b8860b,#d97706)}.ag-chip img{width:16px;height:11px;object-fit:cover;border-radius:2px}
.ag-dia{margin-top:16px}.ag-dia h3{text-transform:capitalize}.ag-j{display:grid;grid-template-columns:52px 1fr auto 1fr;gap:8px;align-items:center;text-align:center;background:#fff;border-left:6px solid #1a73e8;border-radius:14px;padding:12px;margin:8px 0;box-shadow:0 2px 10px #0000000f;color:inherit;text-decoration:none;transition:transform .2s}a.ag-j:hover{transform:translateY(-3px)}.ag-j.classico{border-color:#d97706;background:#fff8e6}.ag-j img{width:44px;height:30px;object-fit:cover;border-radius:6px;display:block;margin:0 auto 4px}.ag-j strong{font-size:20px;white-space:nowrap}`);
document.head.append(css);
const pega=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
const [a,c]=await Promise.all([pega('/api/amistosos'),pega('/api/calendario')]);
if(!a){raiz.textContent='Não foi possível carregar o calendário.';return;}
const br=t=>new Date(t-108e5).toISOString(),hojeDia=br(a.agora).slice(0,10),jogos=new Map();
for(const j of [...a.historico,...a.hoje])jogos.set(j.id,{id:j.id,dia:j.dia,hora:br(j.inicio).slice(11,16),a:j.a,b:j.b,placar:j.status==='agendado'?'':j.placar.join(' x '),status:j.status,classico:j.tecnico.includes(' x ')});
for(const i of c?.itens||[])if(i.tipo==='amistoso'&&i.dia>hojeDia)jogos.set(i.dia+i.hora,{dia:i.dia,hora:i.hora,a:i.a,b:i.b,placar:'',status:'agendado',classico:i.sub.includes(' x ')});
const porDia={};[...jogos.values()].sort((x,y)=>(x.dia+x.hora).localeCompare(y.dia+y.hora)).forEach(j=>(porDia[j.dia]||=[]).push(j));
const img=n=>{const u=bandeira(n);if(!u)return el('span',null,n.slice(0,3));const i=el('img');i.src=u;i.alt=n;return i;};
let sel=hojeDia,mes=new Date(hojeDia.slice(0,7)+'-01T12:00:00Z');
function desenhar(){const caixa=el('div','ag'),topo=el('div','ag-topo'),grade=el('div','ag-grade');
 const nav=(t,fn)=>{const b=el('button','ag-nav',t);b.type='button';b.onclick=()=>{fn();desenhar();};return b;};
 topo.append(el('h2',null,mes.toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'})),nav('Hoje',()=>{sel=hojeDia;mes=new Date(hojeDia.slice(0,7)+'-01T12:00:00Z');}),nav('‹',()=>mes.setUTCMonth(mes.getUTCMonth()-1)),nav('›',()=>mes.setUTCMonth(mes.getUTCMonth()+1)));
 ['dom','seg','ter','qua','qui','sex','sáb'].forEach(d=>grade.append(el('div','ag-sem',d)));
 const ini=new Date(mes);ini.setUTCDate(1-ini.getUTCDay());
 for(let n=0;n<42;n++){const d=new Date(+ini+n*864e5),k=d.toISOString().slice(0,10),b=el('button','ag-d'+(d.getUTCMonth()!==mes.getUTCMonth()?' fora':'')+(k===hojeDia?' hoje':'')+(k===sel?' sel':''));b.type='button';b.setAttribute('aria-label',`${k.split('-').reverse().join('/')}: ${(porDia[k]||[]).length} jogos`);b.append(el('span','ag-n',d.getUTCDate()));
  (porDia[k]||[]).forEach(j=>{const x=el('span','ag-chip'+(j.classico?' classico':j.status==='fim'?' fim':j.status==='ao_vivo'?' vivo':''));x.append(img(j.a),el('span',null,j.placar?j.placar.replace(/ /g,''):j.hora),img(j.b));b.append(x);});
  b.onclick=()=>{sel=k;desenhar();};grade.append(b);}
 caixa.append(topo,grade);
 const dia=el('div','ag-dia');dia.append(el('h3',null,new Date(sel+'T12:00:00Z').toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})));
 (porDia[sel]||[]).forEach(j=>{const e=el(j.id&&j.status!=='agendado'?'a':'div','ag-j'+(j.classico?' classico':''));if(e.tagName==='A')e.href='/aovivo/partida.html?id='+j.id;const t=n=>{const x=el('div');x.append(img(n),el('b',null,n));return x;};
  e.append(el('small',null,j.status==='ao_vivo'?'🔴 ao vivo':j.hora),t(j.a),el('strong',null,j.placar||'VS'),t(j.b));dia.append(e);});
 if(!porDia[sel])dia.append(el('p',null,'Nenhum amistoso neste dia.'));
 raiz.replaceChildren(caixa,dia);}
desenhar();
})();
