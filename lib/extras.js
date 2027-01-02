const S={tecnicos:['nome','foto','nacionalidade','selecao','copas','outrasCopas','obs'],
jogadores:['nome','foto','selecao','gols','assistencias','idade','copas','outrasCopas','puskas','artilheiro','bolas'],
trofeus:['nome','foto','vencedor','obs'],momentos:['foto','nome'],ranking:['pais','trofeu','qtd'],
edicoes:['foto','nome','campea','vice','placar','artilheiro','craque','historia','ano','data','estadio','bandeiraVice','taca','destaque','oculta'],confrontos:['tecnico1','gols1','gols2','tecnico2','nome'],recordes:['nome','valor','quem']};
const SUB={premios:['categoria','nome','foto','pais','selecao','desc'],galeria:['foto','legenda','desc']};
const limpa=(i,c)=>Object.fromEntries(c.map(k=>[k,String((i&&i[k])??'').trim().slice(0,1500)]));
exports.validar=b=>{const o={};for(const k in S){if(!Array.isArray(b&&b[k]))continue;
o[k]=b[k].slice(0,300).map(i=>{const x=limpa(i,S[k]);if(k==='edicoes')for(const s in SUB)x[s]=(Array.isArray(i&&i[s])?i[s]:[]).slice(0,60).map(y=>limpa(y,SUB[s]));return x;});}return o;};
