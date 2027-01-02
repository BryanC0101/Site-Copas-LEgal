const A={jogadores:['⚽ Jogadores','jogador','Dados, gols e conquistas de cada craque.'],tecnicos:['📋 Técnicos','técnico','Você e seus amigos no comando.'],trofeus:['🏆 Troféus','troféu','As taças do Hall e quem ganhou cada uma.'],momentos:['📸 Momentos','momento','Fotos da página inicial.'],ranking:['🌍 Outros títulos','título','Eurocopa, Copa América e outras, por país.']};
A.edicoes=['📅 Linha do tempo','Copa','Cada edição que vocês jogaram.'];A.confrontos=['🤝 Confrontos','confronto','Partidas entre os técnicos, para o retrospecto.'];A.recordes=['🔥 Recordes','recorde','Os feitos que merecem ficar na história.'];
const C={edicoes:['foto','nome','campea','vice','placar','bandeiraVice','taca','ano','data','estadio','artilheiro','craque','historia','destaque','oculta'],confrontos:['tecnico1','gols1','gols2','tecnico2','nome'],recordes:['nome','valor','quem'],jogadores:['foto','nome','selecao','idade','gols','assistencias','copas','puskas','artilheiro','bolas','outrasCopas'],tecnicos:['foto','nome','nacionalidade','selecao','copas','outrasCopas','obs'],trofeus:['foto','nome','vencedor','obs'],momentos:['foto','nome'],ranking:['pais','trofeu','qtd']};
const N={ano:'Ano',data:'Data da final',estadio:'Estádio',bandeiraVice:'Bandeira do vice',taca:'Imagem do troféu (opcional)',destaque:'Edição histórica? (sim)',oculta:'Arquivar/rascunho? (sim)',categoria:'Prêmio',desc:'Descrição / estatística',legenda:'Legenda',campea:'Campeã',vice:'Vice',placar:'Placar da final',artilheiro_:'',craque:'Craque',historia:'História',tecnico1:'Técnico 1',tecnico2:'Técnico 2',gols1:'Gols do 1',gols2:'Gols do 2',valor:'Marca',quem:'Quem fez',foto:'Imagem',nome:'Nome',selecao:'Seleção',idade:'Idade',gols:'Gols',assistencias:'Assistências',copas:'Copas do Mundo',puskas:'Puskás',artilheiro:'Vezes artilheiro',bolas:'Bolas de Ouro',outrasCopas:'Outras copas',nacionalidade:'Nacionalidade',obs:'Observação',vencedor:'Quem ganhou',pais:'País',trofeu:'Troféu',qtd:'Quantidade'};
const NUM=['gols1','gols2','idade','gols','assistencias','copas','puskas','artilheiro','bolas','qtd'];
let d={},csrf,aba=location.hash.slice(1),sujo=false;if(!A[aba])aba='jogadores';
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const msg=(t,c)=>{$('m').textContent=t;$('m').className=c||''};
const mudou=()=>{sujo=true;msg('Você tem alterações não salvas','aviso')};
async function api(m,u,b){const r=await fetch(u,{method:m,cache:'no-store',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf||''},body:b&&JSON.stringify(b)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.erro||'Falha ('+r.status+')');return j}
function foto(it,k='foto'){const l=el('label','foto'),i=el('input');i.type='file';i.accept='image/*';
l.append(el('b','',aba==='edicoes'&&k==='foto'?'Foto / bandeira':N[k]));if(it[k]){const p=el('img');p.src=it[k];p.alt='';l.append(p,el('span','','Trocar imagem'))}else l.append(el('span','','+ Escolher imagem'));
i.onchange=()=>{const r=new FileReader;r.onload=async()=>{try{msg('Enviando imagem…');it[k]=(await api('POST','/api/admin/upload',{nome:i.files[0].name,dados:r.result})).url;mudou();draw()}catch(e){msg(e.message,'erro')}};r.readAsDataURL(i.files[0])};l.append(i);return l}
function campo(it,c){const num=NUM.includes(c)&&!(c==='artilheiro'&&aba==='edicoes'),l=el('label',num?'num':'',aba==='edicoes'&&c==='nome'?'Edição (ex.: Copa 2026)':aba==='edicoes'&&c==='artilheiro'?'Artilheiro':N[c]),i=el(c==='historia'?'textarea':'input');i.value=it[c]||'';i.oninput=()=>{it[c]=i.value;mudou()};
if(!num){if(['vencedor','tecnico1','tecnico2','quem'].includes(c))i.setAttribute('list','nomes');l.append(i);return l}
i.type='number';i.min=0;const q=el('div','passo');for(const[s,v]of[['−',-1],['+',1]]){const b=el('button','',s);b.type='button';b.onclick=e=>{e.preventDefault();i.value=it[c]=String(Math.max(0,(parseInt(i.value)||0)+v));mudou()};q.append(b)}q.insertBefore(i,q.lastChild);l.append(q);return l}
const btn=(t,f)=>{const b=el('button','',t);b.type='button';b.onclick=f;return b};
function mover(l,i,p){const j=i+p;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];mudou();draw()}
const abertos=new WeakMap;
function lista(it,k,titulo,cols,novos){const s=el('details'),l=it[k]=it[k]||[],a=abertos.get(it)||new Set;abertos.set(it,a);s.open=a.has(k);s.ontoggle=()=>s.open?a.add(k):a.delete(k);s.append(el('summary','',titulo+' ('+l.length+')'));
l.forEach((x,i)=>{const g=el('fieldset');for(const c of cols)g.append(c==='foto'?foto(x):campo(x,c));g.append(btn('↑',()=>mover(l,i,-1)),btn('↓',()=>mover(l,i,1)),btn('Remover',()=>{if(confirm('Remover este item?')){l.splice(i,1);mudou();draw()}}));s.append(g)});
for(const[t,v]of novos)s.append(btn('+ '+t,()=>{l.push({...v});a.add(k);mudou();draw()}));return s}
function extra(c,it,n){c.append(lista(it,'premios','Premiações',['foto','categoria','nome','pais','selecao','desc'],['Artilheiro','Melhor jogador','Prêmio Puskás','Melhor goleiro','Revelação','Técnico campeão','Outro prêmio'].map(p=>[p,{categoria:p==='Outro prêmio'?'':p}])),
lista(it,'galeria','Galeria',['foto','legenda','desc'],[['Foto',{}]]),btn('↑ Mover antes',()=>mover(d.edicoes,n,-1)),btn('↓ Mover depois',()=>mover(d.edicoes,n,1)),btn('Pré-visualizar',()=>{localStorage.setItem('previa',JSON.stringify(it));open('/extras/copas.html?previa')}))}
function draw(){$('abas').replaceChildren(...Object.keys(A).map(k=>{const b=el('button',k===aba?'on':'',A[k][0]+' ('+d[k].length+')');b.onclick=()=>{aba=k;location.hash=k;draw()};return b}));
$('h').textContent=A[aba][0];$('dica').textContent=A[aba][2];$('add').textContent='+ Adicionar '+A[aba][1];
$('nomes').replaceChildren(...[...d.tecnicos,...d.jogadores].map(p=>{const o=el('option');o.value=p.nome||'';return o}));
$('f').replaceChildren(...d[aba].map((it,n)=>{const c=el('article');for(const k of C[aba])c.append(['foto','bandeiraVice','taca'].includes(k)?foto(it,k):campo(it,k));
if(aba==='edicoes')extra(c,it,n);
const x=el('button','remover','Remover');x.onclick=()=>{if(x.dataset.ok){d[aba].splice(n,1);mudou();draw()}else{x.dataset.ok=1;x.textContent='Clique de novo para confirmar'}};c.append(x);return c}));
if(!d[aba].length)$('f').append(el('p','vazio','Nada aqui ainda. Use o botão amarelo para adicionar.'))}
const bk=el('button','','⬇ Baixar backup');$('s').before(bk);bk.onclick=async()=>{try{msg('Preparando backup…');const o={data:new Date().toISOString(),imagens:{}};
for(const u of ['noticias','ranking','estatisticas','config','extras'])o[u]=await api('GET','/api/'+u);
const urls=new Set(JSON.stringify(o).match(/\/[^"'<>\\]+?\.(png|jpe?g|webp|gif)/gi)||[]);let falhas=0;
for(const u of urls){try{const r=await fetch(u);if(!r.ok)throw 0;const b=await r.blob();o.imagens[u]=await new Promise(k=>{const f=new FileReader;f.onload=()=>k(f.result);f.readAsDataURL(b)})}catch{falhas++}}
const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download='backup-pes21-'+o.data.slice(0,10)+'.json';a.click();msg('Backup baixado'+(falhas?' ('+falhas+' imagens não encontradas)':''),'ok')}catch(e){msg('Backup falhou: '+e.message,'erro')}};
$('add').onclick=()=>{if(!d[aba])return;d[aba].push({});mudou();draw();$('f').lastElementChild.scrollIntoView({behavior:'smooth'})};
$('s').onclick=async()=>{if(!d.jogadores)return;try{msg('Salvando…');await api('PUT','/api/admin/extras',d);sujo=false;msg('✔ Salvo! Já está no site.','ok')}catch(e){msg(e.message,'erro')}};
onbeforeunload=e=>{if(sujo)e.preventDefault()};
(async()=>{const s=await api('GET','/api/admin/status');if(!s.logado){$('f').textContent='Entre primeiro em “Notícias e ajustes” e volte aqui.';return}csrf=s.csrf;
const x=await api('GET','/api/extras');if(!x.jogadores)x.jogadores=(await api('GET','/api/admin/estatisticas')).jogadores.map(({nome,foto,selecao,gols,assistencias})=>({nome,foto,selecao,gols,assistencias}));
for(const k in C)x[k]=x[k]||[];d=x;draw()})().catch(e=>{$('f').textContent=e.message});
