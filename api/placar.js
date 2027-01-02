'use strict';
// API do placar ao vivo do PES. Separada de api/index.js: não usa GitHub e não gera commits nem deploys.
const crypto = require('node:crypto');

// Seleções: número do time no PES 2021 → nome. O cadastro manual tem prioridade.
const SELECOES = {1165:'Albânia',1166:'Andorra',1167:'Armênia',21:'Áustria',1168:'Azerbaijão',1169:'Bielorrússia',9:'Bélgica',1170:'Bósnia',27:'Bulgária',24:'Croácia',1171:'Chipre',13:'República Tcheca',15:'Dinamarca',5:'Inglaterra',1172:'Estônia',1173:'Ilhas Faroé',18:'Finlândia',8:'França',1174:'Geórgia',14:'Alemanha',5439:'Gibraltar',28:'Grécia',22:'Hungria',1175:'Islândia',1164:'Israel',12:'Itália',1176:'Cazaquistão',5440:'Kosovo',59:'Letônia',1177:'Liechtenstein',1178:'Lituânia',1179:'Luxemburgo',1181:'Malta',1182:'Moldávia',1551:'Montenegro',10:'Holanda',1180:'Macedônia do Norte',2:'Irlanda do Norte',16:'Noruega',19:'Polônia',6:'Portugal',1:'Irlanda',26:'Romênia',31:'Rússia',1183:'San Marino',3:'Escócia',1550:'Sérvia',20:'Eslováquia',23:'Eslovênia',7:'Espanha',17:'Suécia',11:'Suíça',29:'Turquia',30:'Ucrânia',4:'País de Gales',50:'Argentina',1128:'Bolívia',45:'Brasil',47:'Chile',44:'Colômbia',51:'Equador',48:'Paraguai',46:'Peru',49:'Uruguai',1129:'Venezuela',1099:'Canadá',42:'Costa Rica',1124:'Curaçao',1107:'Guatemala',43:'Honduras',41:'Jamaica',40:'México',1113:'Panamá',39:'Estados Unidos',1040:'Argélia',1044:'Burquina Faso',36:'Camarões',1046:'Cabo Verde',1051:'Costa do Marfim',1050:'RD Congo',34:'Egito',1056:'Gabão',1058:'Gana',1059:'Guiné',1067:'Mali',32:'Marrocos',35:'Nigéria',38:'Senegal',37:'África do Sul',33:'Tunísia',1083:'Zâmbia',57:'Austrália',54:'China',1009:'Indonésia',55:'Irã',1010:'Iraque',52:'Japão',1011:'Jordânia',1013:'Kuwait',1015:'Líbano',1141:'Nova Zelândia',1012:'Coreia do Norte',1022:'Omã',1026:'Catar',56:'Arábia Saudita',53:'Coreia do Sul',1031:'Tailândia',1032:'Emirados Árabes Unidos',1184:'Uzbequistão'};
const K_JOGO = 'pes:jogo', K_TIMES = 'pes:times', K_EVENTOS = 'pes:eventos';
const K_COMPETICAO = 'pes:competicao', K_HISTORICO = 'pes:historico';
const SEMANA = 7 * 24 * 3600;
const SEM_SINAL = 45e3, ENCERRA = 180e3, SOME = 30 * 60e3; // avisa, encerra e retira da página
const TIPOS = ['gol', 'gol_contra', 'penalti_gol', 'penalti_erro', 'amarelo', 'vermelho'];

const erro = (msg, status = 400) => Object.assign(new Error(msg), { status });
const texto = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const num = (v) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
const ler = (v, padrao) => { try { return v ? JSON.parse(v) : padrao; } catch { return padrao; } };

function iguais(a, b) {
  const x = Buffer.from(String(a || '')), y = Buffer.from(String(b || ''));
  return x.length > 0 && x.length === y.length && crypto.timingSafeEqual(x, y);
}

async function redis(...comando) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw erro('Banco não configurado.', 503);
  const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: JSON.stringify(comando) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || d.error) throw erro('Falha no banco.', 502);
  return d.result;
}

// mesmo login do /admin: confere o cookie assinado por api/index.js
function sessao(req) {
  const segredo = process.env.ADMIN_SESSION_SECRET;
  const m = String(req.headers.cookie || '').match(/(?:^|;\s*)copas_admin=([^;]+)/);
  if (!segredo || !m) return null;
  try {
    const [dados, mac] = decodeURIComponent(m[1]).split('.');
    const certo = crypto.createHmac('sha256', segredo).update(dados).digest('base64url');
    if (!iguais(mac, certo)) return null;
    const s = JSON.parse(Buffer.from(dados, 'base64url').toString());
    return s.exp > Date.now() ? s : null;
  } catch { return null; }
}

function corpo(req) {
  return new Promise((ok, falha) => {
    let t = '';
    req.on('data', (c) => { t += c; if (t.length > 20000) { falha(erro('Dados grandes demais.', 413)); req.destroy(); } });
    req.on('end', () => { try { ok(JSON.parse(t || '{}')); } catch { falha(erro('JSON inválido.')); } });
    req.on('error', falha);
  });
}

function limparJogo(b) {
  const j = {};
  for (const c of ['id_partida', 'mandante_id', 'visitante_id', 'gols_mandante', 'gols_visitante', 'penaltis_mandante', 'penaltis_visitante', 'periodo', 'minuto', 'segundo', 'acrescimo']) j[c] = num(b[c]);
  for (const c of ['pausado', 'fim', 'jogo_parado']) j[c] = b[c] === true;
  if (!j.id_partida) throw erro('Partida sem identificação.');
  return j;
}

function descrever(jogo, times, ev, competicao, agora = Date.now()) {
  if (!jogo) return null;
  const idade = agora - jogo.recebido;
  const estado = jogo.fim || idade > ENCERRA ? 'encerrado'
    : idade > SEM_SINAL ? 'sem_sinal'
    : jogo.jogo_parado ? 'jogo_parado'
    : jogo.pausado ? 'pausado' : 'ao_vivo';
  const time = (id) => ({ id, nome: times[id]?.nome || SELECOES[id] || `Time ${id ?? '?'}`, jogadores: times[id]?.jogadores || [] });
  const meta = competicao?.id_partida === jogo.id_partida ? competicao : { tipo: 'amistoso', nome: 'Amistoso', fase: '' };
  return {
    ...jogo, estado,
    mandante: time(jogo.mandante_id), visitante: time(jogo.visitante_id),
    eventos: ev && ev.id_partida === jogo.id_partida ? ev.lista : [],
    tipo_torneio: meta.tipo, competicao: meta.nome, fase: meta.fase || '',
  };
}

async function montar() {
  const [g, t, e, c] = await redis('MGET', K_JOGO, K_TIMES, K_EVENTOS, K_COMPETICAO);
  const jogo = ler(g, null), times = ler(t, {}), ev = ler(e, null), competicao = ler(c, null);
  const agora = Date.now();
  if (!jogo) return { agora, partida: null };
  const idade = agora - jogo.recebido;
  const limite = jogo.fim ? SOME : ENCERRA + SOME;
  if (idade > limite) return { agora, partida: null };
  return {
    agora,
    partida: descrever(jogo, times, ev, competicao, agora),
  };
}

async function historico() {
  return ler(await redis('GET', K_HISTORICO), []);
}

async function arquivar(jogo, times, ev, competicao, agora = Date.now()) {
  if (!jogo) return;
  const partida = descrever({ ...jogo, fim: true }, times, ev, competicao, agora);
  if (!partida) return;
  partida.estado = 'encerrado';
  partida.fim_em = agora;
  const lista = await historico();
  const atualizada = [partida, ...lista.filter(x => x.id_partida !== partida.id_partida)].slice(0, 100);
  await redis('SET', K_HISTORICO, JSON.stringify(atualizada), 'EX', 31536000);
}

function validarCompeticao(c, idPartida) {
  const tipo = ['amistoso', 'copa', 'outro'].includes(c.tipo) ? c.tipo : '';
  if (!tipo) throw erro('Escolha amistoso, Copa do Mundo ou torneio personalizado.');
  const nome = tipo === 'copa' ? 'Copa do Mundo' : tipo === 'amistoso' ? 'Amistoso' : texto(c.nome, 60);
  if (tipo === 'outro' && !nome) throw erro('Informe o nome do torneio.');
  return { id_partida: idPartida, tipo, nome, fase: texto(c.fase, 60), atualizado: Date.now() };
}

async function controle(c) {
  if (c.op === 'time') {
    const id = num(c.id), nome = texto(c.nome, 40);
    if (id === null || !nome) throw erro('Informe o time e o nome.');
    const times = ler(await redis('GET', K_TIMES), {});
    const jogadores = (Array.isArray(c.jogadores) ? c.jogadores : []).map((x) => texto(x, 40)).filter(Boolean).slice(0, 40);
    times[id] = { nome, jogadores };
    await redis('SET', K_TIMES, JSON.stringify(times));
    return;
  }
  if (c.op === 'remover') {
    const [g, t, e, cm] = await redis('MGET', K_JOGO, K_TIMES, K_EVENTOS, K_COMPETICAO);
    const jogo = ler(g, null);
    if (jogo) await arquivar(jogo, ler(t, {}), ler(e, null), ler(cm, null));
    await redis('DEL', K_JOGO, K_EVENTOS, K_COMPETICAO);
    return;
  }
  const [g, e, t, cm] = await redis('MGET', K_JOGO, K_EVENTOS, K_TIMES, K_COMPETICAO);
  const jogo = ler(g, null);
  if (!jogo) throw erro('Nenhuma partida em andamento.');
  const times = ler(t, {}), competicao = ler(cm, null);
  if (c.op === 'competicao') {
    const meta = validarCompeticao(c, jogo.id_partida);
    await redis('SET', K_COMPETICAO, JSON.stringify(meta), 'EX', SEMANA);
    return;
  }
  let ev = ler(e, null);
  if (!ev || ev.id_partida !== jogo.id_partida) ev = { id_partida: jogo.id_partida, lista: [] };
  if (c.op === 'evento') {
    if (!TIPOS.includes(c.tipo) || !['mandante', 'visitante'].includes(c.lado)) throw erro('Lance inválido.');
    ev.lista.push({ id: Date.now(), tipo: c.tipo, lado: c.lado, jogador: texto(c.jogador, 40), periodo: jogo.periodo, minuto: jogo.minuto });
    ev.lista = ev.lista.slice(-100);
  } else if (c.op === 'apagar') ev.lista = ev.lista.filter((x) => x.id !== c.id);
  else throw erro('Ação desconhecida.');
  await redis('SET', K_EVENTOS, JSON.stringify(ev), 'EX', SEMANA);
  if (jogo.fim) await arquivar(jogo, times, ev, competicao);
}

module.exports = async (req, res) => {
  const responder = (status, dados, cache = 'no-store') => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', cache);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(JSON.stringify(dados));
  };
  try {
    const url = new URL(req.url, 'https://x.invalid');
    const rota = (url.searchParams.get('path') ?? url.pathname.replace(/^\/api\/placar/, '')).replace(/\/$/, '');
    const metodo = req.method;

    // leitura pública: o cache de 2 s evita que várias abas gastem o banco
    if (rota === '' && metodo === 'GET') return responder(200, await montar(), 'public, max-age=0, s-maxage=2');
    if (rota === '/historico' && metodo === 'GET') return responder(200, { partidas: await historico() }, 'public, max-age=0, s-maxage=10');

    if (rota === '/teste' && metodo === 'GET') {
      let banco = 'ok';
      try { await redis('PING'); } catch (e) { banco = e.message; }
      return responder(200, { banco, chave: (process.env.PLACAR_KEY || '').length >= 30 ? 'ok' : 'falta ou tem menos de 30 caracteres', login: process.env.ADMIN_SESSION_SECRET ? 'ok' : 'falta' });
    }

    // envio do PC
    if (rota === '/enviar' && metodo === 'POST') {
      if ((process.env.PLACAR_KEY || '').length < 30) throw erro('PLACAR_KEY não configurada.', 503);
      if (!iguais(req.headers['x-placar-key'], process.env.PLACAR_KEY)) throw erro('Chave incorreta.', 401);
      const jogo = { ...limparJogo(await corpo(req)), recebido: Date.now() };
      const [antigo, timesRaw, evRaw, compRaw] = await redis('MGET', K_JOGO, K_TIMES, K_EVENTOS, K_COMPETICAO);
      const anterior = ler(antigo, null), times = ler(timesRaw, {}), ev = ler(evRaw, null), comp = ler(compRaw, null);
      if (anterior && anterior.id_partida !== jogo.id_partida) await arquivar(anterior, times, ev, comp);
      await redis('SET', K_JOGO, JSON.stringify(jogo), 'EX', SEMANA);
      if (jogo.fim) await arquivar(jogo, times, ev && ev.id_partida === jogo.id_partida ? ev : null, comp);
      return responder(200, { ok: true });
    }

    // página de controle
    if (rota === '/controle') {
      const s = sessao(req);
      if (!s) throw erro('Entre no /admin primeiro.', 401);
      if (metodo === 'POST') {
        if (!iguais(req.headers['x-csrf-token'], s.csrf)) throw erro('Token de segurança inválido. Recarregue a página.', 403);
        await controle(await corpo(req));
      } else if (metodo !== 'GET') throw erro('Método não permitido.', 405);
      const [dados, times, partidasSalvas] = [await montar(), ler(await redis('GET', K_TIMES), {}), await historico()];
      return responder(200, { ...dados, times, historico: partidasSalvas });
    }
    return responder(404, { erro: 'Rota não encontrada.' });
  } catch (e) {
    console.error('[placar]', e.message);
    return responder(e.status || 500, { erro: e.status ? e.message : 'Falha no placar.' });
  }
};

// Compartilhado pela API principal para alimentar comentários da torcida IA.
module.exports.montar = montar;
module.exports.historico = historico;
