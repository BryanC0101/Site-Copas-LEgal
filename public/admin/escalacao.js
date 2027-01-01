(async()=>{
const el=(t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;return e;};
const POS={GOL:'Goleiro',LD:'Lateral direito',ZAG:'Zagueiro',LE:'Lateral esquerdo',VOL:'Volante',MEI:'Meia',PD:'Ponta direita',CA:'Centroavante',PE:'Ponta esquerda'};
const css=el('style','#esc{background:#fff;color:#16181c;border-radius:14px;padding:16px;margin:16px auto;max-width:900px}#esc h3{margin:14px 0 6px}#esc .l{display:flex;gap:6px;margin:6px 0}#esc input{flex:1;min-width:0}#esc input,#esc select,#esc button{font:inherit;padding:8px;border:1px solid #ccd;border-radius:8px}#esc button{cursor:pointer}');document.head.append(css);
const caixa=el('section');caixa.id='esc';caixa.hidden=true;document.querySelector('main').after(caixa);
const ver=()=>caixa.hidden=location.hash!=='#tecnicos';addEventListener('hashchange',ver);ver();
let csrf;
async function api(dados){const r=await fetch('/api/admin/torcida',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({acao:'escalacao',dados})}),d=await r.json();if(!r.ok)throw Error(d.erro);return d;}
const st=await (await fetch('/api/admin/status')).json();if(!st.logado)return;csrf=st.csrf;
let d;try{d=await api();}catch{caixa.textContent='Não foi possível carregar a escalação fixa.';return;}
caixa.append(el('h2','⭐ Jogadores que sempre são escalados'),el('p','Até 11 por técnico. Vale para os próximos jogos. Este botão é separado do "Salvar tudo".'));
const listas={};
for(const [k,titulo] of [['fedo','Fedo Scafaldi'],['andrey','Andrey Djangovsky']]){const box=el('div'),add=el('button','+ Jogador');add.type='button';
 const linha=(p={nome:'',pos:'CA'})=>{const l=el('div'),n=el('input'),s=el('select'),x=el('button','✕');l.className='l';n.placeholder='Nome do jogador';n.value=p.nome;for(const [v,t] of Object.entries(POS))s.add(new Option(t,v));s.value=p.pos;x.type='button';x.onclick=()=>l.remove();l.append(n,s,x);box.append(l);};
 d[k].forEach(linha);add.onclick=()=>box.children.length<11&&linha();listas[k]=box;caixa.append(el('h3',titulo),box,add);}
const salvar=el('button','Salvar escalação'),m=el('p');salvar.type='button';salvar.style.cssText='background:#ffd54a;font-weight:700;margin-top:14px';
salvar.onclick=async()=>{m.textContent='Salvando…';const dados=Object.fromEntries(Object.entries(listas).map(([k,b])=>[k,[...b.children].map(l=>({nome:l.children[0].value,pos:l.children[1].value}))]));try{await api(dados);m.textContent='Escalação salva!';}catch(e){m.textContent=e.message||'Falhou.';}};
caixa.append(el('br'),salvar,m);
})();
