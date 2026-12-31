// Torneios continentais: toda quarta, resultado às 15h de Brasília.
const am = require('./amistosos');
const lista = t => t.split(',').map(x => x.split(':')).map(([n, f]) => [n, +f]);
const CONT = {
  'Eurocopa': lista('França:92,Espanha:92,Inglaterra:89,Portugal:88,Holanda:87,Alemanha:86,Itália:84,Bélgica:83,Croácia:83,Suíça:80,Dinamarca:80,Noruega:79,Áustria:78,Turquia:77,Hungria:75,Sérvia:75,Polônia:75,Suécia:75,Grécia:74,Macedônia do Norte:66,Eslovênia:70,Geórgia:68,Lituânia:58,Moldávia:54,Gibraltar:35,San Marino:30'),
  'Copa América': lista('Argentina:92,Brasil:90,Uruguai:83,Colômbia:82,México:78,Estados Unidos:77,Equador:77,Paraguai:74,Chile:73,Peru:72,Canadá:76,Venezuela:70,Bolívia:65,Panamá:70,Costa Rica:69,Jamaica:66,Honduras:62,Guatemala:58'),
  'Copa da Ásia': lista('Japão:79,Coreia do Sul:76,Irã:76,Austrália:74,Arábia Saudita:68,Uzbequistão:70,Catar:68,Iraque:66,Jordânia:66,Emirados Árabes:64,Omã:62,China:60,Vietnã:58,Tailândia:58,Palestina:60,Síria:58,Índia:52,Camboja:45'),
  'Copa Africana': lista('Marrocos:82,Senegal:79,Nigéria:76,Egito:74,Argélia:75,Costa do Marfim:75,Gana:72,Camarões:72,Tunísia:71,Mali:70,África do Sul:68,Congo:68,Cabo Verde:65,Angola:62,Guiné:64,Zâmbia:60,Madagascar:56'),
  'Copa da Oceania': lista('Nova Zelândia:66,Nova Caledônia:42,Fiji:44,Ilhas Salomão:44,Taiti:42,Vanuatu:40,Papua Nova Guiné:40,Samoa:35'),
};
async function criar(dia, nome, meus, io) {
  const r = am.rng(dia + nome + meus.map(m => m[1]).join()), pool = CONT[nome];
  const mistura = a => a.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const ng = pool.length >= 16 ? 4 : 2;
  const outros = mistura(pool.filter(p => !meus.some(m => m[1] === p[0]))).slice(0, ng * 4 - meus.length).map(p => p[0]);
  const titulos = (await io.ler('ranking.json', {})).selecoes || [], craques = {}, forca = {};
  for (const n of [...outros, ...meus.map(m => m[1])]) forca[n] = pool.find(p => p[0] === n)?.[1] || 60;
  for (const [, t] of meus) { craques[t] = await am.elenco(io, t); forca[t] += (craques[t].length ? 6 : 0) + (titulos.find(s => s.nome === t)?.copas > 0 ? 6 : 0); }
  const reais = await io.atacantes?.(meus.map(m => m[1])) || {};
  const gols = (t, dif) => Array.from({ length: am.placar(r, Math.min(3.5, Math.max(.45, 1.3 * Math.exp(dif / 42)))) }, () => {
    const c = craques[t]; if (!c?.length || r() > .8) return reais[t]?.length ? reais[t][Math.floor(r() * reais[t].length)] : `Camisa ${[7, 9, 10, 11][Math.floor(r() * 4)]}`;
    let x = r() * c.reduce((s, y) => s + y[1], 0); return (c.find(y => (x -= y[1]) <= 0) || c[0])[0];
  });
  const jogo = (a, b, mata) => {
    const ga = gols(a, forca[a] - forca[b]), gb = gols(b, forca[b] - forca[a]), j = { a, b, p: [ga.length, gb.length], gols: [[ga, a], [gb, b]].filter(x => craques[x[1]]).flatMap(x => x[0]) };
    if (mata && ga.length === gb.length) { const v = r() < .5 + (forca[a] - forca[b]) / 200, n = 3 + Math.floor(r() * 2); j.pen = v ? [n + 1, n] : [n, n + 1]; }
    j.venceu = (j.p[0] - j.p[1] || (j.pen ? j.pen[0] - j.pen[1] : 0)) > 0 ? a : b;
    return j;
  };
  // Seleções dos técnicos em grupos diferentes.
  const grupos = Array.from({ length: ng }, (_, i) => meus[i] ? [meus[i][1]] : []);
  for (const g of grupos) while (g.length < 4) g.push(outros.pop());
  const G = grupos.map((times, i) => {
    const tab = Object.fromEntries(times.map(t => [t, { t, pts: 0, v: 0, e: 0, d: 0, saldo: 0 }])), jogos = [];
    for (let x = 0; x < 4; x++) for (let y = x + 1; y < 4; y++) {
      const j = jogo(times[x], times[y]); jogos.push(j);
      j.p.forEach((n, k) => { const s = tab[k ? j.b : j.a], dif = n - j.p[1 - k]; s.saldo += dif; if (dif > 0) { s.v++; s.pts += 3; } else if (dif) s.d++; else { s.e++; s.pts++; } });
    }
    return { nome: 'Grupo ' + 'ABCD'[i], tabela: Object.values(tab).sort((a, b) => b.pts - a.pts || b.saldo - a.saldo || forca[b.t] - forca[a.t]), jogos };
  });
  let vivos = [];
  for (let i = 0; i < ng; i += 2) vivos.push(G[i].tabela[0].t, G[i + 1].tabela[1].t);
  for (let i = 0; i < ng; i += 2) vivos.push(G[i + 1].tabela[0].t, G[i].tabela[1].t);
  const fases = [];
  while (vivos.length > 1) {
    const jogos = []; for (let i = 0; i < vivos.length; i += 2) jogos.push(jogo(vivos[i], vivos[i + 1], true));
    fases.push({ nome: { 8: 'Quartas de final', 4: 'Semifinal', 2: 'Final' }[vivos.length], jogos }); vivos = jogos.map(j => j.venceu);
  }
  const destaques = meus.map(([tecnico, time]) => ({ tecnico, time, fim: vivos[0] === time ? 'CAMPEÃO' : 'caiu: ' + ([...fases].reverse().find(f => f.jogos.some(j => j.a === time || j.b === time))?.nome || 'fase de grupos') }));
  // Horários de Brasília ao longo do dia; a final sai às 20h.
  const hora = x => Date.parse(`${dia}T${x}:00-03:00`);
  G.forEach(g => g.jogos.forEach((j, i) => j.h = hora(['07:00', '09:30', '12:00'][[0, 1, 2, 2, 1, 0][i]])));
  fases.forEach(f => f.jogos.forEach(j => j.h = hora({ 'Quartas de final': '14:30', 'Semifinal': '17:00', 'Final': '20:00' }[f.nome])));
  return { id: dia + nome, dia, nome, campeao: vivos[0], destaques, grupos: G, fases };
}
async function sincronizar(cfg, io) {
  const d = await io.ler('torneios.json', { ultimo: '', edicoes: [] }), agora = new Date(Date.now() - 108e5), novas = [];
  for (let i = d.ultimo ? 14 : 0; i >= 0; i--) {
    const t = new Date(agora - i * 864e5), dia = t.toISOString().slice(0, 10);
    if (t.getUTCDay() === 3 && dia > d.ultimo && (i > 0 || agora.getUTCHours() >= 7)) novas.push(dia);
  }
  if (!novas.length) return d;
  const times = await am.selecoes(cfg, io);
  for (const dia of novas) {
    const por = {};
    for (const m of times) (por[Object.keys(CONT).find(c => CONT[c].some(p => p[0] === m[1])) || 'Eurocopa'] ||= []).push(m);
    for (const [nome, meus] of Object.entries(por)) d.edicoes.unshift(await criar(dia, nome, meus, io));
    d.ultimo = dia;
  }
  d.edicoes = d.edicoes.slice(0, 10);
  await io.gravar('torneios.json', d);
  return d;
}
// Só mostra o que já "aconteceu".
function ver(e, agora = Date.now()) {
  const saiu = j => !(j.h > agora), todos = [...e.grupos, ...e.fases].flatMap(f => f.jogos);
  const grupos = e.grupos.map(g => {
    const tab = Object.fromEntries(g.tabela.map(x => [x.t, { t: x.t, pts: 0, v: 0, e: 0, d: 0, saldo: 0 }]));
    for (const j of g.jogos.filter(saiu)) j.p.forEach((n, k) => { const s = tab[k ? j.b : j.a], dif = n - j.p[1 - k]; s.saldo += dif; if (dif > 0) { s.v++; s.pts += 3; } else if (dif) s.d++; else { s.e++; s.pts++; } });
    return { nome: g.nome, tabela: Object.values(tab).sort((a, b) => b.pts - a.pts || b.saldo - a.saldo), jogos: g.jogos.map(j => saiu(j) ? j : { a: j.a, b: j.b, h: j.h }) };
  });
  // Um confronto do mata-mata só aparece quando a etapa anterior terminou.
  let pronto = e.grupos.every(g => g.jogos.every(saiu));
  const fases = e.fases.map(f => { const x = { nome: f.nome, jogos: f.jogos.map(j => saiu(j) ? j : pronto ? { a: j.a, b: j.b, h: j.h } : { a: 'A definir', b: 'A definir', h: j.h }) }; pronto = f.jogos.every(saiu); return x; });
  const fim = todos.every(saiu), proximo = Math.min(...todos.filter(j => !saiu(j)).map(j => j.h));
  const fase = fim ? 'encerrado' : [...fases].reverse().find(f => f.jogos.some(j => j.p))?.nome || 'Fase de grupos';
  return { ...e, grupos, fases, fase, proximo: fim ? null : proximo, campeao: fim ? e.campeao : null, destaques: e.destaques.map(d => ({ ...d, fim: fim ? d.fim : 'na disputa' })) };
}
const publico = d => ({ ...d, edicoes: (d.edicoes || []).map(e => ver(e)) });
const resumo = d => publico(d || {}).edicoes.slice(0, 2).map(e => `\nTORNEIO OFICIAL ${e.nome} de ${e.dia} (${e.fase})${e.campeao ? `: campeão ${e.campeao}` : ''}. Jogos das seleções dos técnicos: ${[...e.grupos, ...e.fases].flatMap(f => f.jogos).filter(j => j.p && e.destaques.some(x => x.time === j.a || x.time === j.b)).map(j => `${j.a} ${j.p[0]}x${j.p[1]} ${j.b}${j.pen ? ' nos pênaltis ' + j.pen.join('x') : ''}${j.gols.length ? ' (' + j.gols.join(', ') + ')' : ''}`).join('; ') || 'ainda não jogaram'}. ${e.campeao ? e.destaques.map(x => `${x.time} ${x.fim}`).join('; ') : ''}`).join('');
module.exports = { sincronizar, resumo, publico };
