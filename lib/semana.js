// Consequências entre jogos, artilharia, seleção da semana e caminho até a Copa.
const am = require('./amistosos');
const partida = require('./partida');
const generico = n => /^(Jogador|Reserva|Camisa) \d+$/.test(n);

// Expulso ou lesionado fica fora do jogo seguinte da mesma seleção.
async function consequencias(d, io, plantel) {
  const ordem = [...d.jogos].sort((a, b) => a.inicio - b.inicio);
  let mudou = false, nomes = null;
  for (const [i, j] of ordem.entries()) {
    if (j.fora || j.inicio < Date.now() - am.DUR) continue;
    const antes = ordem.slice(0, i).reverse().find(x => x.a === j.a);
    if (!antes || antes.inicio + am.DUR > Date.now()) continue;
    nomes ||= await plantel([...new Set(ordem.flatMap(x => [x.a, x.b]))]);
    const s = partida.detalhar(antes, nomes);
    j.fora = s.eventos.filter(e => e.lado === 0 && (e.tipo === 'vermelho' || e.tipo === 'lesao') && !generico(e.jogador)).map(e => ({ nome: e.jogador, motivo: e.tipo === 'vermelho' ? 'suspenso' : 'lesionado' }));
    const fora = new Set(j.fora.map(x => x.nome));
    const opcoes = s.times[0].jogadores.slice(5).map(p => p.nome).filter(n => !fora.has(n));
    for (const [k, g] of j.gols.entries()) if (g.lado === 'a' && fora.has(g.nome) && opcoes.length) g.nome = opcoes[k % opcoes.length];
    mudou = true;
  }
  if (mudou) await am.guardar(io, d);
}

function resumoSemana(d, times, nomes) {
  const hoje = am.agoraSP(), t = Date.parse(hoje), segunda = new Date(t - ((new Date(t).getUTCDay() + 6) % 7) * 864e5).toISOString().slice(0, 10);
  const daSemana = d.jogos.filter(j => j.dia >= segunda && j.dia <= hoje).sort((a, b) => a.inicio - b.inicio);
  const feitos = daSemana.filter(j => am.ver(j).status === 'fim'), jogadores = {};
  for (const j of feitos) for (const time of partida.ate(j, partida.detalhar(j, nomes), 90, true).times) for (const p of time.jogadores) {
    if (generico(p.nome)) continue;
    const x = jogadores[p.nome + '|' + time.time] ||= { nome: p.nome, time: time.time, pos: p.pos, gols: 0, assist: 0, jogos: 0, soma: 0 };
    x.gols += p.gols; x.assist += p.assist; x.jogos++; x.soma += p.nota;
    if (x.pos === 'RES') x.pos = p.pos;
  }
  const todos = Object.values(jogadores).map(({ soma, ...x }) => ({ ...x, nota: Math.round(soma / x.jogos * 10) / 10 }));
  const usados = new Set();
  const escolher = (posicoes, n) => todos.filter(p => posicoes.includes(p.pos) && !usados.has(p)).sort((a, b) => b.nota - a.nota || b.gols - a.gols).slice(0, n).map(p => (usados.add(p), p));
  // Ordem das linhas: ataque, meio, defesa, goleiro.
  const selecao = [escolher(['PD', 'CA', 'PE'], 3), escolher(['VOL', 'MEI'], 3), escolher(['LD', 'ZAG', 'LE'], 4), escolher(['GOL'], 1)];
  const artilharia = todos.filter(p => p.gols).sort((a, b) => b.gols - a.gols || b.assist - a.assist || b.nota - a.nota).slice(0, 10);
  const caminho = times.map(([tecnico, time]) => {
    const jogos = feitos.filter(j => j.a === time).map(j => { const v = am.ver(j); return { id: j.id, dia: j.dia, adversario: j.b, placar: v.placar, r: v.placar[0] > v.placar[1] ? 'V' : v.placar[0] < v.placar[1] ? 'D' : 'E' }; });
    const n = r => jogos.filter(x => x.r === r).length, pontos = jogos.length ? (n('V') * 3 + n('E')) / (jogos.length * 3) : null;
    const prox = d.jogos.filter(j => j.a === time && j.inicio > Date.now()).sort((a, b) => a.inicio - b.inicio)[0];
    return { tecnico, time, jogos, v: n('V'), e: n('E'), d: n('D'), gp: jogos.reduce((s, x) => s + x.placar[0], 0), gc: jogos.reduce((s, x) => s + x.placar[1], 0),
      aproveitamento: pontos === null ? null : Math.round(pontos * 100),
      clima: pontos === null ? 'Sem jogos ainda' : pontos >= .7 ? 'Voando: chega como favorito' : pontos >= .45 ? 'Confiança em alta, com ressalvas' : pontos >= .25 ? 'Sinal amarelo na comissão' : 'Crise: a torcida está desconfiada',
      artilheiro: artilharia.find(p => p.time === time) || null,
      proximo: prox ? { adversario: prox.b, inicio: prox.inicio, fora: prox.fora || [] } : null };
  });
  return { agora: Date.now(), desde: segunda, jogos: feitos.length, artilharia, selecao, caminho };
}
module.exports = { consequencias, resumoSemana };
