(async()=>{
const el=(t,x)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;return e;};
const POS={GOL:'Goleiro',LD:'Lateral direito',ZAG:'Zagueiro',LE:'Lateral esquerdo',VOL:'Volante',MEI:'Meia',PD:'Ponta direita',CA:'Centroavante',PE:'Ponta esquerda'};
const css=el('style','#esc{background:#fff;color:#16181c;border-radius:14px;padding:16px;margin:16px auto;max-width:900px}#esc[hidden]{display:none!important}#esc h3{margin:14px 0 6px}#esc .l{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;align-items:center}#esc input{flex:1;min-width:100px}#esc input,#esc select,#esc button{font:inherit;padding:8px;border:1px solid #ccd;border-radius:8px}#esc .l .nivel{width:65px;min-width:65px;flex:none}#esc button{cursor:pointer}');document.head.append(css);
const caixa=document.getElementById('esc')||el('section');caixa.id='esc';if(!caixa.isConnected)document.querySelector('main').append(caixa);
const ver=()=>caixa.hidden=location.hash!=='#tecnicos';addEventListener('hashchange',ver);ver();
let csrf;
async function api(dados){const r=await fetch('/api/admin/torcida',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:JSON.stringify({acao:'escalacao',dados})}),d=await r.json();if(!r.ok)throw Error(d.erro);return d;}
caixa.textContent='Carregando níveis dos jogadores…';
let st,d;
try {
 const resposta=await fetch('/api/admin/status',{cache:'no-store'});
 if(!resposta.ok)throw Error('Falha ao consultar a sessão.');
 st=await resposta.json();
 if(!st.logado){caixa.textContent='Entre no painel de administração para editar os níveis.';return;}
 csrf=st.csrf;d=await api();
 if(!Array.isArray(d.fedo)||!Array.isArray(d.andrey))throw Error('O servidor não reconheceu a escalação.');
} catch(e) {caixa.textContent='Não foi possível carregar os níveis. Confira se os arquivos do servidor foram publicados. '+(e.message||'');return;}
caixa.replaceChildren();
caixa.append(el('h2','⭐ Jogadores que sempre são escalados'),el('p','Até 11 por técnico. Nível de 0 a 100, com 70 como referência. Níveis maiores aumentam a chance de gol e influenciam as notas. O desempenho ainda varia em cada jogo. Salve a escalação para aplicar aos próximos amistosos.'));
const listas={};
for(const [k,titulo] of [['fedo','Fedo Scafaldi'],['andrey','Andrey Djangovsky']]){const box=el('div'),add=el('button','+ Jogador');add.type='button';
 const linha=(p={nome:'',pos:'CA'})=>{const l=el('div'),n=el('input'),s=el('select'),v=el('input'),x=el('button','✕');l.className='l';n.placeholder='Nome do jogador';n.setAttribute('aria-label','Nome do jogador');n.value=p.nome;for(const [pos,t] of Object.entries(POS))s.add(new Option(t,pos));s.value=p.pos;v.className='nivel';v.type='number';v.min='0';v.max='100';v.step='1';v.value=p.nivel??70;v.title='Nível (0 a 100)';v.setAttribute('aria-label','Nível do jogador de 0 a 100');x.type='button';x.setAttribute('aria-label','Remover jogador');x.onclick=()=>l.remove();l.append(n,s,v,x);box.append(l);};
 d[k].forEach(linha);add.onclick=()=>box.children.length<11&&linha();listas[k]=box;caixa.append(el('h3',titulo),box,add);}
const salvar=el('button','Salvar escalação'),m=el('p');salvar.type='button';salvar.style.cssText='background:#ffd54a;font-weight:700;margin-top:14px';
salvar.onclick=async()=>{for(const v of caixa.querySelectorAll('.nivel'))if(!v.reportValidity())return;m.textContent='Salvando…';const dados=Object.fromEntries(Object.entries(listas).map(([k,b])=>[k,[...b.children].map(l=>({nome:l.children[0].value,pos:l.children[1].value,nivel:l.children[2].value===''?70:Number(l.children[2].value)}))]));try{await api(dados);m.textContent='Escalação salva!';}catch(e){m.textContent=e.message||'Falhou.';}};
caixa.append(el('br'),salvar,m);
})();
