// Amistosos de segunda a sexta. O sorteio depende só da data e da seleção, então dá sempre o mesmo resultado.
const DUR = 1800000;
const niveis = require('./nivel-jogador');
const FORCA = Object.fromEntries('Argentina:92,França:92,Espanha:92,Brasil:90,Inglaterra:89,Portugal:88,Holanda:87,Alemanha:86,Itália:84,Bélgica:83,Croácia:83,Uruguai:83,Colômbia:82,Marrocos:82,Suíça:80,Dinamarca:80,Japão:79,Senegal:79,México:78,Estados Unidos:77,Áustria:78,Turquia:77,Equador:77,Noruega:79,Sérvia:75,Polônia:75,Suécia:75,Coreia do Sul:76,Nigéria:76,Paraguai:74,Chile:73,Egito:74,Gana:72,Hungria:75,Grécia:74,Macedônia do Norte:66,Lituânia:58,Guatemala:58,Omã:62,Camboja:45,Gibraltar:35,Madagascar:56,Vietnã:58,Palestina:60,San Marino:30,Moldávia:54,Nova Caledônia:42'.split(',').map(x => x.split(':')).map(([n, f]) => [n, +f]));
for (const [n, f] of [['China', 60], ['Canadá', 76], ['Andorra', 38], ['Ilhas Faroé', 50], ['Índia', 52], ['Jamaica', 66]]) FORCA[n] ??= f;
const forcaTecnico = (base, r) => Math.min(90, Math.max(base + 7, 80)) + (r() - .5) * 16;
const agoraSP = () => new Date(Date.now() - 108e5).toISOString().slice(0, 10);
function rng(texto) { let h = [...texto].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); return () => { h = h + 0x6D2B79F5 >>> 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const atual = v => String(v || '').split(',').pop().trim();

async function selecoes(cfg, io) {
  const t = (await io.ler('extras.json', {})).tecnicos || [];
  const de = (re, reserva, k) => cfg.fixo && atual(t.find(x => re.test(x.nome))?.selecao) === (cfg.visto?.[k] ?? atual(t.find(x => re.test(x.nome))?.selecao)) ? reserva : atual(t.find(x => re.test(x.nome))?.selecao) || reserva;
  return [['Fedo Scafaldi', de(/fedo/i, cfg.timeFedo, 'fedo')], ['Andrey Djangovsky', de(/andrey/i, cfg.timeAndrey, 'andrey')]];
}
// Jogadores fixos de cada técnico (cadastrados no admin) valem mais que as estatísticas.
const PESO = { CA: 6, PD: 5, PE: 5, MEI: 4, VOL: 2, LD: 1.5, LE: 1.5, ZAG: 1, GOL: 0 };
const chaveTec = t => /fedo/i.test(t) ? 'fedo' : 'andrey';
const fixos = async (io, tecnico) => (await io.ler('escalacao.json', {}))[chaveTec(tecnico)] || [];
async function elenco(io, time, tecnico) {
  const f = tecnico ? await fixos(io, tecnico) : [];
  if (f.some(p => PESO[p.pos])) return f.filter(p => PESO[p.pos]).map(p => [p.nome, PESO[p.pos] * niveis.pesoGol(p.nivel)]);
  for (const f of ['estatisticas.json', 'extras.json']) {
    const l = ((await io.ler(f, {})).jogadores || []).filter(j => atual(j.selecao) === time);
    if (l.length) return l.map(j => [j.nome, Math.sqrt((+j.gols || 0) + 4)]);
  }
  return [];
}
function placarAleatorio(r, media) { let n = 0, p = 1; const L = Math.exp(-media); while ((p *= r()) > L && n < 7) n++; return n; }
// Dia útil: 2 jogos por seleção. Sábado: 1 por seleção, das 7h às 13h. Sempre com 2 h entre um começo e outro.
async function criarDia(dia, times, io) {
  const r = rng('v2' + dia + times.map(t => t[1]).join()), sabado = new Date(dia).getUTCDay() === 6;
  const livres = Object.keys(FORCA).filter(n => !times.some(t => t[1] === n));
  const rivais = livres.filter(n => FORCA[n] >= 72), menores = livres.filter(n => FORCA[n] < 72 || n === 'Canadá');
  const sortear = () => { const f = r() < .2 ? menores : rivais; return f.splice(Math.floor(r() * f.length), 1)[0]; };
  let agenda;
  if (sabado) {
    const m = [0, 1].map(() => Math.floor(r() * 211)).sort((a, b) => a - b), comeca = r() < .5 ? 0 : 1;
    agenda = m.map((x, n) => [times[(n + comeca) % 2], 420 + x + 120 * n]);
  }
  else {
    const folgas = [0, 1, 2, 3].map(() => Math.floor(r() * 301)).sort((a, b) => a - b), comeca = r() < .5 ? 0 : 1;
    agenda = folgas.map((m, n) => [times[(n + comeca) % 2], 480 + m + 120 * n]);
  }
  const jogos = [];
  for (const [i, [[tecnico, time], minuto, adv]] of agenda.entries()) {
    const rival = adv ? adv[1] : sortear(), craques = await elenco(io, time, tecnico), fix = await fixos(io, tecnico), fixB = adv ? await fixos(io, adv[0]) : [];
    const deles = adv ? await elenco(io, rival, adv[0]) : [];
    const dif = forcaTecnico(FORCA[time] || 55, r) + niveis.equipe(fix) - (adv ? forcaTecnico(FORCA[rival] || 55, r) + niveis.equipe(fixB) : FORCA[rival]), gols = [];
    for (const lado of ['a', 'b']) {
      const n = placarAleatorio(r, Math.min(4, Math.max(.3, 1.3 * Math.exp((lado === 'a' ? dif : -dif) / 30))));
      for (let k = 0; k < n; k++) {
        let nome = `Camisa ${[7, 9, 10, 11, 19][Math.floor(r() * 5)]}`;
        const quem = lado === 'a' ? craques : deles;
        if (quem.length) { let x = r() * quem.reduce((s, c) => s + c[1], 0); nome = (quem.find(c => (x -= c[1]) <= 0) || quem[0])[0]; }
        gols.push({ min: 2 + Math.floor(r() * 88), lado, nome });
      }
    }
    jogos.push({ fix, id: `${dia}-${i}`, dia, a: time, b: rival, tecnico: adv ? `${tecnico} x ${adv[0]}` : tecnico, ...(adv && { classico: 1, fixB }), inicio: Date.parse(`${dia}T00:00:00-03:00`) + minuto * 60000, gols: gols.sort((x, y) => x.min - y.min) });
  }
  return jogos;
}
let cache;
async function guardar(io, d) { await io.gravar('amistosos.json', d); cache = { q: Date.now(), d }; }
// Cria o dia de hoje e os dias úteis que ninguém visitou.
const sincronizar = (cfg, io) => criarPendentes(cfg, io);
async function criarPendentes(cfg, io) {
  if (!cache || Date.now() - cache.q > 20000) cache = { q: Date.now(), d: await io.ler('amistosos.json', { ultimo: '', jogos: [] }) };
  const d = cache.d, hoje = agoraSP();
  if (d.ultimo >= hoje) {
    const times = await selecoes(cfg, io), atual = Object.fromEntries(times);
    const velhos = d.jogos.filter(j => j.inicio > Date.now() && (j.classico || atual[j.tecnico] !== j.a || atual[j.tecnico] === j.b));
    if (velhos.length) {
      const novos = await criarDia(hoje, times, io), usados = new Set();
      // Mantém o horário de cada jogo e troca seleção, adversário e gols.
      for (const v of velhos.filter(x => !x.classico)) {
        const n = novos.find(x => x.tecnico === v.tecnico && !usados.has(x)) || novos.find(x => x.tecnico === v.tecnico);
        if (!n) continue;
        usados.add(n); Object.assign(v, { a: n.a, b: n.b, gols: n.gols, fix: n.fix });
      }
      if (velhos.some(x => x.classico)) d.jogos = d.jogos.filter(x => !velhos.includes(x) || !x.classico).concat(novos.filter(n => n.inicio > Date.now())).sort((x, y) => y.inicio - x.inicio);
      await guardar(io, d);
    }
    return d;
  }
  const dias = [];
  for (let t = Date.parse(hoje), n = 0; n < 16; t -= 864e5, n++) {
    const dia = new Date(t).toISOString().slice(0, 10);
    if (dia <= d.ultimo) break;
    if (new Date(t).getUTCDay() !== 0) dias.unshift(dia);
    if (!d.ultimo) break;
  }
  const times = await selecoes(cfg, io);
  for (const dia of dias) d.jogos.push(...await criarDia(dia, times, io));
  d.ultimo = hoje; d.jogos = d.jogos.sort((x, y) => y.inicio - x.inicio).slice(0, 120);
  await guardar(io, d);
  return d;
}
function ver(j, agora = Date.now()) {
  const t = agora - j.inicio, status = t < 0 ? 'agendado' : t < DUR ? 'ao_vivo' : 'fim';
  const gols = j.gols.filter(g => t >= g.min / 90 * DUR);
  return { fora: j.fora || [], id: j.id, dia: j.dia, a: j.a, b: j.b, tecnico: j.tecnico, inicio: j.inicio, status, min: Math.max(0, Math.min(90, Math.floor(t / DUR * 90))), placar: ['a', 'b'].map(l => gols.filter(g => g.lado === l).length), gols };
}
const publico = d => { const l = d.jogos.map(j => ver(j)); return { agora: Date.now(), hoje: l.filter(j => j.dia === agoraSP()).reverse(), historico: l.filter(j => j.status === 'fim') }; };
const linha = j => `${j.dia}: ${j.a} (${j.tecnico}) ${j.placar[0]} x ${j.placar[1]} ${j.b}${j.status === 'ao_vivo' ? ' (rolando agora)' : ''}. Gols: ${j.gols.map(g => `${g.nome} ${g.min}' (${j[g.lado]})`).join(', ') || 'nenhum'}`;
// Só os jogos de hoje já divulgados.
const futuros = d => {
  const l = (d?.jogos || []).filter(j => j.dia === agoraSP() && j.inicio > Date.now()).sort((a, b) => a.inicio - b.inicio);
  return l.length ? `\nAMISTOSOS DE HOJE ainda por jogar (expectativa e palpites; sem placar):\n${l.map(j => `HOJE às ${new Date(j.inicio - 108e5).toISOString().slice(11, 16)}: ${j.a} (${j.tecnico}) x ${j.b}${j.fora?.length ? ' (desfalques: ' + j.fora.map(x => `${x.nome} ${x.motivo}`).join(', ') + ')' : ''}`).join('\n')}` : '';
};
const passados = d => { const l = (d?.jogos || []).map(j => ver(j)).filter(j => j.status !== 'agendado').slice(0, 6); return l.length ? `\nAMISTOSOS (fatos oficiais):\n${l.map(linha).join('\n')}` : ''; };
// Troca "Camisa N" pelo nome de um jogador real da seleção.
// Aplica a nova escalação aos jogos que ainda não começaram.
async function reescalar(d, io) {
  for (const j of d.jogos.filter(x => x.inicio > Date.now())) {
    j.fix = await fixos(io, j.tecnico);
    if (j.classico) {
      const tecnicoB = j.tecnico.split(' x ')[1] || 'Andrey';
      j.fixB = await fixos(io, tecnicoB);
      const lb = await elenco(io, j.b, tecnicoB), rb = rng(j.id + 'fixb'), tb = lb.reduce((s, c) => s + c[1], 0);
      if (lb.length) for (const g of j.gols.filter(g => g.lado === 'b')) { let x = rb() * tb; g.nome = (lb.find(c => (x -= c[1]) <= 0) || lb[0])[0]; }
    }
    const tecnicoA = j.tecnico.split(' x ')[0];
    j.fix = await fixos(io, tecnicoA);
    const l = await elenco(io, j.a, tecnicoA), r = rng(j.id + 'fix'), total = l.reduce((s, c) => s + c[1], 0);
    if (l.length) for (const g of j.gols.filter(g => g.lado === 'a')) { let x = r() * total; g.nome = (l.find(c => (x -= c[1]) <= 0) || l[0])[0]; }
  }
  await guardar(io, d);
}
async function nomear(d, io) {
  const sem = d.jogos.filter(j => j.gols.some(g => g.nome.startsWith('Camisa')));
  if (!sem.length || !io.atacantes) return;
  const nomes = await io.atacantes([...new Set(sem.flatMap(j => [j.a, j.b]))]);
  let mudou = false;
  for (const j of sem) { const r = rng(j.id); for (const g of j.gols) { const l = nomes[g.lado === 'a' ? j.a : j.b]; if (g.nome.startsWith('Camisa') && l?.length) { g.nome = l[Math.floor(r() * l.length)]; mudou = true; } } }
  if (mudou) await guardar(io, d);
}
const resumo = d => passados(d) + futuros(d);
module.exports = { reescalar, criarDia, agoraSP, forcaTecnico, nomear, rng, elenco, placar: placarAleatorio, sincronizar, guardar, selecoes, publico, resumo, ver, linha, DUR };
