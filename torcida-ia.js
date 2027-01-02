// Súmula simulada. Sai sempre igual para o mesmo jogo e é revelada minuto a minuto.
const am = require('./amistosos');
const niveis = require('./nivel-jogador');
const POS = ['GOL','LD','ZAG','ZAG','LE','VOL','MEI','MEI','PD','CA','PE'];
function detalhar(j, plantel = {}) {
  const r = am.rng('sumula' + j.id), int = n => Math.floor(r() * n), um = l => l[int(l.length)];
  const desfalques = i => new Set(i === 0 ? (j.fora || []).map(x => x.nome) : []);
  const times = [j.a, j.b].map((time, i) => {
    const ausente = desfalques(i);
    const marc = [...new Set(j.gols.filter(g => g.lado === 'ab'[i]).map(g => g.nome))].filter(n => !ausente.has(n));
    const base = (plantel[time] || []).filter(n => !marc.includes(n) && !ausente.has(n) && !((i === 0 ? j.fix : j.fixB) || []).some(p => p.nome === n)), nomes = POS.map((_, k) => base[k] || `Jogador ${k + 1}`);
    const fix = ((i === 0 ? j.fix : j.fixB) || []).filter(p => !ausente.has(p.nome)).slice(0, 11), usados = new Set();
    // Fixos primeiro, na posição deles (ou na vaga livre mais próxima do ataque).
    for (const p of fix) {
      let k = POS.findIndex((x, n) => x === p.pos && !usados.has(n));
      if (k < 0) k = [9, 8, 10, 6, 7, 5, 2, 3, 1, 4].find(n => !usados.has(n));
      if (k === undefined) continue;
      usados.add(k); nomes[k] = p.nome;
    }
    for (const n of marc) { const k = [9, 8, 10, 6, 7, 5, 2, 3, 1, 4].find(x => !usados.has(x)); if (!nomes.includes(n) && k !== undefined) { usados.add(k); nomes[k] = n; } }
    // Tira repetidos vindos do elenco real.
    const vistos = new Set();
    nomes.forEach((n, k) => { if (vistos.has(n)) nomes[k] = base.find(x => !nomes.includes(x)) || `Jogador ${k + 1}`; vistos.add(nomes[k]); });
    return { time, jogadores: nomes.map((nome, k) => {
      const fixo = fix.find(p => niveis.chave(p.nome) === niveis.chave(nome));
      return { nome, pos: POS[k], ...(fixo && { nivel: niveis.nivel(fixo.nivel) }) };
    }), reservas: base.length > 11 ? base.slice(11, 16) : [12, 13, 14, 15, 16].map(k => `Reserva ${k}`) };
  });
  const ev = [], add = (min, tipo, lado, jogador, texto) => ev.push({ min, tipo, lado, jogador, texto });
  const fora = [new Set(), new Set()], amarelo = [new Set(), new Set()];
  const pen = j.gols.findIndex(() => r() < .15);
  j.gols.forEach((g, i) => {
    const l = g.lado === 'a' ? 0 : 1, parceiro = um(times[l].jogadores.slice(5).filter(p => p.nome !== g.nome)).nome;
    if (i === pen) { add(Math.max(1, g.min - 1), 'penalti', l, g.nome, `Pênalti marcado! ${g.nome} vai para a cobrança.`); add(g.min, 'gol', l, g.nome, `GOL de pênalti! ${g.nome} bate com categoria.`); }
    else { add(g.min, 'gol', l, g.nome, um([`GOL! ${g.nome} recebe de ${parceiro} e não perdoa.`, `GOL! ${g.nome} solta a bomba de fora da área.`, `GOL! Cruzamento de ${parceiro} e ${g.nome} testa firme.`, `GOL! ${g.nome} arranca, dribla e toca na saída do goleiro.`])); if (r() < .6) ev[ev.length - 1].assist = parceiro; }
  });
  for (let min = 1; min <= 90; min++) {
    if (r() > .55) continue;
    const l = r() < .5 ? 0 : 1, livres = times[l].jogadores.slice(1).filter(p => !fora[l].has(p.nome));
    const p = um(livres).nome, gk = times[1 - l].jogadores[0].nome, x = r();
    const marcou = j.gols.some(g => g.nome === p);
    if (x < .27) { add(min, 'falta', l, p, `Falta de ${p}.`); if (r() < .25) { const dois = amarelo[l].has(p); if (dois && marcou) continue; add(min, dois ? 'vermelho' : 'amarelo', l, p, dois ? `Segundo amarelo: ${p} está expulso!` : `Cartão amarelo para ${p}.`); amarelo[l].add(p); if (dois) fora[l].add(p); } }
    else if (x < .45) add(min, 'defesa', l, p, um([`${p} finaliza no gol e ${gk} faz grande defesa!`, `${gk} voa para buscar o chute de ${p}.`]));
    else if (x < .62) add(min, 'fora', l, p, um([`${p} chuta por cima.`, `Quase! ${p} manda rente à trave.`, `${p} isola uma chance clara.`]));
    else if (x < .64) add(min, 'trave', l, p, `NA TRAVE! ${p} carimba o poste.`);
    else if (x < .82) add(min, 'escanteio', l, p, `Escanteio cobrado por ${p}.`);
    else if (x < .92) add(min, 'impedimento', l, p, `${p} em posição de impedimento.`);
    else if (x < .935 && !marcou) { add(min, 'vermelho', l, p, `VERMELHO direto para ${p}! Entrada duríssima.`); fora[l].add(p); }
    else if (x < .96 && !marcou && times[l].reservas.length) { const s = times[l].reservas.shift(); add(min, 'lesao', l, p, `${p} sente lesão e sai. Entra ${s}.`); fora[l].add(p); times[l].jogadores.push({ nome: s, pos: 'RES' }); }
    else if (x > .993) add(min, 'penalti_perdido', l, p, `PÊNALTI PERDIDO! ${gk} defende a cobrança de ${p}.`);
  }
  // Substituições táticas: só sai quem não participa de mais nada depois.
  times.forEach((t, l) => [63, 72, 81].forEach(min => {
    const livres = t.jogadores.slice(1, 11).filter(p => !fora[l].has(p.nome) && !((l === 0 ? j.fix : j.fixB) || []).some(f => f.nome === p.nome) && !ev.some(e => e.lado === l && e.min >= min && (e.jogador === p.nome || e.assist === p.nome)));
    if (!livres.length || !t.reservas.length) return;
    const sai = um(livres).nome, entra = t.reservas.shift();
    fora[l].add(sai); t.jogadores.push({ nome: entra, pos: 'RES' }); add(min, 'substituicao', l, sai, `Sai ${sai}, entra ${entra}.`);
  }));
  const posse = Math.round(35 + r() * 30);
  return { times, posse, eventos: ev.sort((a, b) => a.min - b.min) };
}
// Estatísticas, notas e melhor em campo até o minuto atual.
function ate(j, s, min, fim) {
  const ev = s.eventos.filter(e => e.min <= min), c = (l, ...t) => ev.filter(e => e.lado === l && t.includes(e.tipo)).length;
  const gols = [c(0, 'gol'), c(1, 'gol')];
  const posse = Math.max(30, Math.min(70, s.posse + Math.round(Math.sin(min / 11 + s.posse) * 4)));
  const linhas = [['Posse de bola (%)', l => l ? 100 - posse : posse], ['Finalizações', l => c(l, 'gol', 'defesa', 'fora', 'trave', 'penalti_perdido')], ['Chutes no gol', l => c(l, 'gol', 'defesa')], ['Escanteios', l => c(l, 'escanteio')], ['Faltas', l => c(l, 'falta')], ['Impedimentos', l => c(l, 'impedimento')], ['Cartões amarelos', l => c(l, 'amarelo')], ['Cartões vermelhos', l => c(l, 'vermelho')], ['Defesas do goleiro', l => c(1 - l, 'defesa', 'penalti_perdido')], ['Passes', l => Math.round((l ? 100 - posse : posse) * min / 12)], ['Precisão de passes (%)', l => min ? Math.round(68 + (l ? 100 - posse : posse) * .3 + am.rng(j.id + 'passe' + l)() * 6) : 0]];
  const times = s.times.map((t, l) => ({ time: t.time, jogadores: t.jogadores.filter(p => p.pos !== 'RES' || ev.some(e => (e.tipo === 'lesao' || e.tipo === 'substituicao') && e.lado === l && e.texto.includes(`entra ${p.nome}.`) || e.tipo === 'lesao' && e.lado === l && e.texto.includes(`Entra ${p.nome}.`))).map(p => {
    const meus = ev.filter(e => e.lado === l && e.jogador === p.nome), n = t => meus.filter(e => e.tipo === t).length, acaso = am.rng(j.id + p.nome)();
    const assist = ev.filter(e => e.lado === l && e.assist === p.nome).length;
    let nota = 5.9 + acaso * 1.2 + n('gol') * 1.2 + assist * .7 + n('defesa') * .15 + n('trave') * .2 - n('amarelo') * .3 - n('vermelho') * 1.8 - n('penalti_perdido') * 1.2;
    if (p.nivel != null) {
      const forma = am.rng(j.id + p.nome + 'forma')() * 1.1 - .55;
      nota += niveis.bonusNota(p.nivel) + forma;
    }
    if (p.pos === 'GOL') nota += c(1 - l, 'defesa') * .25 + c(1 - l, 'penalti_perdido') - gols[1 - l] * .4;
    if (/ZAG|LD|LE/.test(p.pos)) nota += gols[1 - l] ? -.2 * gols[1 - l] : .5;
    if (fim) nota += Math.sign(gols[l] - gols[1 - l]) * .3;
    return { ...p, saiu: n('lesao') + n('substituicao') > 0, gols: n('gol'), assist, amarelo: n('amarelo') > 0, vermelho: n('vermelho') > 0, nota: Math.round(Math.max(3, Math.min(10, nota)) * 10) / 10, time: t.time };
  }) }));
  const banco = s.times.map((t, l) => [...t.reservas, ...t.jogadores.filter(p => p.pos === 'RES' && !times[l].jogadores.some(x => x.nome === p.nome)).map(p => p.nome)]);
  return { banco, eventos: ev.reverse(), estatisticas: linhas.map(([nome, f]) => [nome, f(0), f(1)]), times, melhor: min > 0 ? times.flatMap(t => t.jogadores).sort((a, b) => b.nota - a.nota)[0] : null };
}
module.exports = { detalhar, ate };
