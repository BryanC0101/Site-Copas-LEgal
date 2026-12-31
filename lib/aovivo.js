const s = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '';
const TIPOS = { inicio: 'Começa o jogo', gol: 'GOL', penalti_gol: 'GOL de pênalti', gol_contra: 'Gol contra', perdeu: 'Gol perdido', defesa: 'Defesaça', penalti_perdido: 'Pênalti perdido', amarelo: 'Cartão amarelo', vermelho: 'Cartão vermelho', virada: 'Virada', substituicao: 'Substituição', lance: 'Lance', intervalo: 'Intervalo', segundo: 'Começa o 2º tempo', prorrogacao: 'Prorrogação', disputa: 'Disputa de pênaltis', disputa_gol: 'Converteu na disputa', disputa_erro: 'Errou na disputa', fim: 'Fim de jogo' };
const FASES = ['Fase de grupos', '16-avos de final', 'Oitavas de final', 'Quartas de final', 'Semifinal', 'Disputa do 3º lugar', 'Final'];
function alterar(j, c) {
  if (c.op === 'criar') {
    const a = s(c.a, 40), b = s(c.b, 40);
    if (!a || !b) throw Object.assign(new Error('Informe as duas seleções.'), { status: 400 });
    const copa = c.tipo === 'copa';
    j = { id: Date.now(), a, b, competicao: copa ? 'Copa do Mundo' : 'Amistoso', fase: copa && FASES.includes(c.fase) ? c.fase : '', fim: 0, eventos: [] };
  } else if (c.op === 'remover') return null;
  else if (!j) throw Object.assign(new Error('Crie uma partida primeiro.'), { status: 400 });
  else if (c.op === 'evento' && TIPOS[c.tipo]) {
    j.eventos.push({ id: Date.now(), tipo: c.tipo, rotulo: TIPOS[c.tipo], lado: ['a', 'b'].includes(c.lado) ? c.lado : '', min: s(c.min, 8), jogador: s(c.jogador, 50), texto: s(c.texto, 300) });
    if (c.tipo === 'fim') j.fim = Date.now();
  } else if (c.op === 'apagar') { j.eventos = j.eventos.filter(e => e.id !== c.eid); if (!j.eventos.some(e => e.tipo === 'fim')) j.fim = 0; }
  const soma = (lado, tipos, contra) => j.eventos.filter(e => (e.lado === lado && tipos.includes(e.tipo)) || (contra && e.tipo === 'gol_contra' && e.lado && e.lado !== lado)).length;
  j.placar = [soma('a', ['gol', 'penalti_gol'], true), soma('b', ['gol', 'penalti_gol'], true)];
  j.penaltis = j.eventos.some(e => e.tipo.startsWith('disputa')) ? [soma('a', ['disputa_gol']), soma('b', ['disputa_gol'])] : null;
  return j;
}
function resumo(j) {
  if (!j) return '';
  return `\nPARTIDA ${j.fim ? 'ENCERRADA' : 'AO VIVO AGORA'} (fato real informado pelo dono do site): ${j.a} ${j.placar[0]} x ${j.placar[1]} ${j.b}${j.penaltis ? ` (pênaltis ${j.penaltis.join(' x ')})` : ''}, ${j.competicao} ${j.fase}.\n` +
    j.eventos.slice(-12).map(e => `${e.min ? e.min + "' " : ''}${e.rotulo} ${e.lado ? j[e.lado] : ''} ${e.jogador} ${e.texto}`).join('\n');
}
module.exports = { alterar, resumo };
