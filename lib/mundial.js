// Copa do Mundo no formato de 48 seleções: 12 grupos, 2 primeiros + 8 melhores terceiros, 16-avos.
const am = require('./amistosos');
const L = 'ABCDEFGHIJKL';
// Confrontos oficiais dos 16-avos, na ordem do chaveamento (vizinhos se cruzam na fase seguinte).
const R32 = [['1E','3ABCDF'],['1I','3CDFGH'],['2A','2B'],['1F','2C'],['2K','2L'],['1H','2J'],['1D','3BEFIJ'],['1G','3AEHIJ'],['1C','2F'],['2E','2I'],['1A','3CEFHI'],['1L','3EHIJK'],['1J','2H'],['2D','2G'],['1B','3EFGIJ'],['1K','3DEIJL']];
const FASES = ['16-avos', 'Oitavas', 'Quartas', 'Semifinal', 'Final'];
const s = (v, n = 40) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const gol = v => v === '' || v == null || !(+v >= 0) ? null : Math.min(30, Math.floor(+v));

function limpar(e) {
  return { id: +e.id || Date.now(), grupos: [...L].map((_, i) => { const g = e.grupos?.[i] || {}; return { times: [0, 1, 2, 3].map(k => s(g.times?.[k])), definido: !!g.definido, passa3: !!g.passa3 }; }),
    placares: Object.fromEntries(Object.entries(e.placares || {}).slice(0, 40).map(([k, p]) => [s(k, 10), { times: s(p.times, 90), g: [gol(p.g?.[0]), gol(p.g?.[1])], p: [gol(p.p?.[0]), gol(p.p?.[1])] }])) };
}
// Sorteia os 6 jogos até a classificação bater com a ordem escolhida no admin.
function tabela(id, i, g) {
  const linhas = g.times.map(time => ({ time, j: 0, v: 0, e: 0, d: 0, gp: 0, gc: 0, sg: 0, pts: 0 }));
  if (!g.definido || g.times.some(t => !t)) return linhas;
  const r = am.rng(`${id}${i}${g.times.join()}${g.passa3}`), gols = m => { let n = 0, p = 1; const lim = Math.exp(-m); while ((p *= r()) > lim && n < 6) n++; return n; };
  for (let tent = 0; tent < 8000; tent++) {
    const t = linhas.map(x => ({ ...x }));
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      const ga = gols(1.45 + (b - a) * .25), gb = gols(Math.max(.4, 1.15 - (b - a) * .25));
      for (const [x, f, c] of [[t[a], ga, gb], [t[b], gb, ga]]) { x.j++; x.gp += f; x.gc += c; x.sg = x.gp - x.gc; if (f > c) { x.v++; x.pts += 3; } else if (f < c) x.d++; else { x.e++; x.pts++; } }
    }
    const ok = t.every((x, k) => !k || (t[k - 1].pts - x.pts || t[k - 1].sg - x.sg || t[k - 1].gp - x.gp) > 0);
    if (ok && (g.passa3 ? t[2].pts >= 4 : t[2].pts <= 3)) return t;
  }
  return linhas;
}
// Encaixa os 8 terceiros sem repetir grupo, seguindo as opções de cada confronto.
function terceiros(grupos) {
  const vagas = R32.map((m, i) => [i, m[1]]).filter(x => x[1][0] === '3'), escolhidos = grupos.filter(g => g.passa3).map(g => g.letra);
  if (escolhidos.length !== 8) return {};
  for (const livre of [false, true]) {
    const res = {}, usado = new Set();
    const tentar = n => n === vagas.length || escolhidos.some(l => {
      if (usado.has(l) || (!livre && !vagas[n][1].includes(l))) return false;
      usado.add(l); res[vagas[n][0]] = l;
      if (tentar(n + 1)) return true;
      usado.delete(l); return false;
    });
    if (tentar(0)) return res;
  }
  return {};
}
function montar(e) {
  const grupos = e.grupos.map((g, i) => ({ letra: L[i], definido: g.definido, passa3: g.definido && g.passa3, linhas: tabela(e.id, i, g) }));
  const prontos = grupos.every(g => g.definido) && grupos.filter(g => g.passa3).length === 8, t3 = prontos ? terceiros(grupos) : {};
  const vaga = (c, i) => {
    const g = grupos[L.indexOf(c[0] === '3' ? t3[i] || 'A' : c[1])], nome = prontos ? g.linhas[c[0] - 1].time : '';
    return { time: nome, vaga: c[0] === '3' ? (t3[i] ? '3º ' + t3[i] : '3º') : `${c[0]}º ${c[1]}` };
  };
  const jogo = (id, a, b) => {
    const chave = `${a.time}|${b.time}`, p = e.placares[id], vale = a.time && b.time && p?.times === chave;
    const j = { id, a, b, chave, g: vale ? p.g : [null, null], p: vale ? p.p : [null, null], venceu: '' };
    if (vale && p.g[0] != null && p.g[1] != null) { const d = p.g[0] - p.g[1] || (p.p[0] ?? 0) - (p.p[1] ?? 0); j.venceu = d > 0 ? a.time : d < 0 ? b.time : ''; }
    return j;
  };
  const fases = [R32.map((m, i) => jogo('0-' + i, vaga(m[0], i), vaga(m[1], i)))];
  for (let f = 1; f < 5; f++) { const ant = fases[f - 1]; fases.push(ant.filter((_, i) => i % 2 === 0).map((x, i) => jogo(`${f}-${i}`, { time: x.venceu }, { time: ant[i * 2 + 1].venceu }))); }
  const perdedor = j => ({ time: j.venceu ? (j.venceu === j.a.time ? j.b.time : j.a.time) : '' });
  const terceiro = jogo('3o', perdedor(fases[3][0]), perdedor(fases[3][1]));
  return { id: e.id, grupos, fases: fases.map((jogos, i) => ({ nome: FASES[i], jogos })), terceiro, campeao: fases[4][0].venceu };
}
const publico = d => ({ edicoes: d.edicoes.map((e, i) => ({ ...montar(e), numero: d.edicoes.length - i })) });
function resumo(d) {
  if (!d?.edicoes?.length) return '';
  const e = montar(d.edicoes[0]), jogos = [...e.fases.flatMap(f => f.jogos.map(j => [f.nome, j])), ['3º lugar', e.terceiro]].filter(x => x[1].venceu);
  return `\nCOPA DO MUNDO ${e.campeao ? `encerrada, campeão ${e.campeao}` : 'em andamento'} (fatos informados pelo dono). Grupos definidos: ${e.grupos.filter(g => g.definido).map(g => `${g.letra}: ${g.linhas.slice(0, 2).map(x => x.time).join(' e ')} na frente`).join('; ') || 'nenhum'}. Mata-mata: ${jogos.slice(-10).map(([f, j]) => `${f}: ${j.a.time} ${j.g[0]}x${j.g[1]} ${j.b.time}`).join('; ') || 'ainda não começou'}.`;
}
module.exports = { limpar, montar, publico, resumo };
