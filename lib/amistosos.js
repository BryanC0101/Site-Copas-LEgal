// Amistosos de segunda a sexta. O sorteio depende só da data e da seleção, então dá sempre o mesmo resultado.
const DUR = 120000;
const FORCA = Object.fromEntries('Argentina:92,França:92,Espanha:92,Brasil:90,Inglaterra:89,Portugal:88,Holanda:87,Alemanha:86,Itália:84,Bélgica:83,Croácia:83,Uruguai:83,Colômbia:82,Marrocos:82,Suíça:80,Dinamarca:80,Japão:79,Senegal:79,México:78,Estados Unidos:77,Áustria:78,Turquia:77,Equador:77,Noruega:79,Sérvia:75,Polônia:75,Suécia:75,Coreia do Sul:76,Nigéria:76,Paraguai:74,Chile:73,Egito:74,Gana:72,Hungria:75,Grécia:74,Macedônia do Norte:66,Lituânia:58,Guatemala:58,Omã:62,Camboja:45,Gibraltar:35,Madagascar:56,Vietnã:58,Palestina:60,San Marino:30,Moldávia:54,Nova Caledônia:42'.split(',').map(x => x.split(':')).map(([n, f]) => [n, +f]));
const agoraSP = () => new Date(Date.now() - 108e5).toISOString().slice(0, 10);
function rng(texto) { let h = [...texto].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return () => { h = h + 0x6D2B79F5 >>> 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const atual = v => String(v || '').split(',').pop().trim();

async function selecoes(cfg, io) {
  const t = (await io.ler('extras.json', {})).tecnicos || [];
  const de = (re, reserva) => atual(t.find(x => re.test(x.nome))?.selecao) || reserva;
  return [['Fedo Scafaldi', de(/fedo/i, cfg.timeFedo)], ['Andrey Djangovsky', de(/andrey/i, cfg.timeAndrey)]];
}
async function elenco(io, time) {
  for (const f of ['estatisticas.json', 'extras.json']) {
    const l = ((await io.ler(f, {})).jogadores || []).filter(j => atual(j.selecao) === time);
    if (l.length) return l.map(j => [j.nome, Math.sqrt((+j.gols || 0) + 4)]);
  }
  return [];
}
function placarAleatorio(r, media) { let n = 0, p = 1; const L = Math.exp(-media); while ((p *= r()) > L && n < 7) n++; return n; }
async function criarDia(dia, times, io) {
  const r = rng(dia + times.map(t => t[1]).join());
  const primeiro = 480 + Math.floor(r() * 661);
  let segundo; do segundo = 480 + Math.floor(r() * 661); while (Math.abs(segundo - primeiro) < 65);
  const horas = r() < .5 ? [primeiro, segundo] : [segundo, primeiro];
  const rivais = Object.keys(FORCA).filter(n => FORCA[n] >= 72 && !times.some(t => t[1] === n));
  const jogos = [];
  for (const [i, [tecnico, time]] of times.entries()) {
    const rival = rivais.splice(Math.floor(r() * rivais.length), 1)[0], craques = await elenco(io, time);
    const dif = (FORCA[time] || 55) + (craques.length ? 5 : 0) - FORCA[rival], gols = [];
    for (const lado of ['a', 'b']) {
      const n = placarAleatorio(r, Math.min(4, Math.max(.3, 1.3 * Math.exp((lado === 'a' ? dif : -dif) / 30))));
      for (let k = 0; k < n; k++) {
        let nome = `Camisa ${[7, 9, 10, 11, 19][Math.floor(r() * 5)]}`;
        if (lado === 'a' && craques.length && r() < .8) { let x = r() * craques.reduce((s, c) => s + c[1], 0); nome = (craques.find(c => (x -= c[1]) <= 0) || craques[0])[0]; }
        gols.push({ min: 2 + Math.floor(r() * 88), lado, nome });
      }
    }
    jogos.push({ id: `${dia}-${i}`, dia, a: time, b: rival, tecnico, inicio: Date.parse(`${dia}T00:00:00-03:00`) + horas[i] * 60000, gols: gols.sort((x, y) => x.min - y.min) });
  }
  return jogos;
}
let cache;
async function guardar(io, d) { await io.gravar('amistosos.json', d); cache = { q: Date.now(), d }; }
// Cria o dia de hoje e os dias úteis que ninguém visitou.
async function sincronizar(cfg, io) {
  const d = await criarPendentes(cfg, io), times = await selecoes(cfg, io);
  // Prévia do próximo dia útil (mesmo sorteio que será usado nele), sem os gols.
  let t = Date.parse(agoraSP()) + 864e5; while ([0, 6].includes(new Date(t).getUTCDay())) t += 864e5;
  const dia = new Date(t).toISOString().slice(0, 10), chave = dia + times.map(x => x[1]).join();
  if (d.chave !== chave) { d.proximo = (await criarDia(dia, times, io)).map(({ gols, ...j }) => j); d.chave = chave; await guardar(io, d); }
  return d;
}
async function criarPendentes(cfg, io) {
  if (!cache || Date.now() - cache.q > 20000) cache = { q: Date.now(), d: await io.ler('amistosos.json', { ultimo: '', jogos: [] }) };
  const d = cache.d, hoje = agoraSP();
  if (d.ultimo >= hoje) return d;
  const dias = [];
  for (let t = Date.parse(hoje), n = 0; n < 16; t -= 864e5, n++) {
    const dia = new Date(t).toISOString().slice(0, 10);
    if (dia <= d.ultimo) break;
    if (![0, 6].includes(new Date(t).getUTCDay())) dias.unshift(dia);
    if (!d.ultimo) break;
  }
  const times = await selecoes(cfg, io);
  for (const dia of dias) d.jogos.push(...await criarDia(dia, times, io));
  d.ultimo = hoje; d.jogos = d.jogos.sort((x, y) => y.inicio - x.inicio).slice(0, 22);
  await guardar(io, d);
  return d;
}
function ver(j, agora = Date.now()) {
  const t = agora - j.inicio, status = t < 0 ? 'agendado' : t < DUR ? 'ao_vivo' : 'fim';
  const gols = j.gols.filter(g => t >= g.min / 90 * DUR);
  return { id: j.id, dia: j.dia, a: j.a, b: j.b, tecnico: j.tecnico, inicio: j.inicio, status, min: Math.max(0, Math.min(90, Math.floor(t / DUR * 90))), placar: ['a', 'b'].map(l => gols.filter(g => g.lado === l).length), gols };
}
const publico = d => { const l = d.jogos.map(j => ver(j)); return { agora: Date.now(), hoje: l.filter(j => j.dia === agoraSP()).reverse(), historico: l.filter(j => j.status === 'fim').slice(0, 20) }; };
const linha = j => `${j.dia}: ${j.a} (${j.tecnico}) ${j.placar[0]} x ${j.placar[1]} ${j.b}${j.status === 'ao_vivo' ? ' (rolando agora)' : ''}. Gols: ${j.gols.map(g => `${g.nome} ${g.min}' (${j[g.lado]})`).join(', ') || 'nenhum'}`;
const futuros = d => {
  const l = [...(d?.jogos || []), ...(d?.proximo || [])].filter(j => j.inicio > Date.now() && !(j.gols && (d.proximo || []).includes(j))).sort((a, b) => a.inicio - b.inicio).slice(0, 4);
  return l.length ? `\nPRÓXIMOS AMISTOSOS (ainda não aconteceram: expectativa, palpites, medo, provocação; nunca invente placar):\n${l.map(j => `${new Date(j.inicio - 108e5).toISOString().slice(0, 16).replace('T', ' às ')}: ${j.a} (${j.tecnico}) x ${j.b}`).join('\n')}` : '';
};
const passados = d => { const l = (d?.jogos || []).map(j => ver(j)).filter(j => j.status !== 'agendado').slice(0, 6); return l.length ? `\nAMISTOSOS (fatos oficiais):\n${l.map(linha).join('\n')}` : ''; };
// Troca "Camisa N" pelo nome de um jogador real da seleção.
async function nomear(d, io) {
  const sem = d.jogos.filter(j => j.gols.some(g => g.nome.startsWith('Camisa')));
  if (!sem.length || !io.atacantes) return;
  const nomes = await io.atacantes([...new Set(sem.flatMap(j => [j.a, j.b]))]);
  let mudou = false;
  for (const j of sem) { const r = rng(j.id); for (const g of j.gols) { const l = nomes[g.lado === 'a' ? j.a : j.b]; if (g.nome.startsWith('Camisa') && l?.length) { g.nome = l[Math.floor(r() * l.length)]; mudou = true; } } }
  if (mudou) await guardar(io, d);
}
const resumo = d => passados(d) + futuros(d);
module.exports = { nomear, rng, elenco, placar: placarAleatorio, sincronizar, guardar, selecoes, publico, resumo, ver, linha, DUR };
