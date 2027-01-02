'use strict';
// 70 representa o jogador de referência. Os valores são guardados com a escalação.
const PADRAO = 70;
const nivel = v => v === '' || v == null || !Number.isFinite(Number(v))
  ? PADRAO : Math.max(0, Math.min(100, Math.round(Number(v))));
const chave = n => String(n || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const pesoGol = v => Math.max(.55, Math.min(1.85, Math.exp((nivel(v) - PADRAO) / 45)));
// A média do elenco fixo altera pouco a força coletiva, mesmo com onze jogadores fortes.
function equipe(jogadores = []) {
  return Math.max(-3.5, Math.min(3.5, jogadores.slice(0, 11).reduce((s, p) => s + nivel(p.nivel) - PADRAO, 0) / 11 * .12));
}
const bonusNota = v => (nivel(v) - PADRAO) * .015;
module.exports = { PADRAO, nivel, chave, pesoGol, equipe, bonusNota };
