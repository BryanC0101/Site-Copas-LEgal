(()=>{
const lado=document.getElementById('lateral');if(!lado)return;
const el=(t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;return e;};
const css=el('style','#lateral{font:14px/1.4 system-ui,sans-serif;margin-top:20px;text-align:left}#lateral section{background:#fff;color:#16181c;border-radius:14px;padding:12px;margin-bottom:14px}#lateral h2{font-size:16px;margin:0 0 6px}#lateral a,#lateral .t{display:block;color:inherit;text-decoration:none;padding:7px 0;border-top:1px solid #eee}#lateral small{display:block;color:#667}');document.head.append(css);
const caixa=titulo=>{const s=el('section');s.hidden=true;s.append(el('h2',titulo));lado.append(s);return s;};
const t=caixa('Torneios de quarta'),a=caixa('Assuntos do momento'),n=caixa('Notícias da temporada');
const pega=u=>fetch(u).then(r=>r.ok?r.json():null).catch(()=>null);
const link=(s,url,titulo,sub)=>{const x=el('a',titulo);x.href=url;if(sub)x.append(el('small',sub));s.append(x);s.hidden=false;};
const br=new Date(Date.now()-108e5),quarta=br.getUTCDay()===3;
pega('/api/torneios').then(d=>{if(quarta&&br.getUTCHours()<7)link(t,'/torneios/torneios.html','O torneio começa hoje às 7h');
 const hojeE=(d?.edicoes||[]).filter(e=>e.dia===br.toISOString().slice(0,10));
 if(hojeE.length){const b=el('a');b.href='/torneios/torneios.html';b.className='torneio-destaque';b.append(el('small','HOJE É DIA DE DECISÃO'),el('h2','🏆 '+hojeE.map(e=>e.nome).join(' + ')),el('p',hojeE.map(e=>e.campeao?`${e.campeao} é campeão!`:`${e.fase} · próxima rodada às ${new Date(e.proximo).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Sao_Paulo'})}`).join(' | ')),el('span','Entrar no torneio →'));
  const s=el('style','.torneio-destaque{display:block;margin:16px 12px;padding:26px;border-radius:20px;text-align:center;text-decoration:none;color:#fff;background:linear-gradient(120deg,#1a0b3b,#6d28d9,#b8860b,#1a0b3b);background-size:300%;animation:brilho 8s ease infinite alternate;border:2px solid #ffd700;box-shadow:0 0 30px #ffd70066;font-family:system-ui,sans-serif}.torneio-destaque h2{font-size:clamp(24px,5vw,40px);margin:6px}.torneio-destaque span{display:inline-block;background:#ffd700;color:#1a0b3b;font-weight:800;border-radius:30px;padding:8px 20px}@keyframes brilho{to{background-position:100%}}@media(prefers-reduced-motion:reduce){.torneio-destaque{animation:none}}');
  document.head.append(s);document.querySelector('.pagina').before(b);}
 (d?.edicoes||[]).filter(e=>e.dia===d.ultimo&&e.campeao).forEach(e=>link(t,'/torneios/torneios.html',`🏆 ${e.nome}: ${e.campeao} campeão`,e.destaques.map(x=>`${x.time} ${x.fim}`).join(' · ')));});
async function atualizarAssuntos(){
 if(document.hidden)return;
 const d=await pega('/api/trends');if(!d?.lista?.length)return;
 a.replaceChildren(el('h2','Assuntos do momento'));
 for(const x of d.lista){const i=el('div');i.className='t';i.append(el('small',x.categoria),el('b',x.tema),el('small',`${Number(x.tweets||0).toLocaleString('pt-BR')} posts · ${x.resumo}`));a.append(i);}
 a.hidden=false;
}
atualizarAssuntos();setInterval(atualizarAssuntos,300000);
pega('/api/temporada').then(l=>(l||[]).slice(0,4).forEach(x=>link(n,'/temporada/temporada.html#n'+x.id,x.titulo,x.dia.split('-').reverse().join('/'))));
})();
