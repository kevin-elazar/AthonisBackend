/**
 * Prepara a empresa de demonstração para uma apresentação: apaga a operação
 * dela e simula um dia de trabalho com o próprio código da API.
 *
 * O que fica na empresa (só ela; as outras não são lidas nem alteradas):
 *   - 1 motorista (o do login do aplicativo) e 1 veículo;
 *   - 37 clientes e pedidos em Jaraguá do Sul, para hoje, 10 paradas por rota;
 *   - rota A, concluída: entregas, um cliente ausente (1ª tentativa de um
 *     pedido) e um endereço não encontrado;
 *   - rota B, concluída: entregas, a 2ª tentativa daquele pedido (loja
 *     fechada), mercadoria avariada e 18 min parado fora do trajeto;
 *   - rota C, concluída: paradas visitadas fora da ordem, a 3ª tentativa
 *     daquele pedido (recusado) e outras duas não entregues;
 *   - rota D, planejada: para o motorista iniciar ao vivo.
 *
 * Os serviços da API fazem o trabalho (cadastro, otimização no Google, saída,
 * chegada, baixa, ocorrência, rastro de GPS e encerramento), na hora em que o
 * aplicativo teria enviado cada coisa. Assim o painel mostra os dados do mesmo
 * jeito que mostraria os de um dia real.
 *
 * Uso, dentro do container da API (as imagens já trazem scripts/ e dist/):
 *   node scripts/seed-apresentacao.js                     # só mostra o que faria
 *   node scripts/seed-apresentacao.js --confirmar         # aplica
 *   node scripts/seed-apresentacao.js --confirmar --empresa=1 \
 *     --admin=teste.admin@athonis.com --motorista=motorista.teste@athonis.com \
 *     --inicio-rota-d=21:00
 *
 * Não há volta: faça antes um backup do banco.
 */
require('reflect-metadata');
const path = require('path');
const { randomUUID } = require('crypto');

const args = process.argv.slice(2);
const flag = (nome, padrao) => {
  const achado = args.find((a) => a.startsWith(`--${nome}=`));
  return achado ? achado.split('=').slice(1).join('=') : padrao;
};

const CONFIRMAR = args.includes('--confirmar');
const EMPRESA = Number(flag('empresa', '1'));
const ADMIN = flag('admin', 'teste.admin@athonis.com');
const MOTORISTA = flag('motorista', 'motorista.teste@athonis.com');
const AUTOR = 'seed-apresentacao';

const DIST = path.resolve(__dirname, '..', 'dist');
const exigir = (relativo) => require(path.join(DIST, relativo));

// --------------------------------------------------------------- cenário

/** Endereços de Jaraguá do Sul: [rua, número, bairro, CEP]. */
const ENDERECOS = [
  ['Rua Epitácio Pessoa', '1081', 'Centro', '89251-100'], // 0: o pedido das 3 tentativas
  ['Rua Walter Marquardt', '1548', 'Barra do Rio Molha', '89259-565'],
  ['Rua Bernardo Dornbusch', '2155', 'Baependi', '89256-000'],
  ['Rua Roberto Ziemann', '2600', 'Amizade', '89255-300'],
  ['Rua Max Wilhelm', '150', 'Czerniewicz', '89255-000'],
  ['Rua Arthur Gumz', '640', 'Rau', '89254-000'],
  ['Rua Francisco Hruschka', '990', 'Jaraguá Esquerdo', '89253-000'],
  ['Rua Expedicionário Antônio Carlos Ferreira', '410', 'Nova Brasília', '89252-000'],
  ['Rua Ângelo Rubini', '1730', 'Barra do Rio Cerro', '89260-000'],
  ['Rua Joinville', '3100', 'Vila Lalau', '89256-500'],
  ['Avenida Marechal Deodoro da Fonseca', '1500', 'Centro', '89251-700'],
  ['Rua Barão do Rio Branco', '320', 'Centro', '89251-400'],
  ['Rua Presidente Epitácio Pessoa', '2850', 'Vila Lenzi', '89252-300'],
  ['Rua Manoel Francisco da Costa', '4300', 'João Pessoa', '89257-000'],
  ['Rua José Theodoro Ribeiro', '2050', 'Ilha da Figueira', '89258-000'],
  ['Rua Reinoldo Rau', '600', 'Centro', '89251-600'],
  ['Avenida Prefeito Waldemar Grubba', '2500', 'Vila Lalau', '89256-500'],
  ['Rua Walter Marquardt', '2900', 'Barra do Rio Molha', '89259-565'],
  ['Rua Bernardo Dornbusch', '880', 'Baependi', '89256-000'],
  ['Rua José Theodoro Ribeiro', '1500', 'Ilha da Figueira', '89258-000'], // 19: falha na C, volta na D
  ['Rua Joinville', '1800', 'Vila Nova', '89259-300'],
  ['Rua Roberto Ziemann', '400', 'Amizade', '89255-300'],
  ['Rua Max Wilhelm', '1200', 'Baependi', '89256-000'],
  ['Rua Arthur Gumz', '1500', 'Vila Nova', '89259-000'],
  ['Rua Ângelo Rubini', '900', 'Barra do Rio Cerro', '89260-000'],
  ['Avenida Marechal Deodoro da Fonseca', '400', 'Centro', '89251-700'],
  ['Rua Francisco Hruschka', '300', 'Água Verde', '89254-500'],
  ['Rua Presidente Epitácio Pessoa', '760', 'Centro', '89251-100'],
  ['Rua Manoel Francisco da Costa', '1700', 'João Pessoa', '89257-000'],
  ['Avenida Prefeito Waldemar Grubba', '900', 'Baependi', '89256-500'],
  ['Rua Expedicionário Antônio Carlos Ferreira', '1300', 'Nova Brasília', '89252-000'],
  ['Rua Barão do Rio Branco', '1100', 'Centro', '89251-400'],
  ['Rua Reinoldo Rau', '1400', 'Centro', '89251-600'],
  ['Rua Joinville', '4200', 'Vila Lalau', '89256-500'],
  ['Rua Walter Marquardt', '600', 'Vila Nova', '89259-565'],
  ['Rua José Theodoro Ribeiro', '900', 'Ilha da Figueira', '89258-000'],
  ['Rua Bernardo Dornbusch', '3000', 'Baependi', '89256-000'],
];

const NOMES = [
  'Estofados Centro', 'Móveis Rio Molha', 'Marcenaria Baependi', 'Planejados Amizade', 'Armários Czerniewicz',
  'Marcenaria Rau', 'Móveis Jaraguá Esquerdo', 'Decor Nova Brasília', 'Madeiras Rio Cerro', 'Cozinhas Vila Lalau',
  'Móveis Deodoro', 'Ateliê Rio Branco', 'Planejados Vila Lenzi', 'Marcenaria João Pessoa', 'Interiores Figueira',
  'Casa & Armário', 'Móveis Grubba', 'Marcenaria Molha', 'Design Baependi', 'Cozinhas Figueira',
  'Móveis Vila Nova', 'Estofaria Amizade', 'Dormitórios Wilhelm', 'Painéis Gumz', 'Marcenaria Rubini',
  'Móveis Centro Sul', 'Ambientes Água Verde', 'Loja do Marceneiro', 'Planejados Costa', 'Ferragens Lalau',
  'Móveis Ferreira', 'Closet Rio Branco', 'Marcenaria Reinoldo', 'Cozinhas Joinville', 'Armários Marquardt',
  'Móveis Ilha', 'Planejados Dornbusch',
];

const PRODUTOS = [
  ['Ferragens para cozinha', 'critical'], ['Dobradiças e corrediças', 'normal'], ['Puxadores linha premium', 'high'],
  ['Fechaduras para armário', 'normal'], ['Trilhos para porta de correr', 'normal'], ['Kit de parafusos e buchas', 'low'],
  ['Pistões a gás', 'normal'], ['Corrediças telescópicas', 'high'], ['Perfis de alumínio', 'normal'],
  ['Pés niveladores', 'low'], ['Cabideiros para closet', 'normal'], ['Sistema basculante', 'high'],
];

const CLIENTES = ENDERECOS.map(([rua, numero, bairro, cep], i) => ({
  nome: `${NOMES[i]} Ltda`, fantasia: NOMES[i], rua, numero, bairro, cep,
}));
const PEDIDOS = ENDERECOS.map((_, i) => ({
  titulo: PRODUTOS[i % PRODUTOS.length][0],
  urgencia: PRODUTOS[i % PRODUTOS.length][1],
  nf: `NF ${10421 + i}`,
  qtd: 1 + (i % 4),
  valor: 480 + ((i * 397) % 3200),
}));

const RECEBEDORES = [
  'Recebido por Marcos, no almoxarifado.', 'Conferido e assinado pela Júlia (compras).', 'Entregue ao porteiro, Sr. Antônio.',
  'Recebido pelo proprietário.', 'Deixado na recepção, com a Carla.', 'Conferido volume a volume com o encarregado.',
  'Recebido pela Fernanda (financeiro).', 'Descarregado na doca 2.',
];

const faixa = (de, ate) => Array.from({ length: ate - de + 1 }, (_, k) => de + k);

/**
 * Índices em ENDERECOS. O 0 tenta 3 vezes (A, B e C) sem sucesso; o 19 falha
 * na C e volta na D. Parada que não está em `falhas` é entregue.
 */
const ROTAS = [
  {
    nome: 'A',
    inicio: '07:30',
    pedidos: [0, ...faixa(1, 9)],
    falhas: {
      0: { tipo: 'customer_absent', notas: 'Ninguém atendeu. Liguei duas vezes, sem resposta.' },
      6: { tipo: 'address_not_found', notas: 'O número não existe nesta rua; o cliente não atendeu para confirmar.' },
    },
  },
  {
    nome: 'B',
    inicio: '11:00',
    pedidos: [0, ...faixa(10, 18)],
    // Antes da 5ª parada, 18 min parado num lugar fora do caminho.
    ocioso: { antesDaParada: 5, minutos: 18, desvioM: 1600 },
    falhas: {
      0: { tipo: 'closed_establishment', notas: 'Loja fechada, com aviso de "volto logo".' },
      14: { tipo: 'damaged_goods', notas: 'Caixa amassada no transporte; o cliente não aceitou.' },
    },
  },
  {
    nome: 'C',
    inicio: '14:30',
    pedidos: [0, 19, ...faixa(20, 27)],
    // Posições (1 = primeira) trocadas na hora de visitar.
    trocas: [
      [3, 4],
      [7, 8],
    ],
    falhas: {
      0: { tipo: 'refused', notas: 'Cliente recusou: disse que a entrega passou do prazo combinado.' },
      19: { tipo: 'customer_absent', notas: 'Responsável não estava. Pediram para voltar outro dia.' },
      24: { tipo: 'access_restricted', notas: 'Condomínio industrial não liberou a entrada do caminhão.' },
    },
  },
  { nome: 'D', inicio: null, pedidos: [19, ...faixa(28, 36)] },
];

const PING_S = 15;
const PARADA_PING_S = 30;

// --------------------------------------------------------------- apoio

const rad = (g) => (g * Math.PI) / 180;
function distancia(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

/** Gerador determinístico, para o rastro sair igual a cada execução. */
function aleatorio(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const sorte = aleatorio(30112026);
const tremor = (p, metros) => ({
  lat: p.lat + ((sorte() - 0.5) * 2 * metros) / 111320,
  lng: p.lng + ((sorte() - 0.5) * 2 * metros) / (111320 * Math.cos(rad(p.lat))),
});

/** CNPJ com dígitos verificadores válidos (fictício). */
function cnpj(base) {
  const n = base.split('').map(Number);
  const dv = (nums) => {
    const pesos = nums.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const r = nums.reduce((s, d, i) => s + d * pesos[i], 0) % 11;
    return r < 2 ? 0 : 11 - r;
  };
  n.push(dv(n));
  n.push(dv(n));
  const s = n.join('');
  return `${s.slice(0, 2)}.${s.slice(2, 5)}.${s.slice(5, 8)}/${s.slice(8, 12)}-${s.slice(12)}`;
}

/** Hoje (AAAA-MM-DD) e o instante de HH:MM hoje, no fuso informado. */
function hojeNoFuso(fuso) {
  return new Date().toLocaleDateString('sv-SE', { timeZone: fuso });
}
function instante(dia, hhmm, fuso) {
  const [h, m] = hhmm.split(':').map(Number);
  const palpite = Date.UTC(...dia.split('-').map((x, i) => (i === 1 ? Number(x) - 1 : Number(x))), h, m);
  // Diferença do fuso naquele instante (o Brasil não tem horário de verão, mas não custa).
  const local = new Date(new Date(palpite).toLocaleString('en-US', { timeZone: fuso }));
  const utc = new Date(new Date(palpite).toLocaleString('en-US', { timeZone: 'UTC' }));
  return palpite + (utc - local);
}
const hhmm = (ms, fuso) =>
  new Date(ms).toLocaleTimeString('pt-BR', { timeZone: fuso, hour: '2-digit', minute: '2-digit' });

/**
 * Caminho pelas ruas entre os pontos (OSRM público). Sem resposta, liga os
 * pontos em linha reta com pontos intermediários: o rastro fica menos bonito,
 * mas o resto do cenário não muda.
 */
async function caminho(pontos) {
  const coords = pontos.map((p) => `${p.lng.toFixed(6)},${p.lat.toFixed(6)}`).join(';');
  try {
    const r = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`,
      { signal: AbortSignal.timeout(15000) },
    );
    const j = await r.json();
    if (j.code === 'Ok' && j.routes?.[0]) {
      return {
        linha: j.routes[0].geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
        segundos: j.routes[0].duration,
        ruas: true,
      };
    }
  } catch {
    // segue para a linha reta
  }
  const linha = [];
  for (let i = 0; i < pontos.length - 1; i += 1) {
    for (let k = 0; k < 20; k += 1) {
      const f = k / 20;
      linha.push({
        lat: pontos[i].lat + (pontos[i + 1].lat - pontos[i].lat) * f,
        lng: pontos[i].lng + (pontos[i + 1].lng - pontos[i].lng) * f,
      });
    }
  }
  linha.push(pontos[pontos.length - 1]);
  let total = 0;
  for (let i = 1; i < linha.length; i += 1) total += distancia(linha[i - 1], linha[i]);
  return { linha, segundos: (total * 1.4) / 8.3, ruas: false };
}

/** Pontos de GPS ao longo da linha, de `de` até `de + duracaoMs`. */
function percorrer(linha, de, duracaoMs) {
  const acum = [0];
  for (let i = 1; i < linha.length; i += 1) acum.push(acum[i - 1] + distancia(linha[i - 1], linha[i]));
  const total = acum[acum.length - 1] || 1;
  const vel = total / (duracaoMs / 1000);
  const pontos = [];
  for (let t = 0; t <= duracaoMs; t += PING_S * 1000) {
    const alvo = (t / duracaoMs) * total;
    let i = 1;
    while (i < acum.length - 1 && acum[i] < alvo) i += 1;
    const f = acum[i] === acum[i - 1] ? 0 : (alvo - acum[i - 1]) / (acum[i] - acum[i - 1]);
    const p = {
      lat: linha[i - 1].lat + (linha[i].lat - linha[i - 1].lat) * f,
      lng: linha[i - 1].lng + (linha[i].lng - linha[i - 1].lng) * f,
    };
    pontos.push({ ...tremor(p, 3), em: de + t, vel: vel * (0.7 + sorte() * 0.6) });
  }
  return pontos;
}

/** Parado num lugar: pontos a cada 30 s, a poucos metros. */
function parado(lugar, de, duracaoMs) {
  const pontos = [];
  for (let t = 0; t <= duracaoMs; t += PARADA_PING_S * 1000) {
    pontos.push({ ...tremor(lugar, 6), em: de + t, vel: 0 });
  }
  return pontos;
}

/** Um ponto a `metros` de distância, perpendicular ao trecho a→b, a partir do meio dele. */
function desvio(a, b, metros) {
  const meio = { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 };
  const dx = (b.lng - a.lng) * Math.cos(rad(meio.lat));
  const dy = b.lat - a.lat;
  const n = Math.hypot(dx, dy) || 1;
  const graus = metros / 111320;
  return { lat: meio.lat + (dx / n) * graus, lng: meio.lng - ((dy / n) * graus) / Math.cos(rad(meio.lat)) };
}

// --------------------------------------------------------------- principal

async function main() {
  const { NestFactory, ContextIdFactory } = require('@nestjs/core');
  const { DataSource } = require('typeorm');
  const { AppModule } = exigir('app.module');
  const { TenantContextService } = exigir('shared/tenant/tenant-context.service');
  const { ClientsService } = exigir('modules/clients/services/clients.service');
  const { OrdersService } = exigir('modules/orders/services/orders.service');
  const { OptimizationRoutesService } = exigir('optimization-routes/services/optimization-routes.service');
  const { DriverRoutesService } = exigir('modules/driver-app/services/driver-routes.service');

  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  const ds = app.get(DataSource);
  const q = (sql, params) => ds.query(sql, params);

  try {
    // ---- Conferências: nada é apagado se algo não bater.
    const [empresa] = await q('SELECT * FROM company WHERE id_company = $1', [EMPRESA]);
    if (!empresa) throw new Error(`Empresa ${EMPRESA} não existe.`);
    if (!/teste|demo/i.test(`${empresa.trade_name} ${empresa.corporate_name}`)) {
      throw new Error(`A empresa ${EMPRESA} (${empresa.trade_name}) não parece ser de demonstração. Nada foi alterado.`);
    }
    const [admin] = await q('SELECT * FROM "user" WHERE email = $1 AND id_company = $2', [ADMIN, EMPRESA]);
    const [motoristaUser] = await q('SELECT * FROM "user" WHERE email = $1 AND id_company = $2', [MOTORISTA, EMPRESA]);
    if (!admin) throw new Error(`Usuário ${ADMIN} não existe na empresa ${EMPRESA}.`);
    if (!motoristaUser?.driver_id) throw new Error(`${MOTORISTA} não existe na empresa ${EMPRESA} ou não tem motorista.`);
    const [motorista] = await q('SELECT * FROM driver WHERE driver_id = $1 AND id_company = $2', [motoristaUser.driver_id, EMPRESA]);
    if (!motorista) throw new Error('O motorista do login do aplicativo não está na empresa.');
    const veiculos = await q('SELECT * FROM vehicle WHERE id_company = $1 ORDER BY (driver_id = $2) DESC NULLS LAST, vehicle_id', [EMPRESA, motorista.driver_id]);
    if (veiculos.length === 0) throw new Error('A empresa não tem veículo.');
    const veiculo = veiculos[0];
    if (empresa.depot_latitude == null) throw new Error('A empresa não tem as coordenadas do depósito.');

    const fuso = empresa.timezone || 'America/Sao_Paulo';
    const dia = hojeNoFuso(fuso);
    const contar = async (tabela) =>
      (await q(`SELECT COUNT(*)::int AS n FROM "${tabela}" WHERE id_company = $1`, [EMPRESA]))[0].n;

    console.log(`Empresa ${EMPRESA}: ${empresa.trade_name} · dia ${dia} (${fuso})`);
    console.log(`Manter: ${ADMIN}, ${MOTORISTA} → motorista #${motorista.driver_id} ${motorista.name}, veículo #${veiculo.vehicle_id} ${veiculo.name}`);
    for (const t of ['route', 'order', 'client', 'driver', 'vehicle', 'route_location_ping', 'route_event']) {
      console.log(`Apagar: ${await contar(t)} de ${t} (só desta empresa)`);
    }
    if (!CONFIRMAR) {
      console.log('\nSimulação: rode de novo com --confirmar para aplicar.');
      return;
    }

    // ---- Limpeza, só desta empresa, numa transação.
    await ds.transaction(async (m) => {
      const e = [EMPRESA];
      await m.query('DELETE FROM route_event WHERE id_company = $1', e);
      await m.query('DELETE FROM route_location_ping WHERE id_company = $1', e);
      await m.query('DELETE FROM route_execution_metrics WHERE id_company = $1', e);
      await m.query('DELETE FROM route_returned_stop WHERE id_company = $1', e);
      await m.query('DELETE FROM route_stop WHERE id_company = $1', e);
      await m.query('DELETE FROM street_view_cache WHERE id_company = $1', e);
      await m.query('DELETE FROM "order" WHERE id_company = $1', e);
      await m.query('DELETE FROM route WHERE id_company = $1', e);
      await m.query('DELETE FROM optimized_route_history WHERE id_company = $1', e);
      await m.query('DELETE FROM client WHERE id_company = $1', e);
      await m.query(
        `DELETE FROM refresh_token WHERE user_id IN
           (SELECT id FROM "user" WHERE id_company = $1 AND email NOT IN ($2, $3))`,
        [EMPRESA, ADMIN, MOTORISTA],
      );
      await m.query('DELETE FROM "user" WHERE id_company = $1 AND email NOT IN ($2, $3)', [EMPRESA, ADMIN, MOTORISTA]);
      await m.query('DELETE FROM vehicle WHERE id_company = $1 AND vehicle_id <> $2', [EMPRESA, veiculo.vehicle_id]);
      await m.query('DELETE FROM driver WHERE id_company = $1 AND driver_id <> $2', [EMPRESA, motorista.driver_id]);
      await m.query(`UPDATE driver SET status = 'available' WHERE driver_id = $1`, [motorista.driver_id]);
      await m.query(`UPDATE vehicle SET status = 'available', driver_id = $1 WHERE vehicle_id = $2`, [
        motorista.driver_id,
        veiculo.vehicle_id,
      ]);
    });
    console.log('Limpeza feita.');

    // ---- Quem faz cada coisa: o escritório (admin) e o motorista (aplicativo).
    const contexto = async (user) => {
      const id = ContextIdFactory.create();
      const tenant = await app.resolve(TenantContextService, id, { strict: false });
      tenant.setUser({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        id_company: EMPRESA,
        driver_id: user.driver_id ?? null,
      });
      return {
        clientes: await app.resolve(ClientsService, id, { strict: false }),
        pedidos: await app.resolve(OrdersService, id, { strict: false }),
        otimizacao: await app.resolve(OptimizationRoutesService, id, { strict: false }),
        app: await app.resolve(DriverRoutesService, id, { strict: false }),
      };
    };
    const escritorio = await contexto(admin);
    const celular = await contexto(motoristaUser);

    // ---- Clientes e pedidos.
    const pedidoIds = [];
    for (const [i, c] of CLIENTES.entries()) {
      const cliente = await escritorio.clientes.create({
        name: c.nome,
        trade_name: c.fantasia,
        document: cnpj(`83${String(100000 + i * 7)}0001`),
        type: 'J',
        email: `contato${i + 1}@exemplo.com.br`,
        phone: `(47) 3370-${String(1000 + i * 37).slice(-4)}`,
        street: c.rua,
        number: c.numero,
        neighborhood: c.bairro,
        city: 'Jaraguá do Sul',
        state: 'SC',
        zip_code: c.cep,
      });
      const p = PEDIDOS[i];
      const pedido = await escritorio.pedidos.create({
        client_id: cliente.client_id,
        title: p.titulo,
        description: `${p.qtd} volumes para ${c.fantasia}`,
        invoice_number: p.nf,
        urgency: p.urgencia,
        quantity: p.qtd,
        value: p.valor,
        delivery_window: '08:00 - 18:00',
        delivery_date: dia,
        driver_id: motorista.driver_id,
        vehicle_id: veiculo.vehicle_id,
        delivery_street: c.rua,
        delivery_number: c.numero,
        delivery_district: c.bairro,
        delivery_city: 'Jaraguá do Sul',
        delivery_state: 'SC',
        delivery_zipcode: c.cep,
      });
      pedidoIds.push(pedido.order_id);
    }
    console.log(`Pedidos: ${pedidoIds.map((id) => `#${id}`).join(', ')}`);

    // Cadastro "feito de manhã cedo", antes da primeira rota.
    const cedo = new Date(instante(dia, '07:20', fuso)).toISOString();
    await q('UPDATE client SET created_at = $1 WHERE id_company = $2', [cedo, EMPRESA]);
    await q('UPDATE "order" SET created_at = $1 WHERE id_company = $2', [cedo, EMPRESA]);

    const deposito = { lat: Number(empresa.depot_latitude), lng: Number(empresa.depot_longitude) };
    const inicioOriginal = empresa.operation_start_time;
    const fimOriginal = empresa.operation_end_time;
    const paradaOriginal = empresa.stop_duration_minutes;
    // 10 paradas com o tempo por parada da empresa não cabem no horário: na
    // simulação o atendimento leva de 4 a 9 min, então a previsão usa 8.
    await q('UPDATE company SET stop_duration_minutes = 8 WHERE id_company = $1', [EMPRESA]);

    // Início da rota D: a próxima hora cheia, ou o que for informado.
    const agora = Date.now();
    const proximaHora = hhmm(Math.ceil(agora / 3600000) * 3600000, fuso);
    const inicioD = flag('inicio-rota-d', proximaHora);

    const resumo = [];
    try {
      for (const rota of ROTAS) {
        const inicio = rota.inicio ?? inicioD;
        // A otimização prevê as chegadas a partir do início da operação. Para a
        // rota sair prevista para a hora em que foi feita, o início é ajustado
        // durante a otimização dela e volta ao original no fim.
        const [h] = inicio.split(':').map(Number);
        const fim = `${String(Math.min(h + 7, 23)).padStart(2, '0')}:59`;
        await q('UPDATE company SET operation_start_time = $1, operation_end_time = $2 WHERE id_company = $3', [
          inicio,
          fim,
          EMPRESA,
        ]);

        const ids = rota.pedidos.map((i) => pedidoIds[i]);
        // A janela do pedido precisa caber no horário da operação usado nesta otimização.
        await q('UPDATE "order" SET delivery_window = $1 WHERE order_id = ANY($2::int[])', [`${inicio} - ${fim}`, ids]);
        const resultado = await escritorio.otimizacao.optimizeRoutes(ids, dia);
        const [{ route_id: routeId }] = await q(
          `SELECT route_id FROM route WHERE id_company = $1 ORDER BY route_id DESC LIMIT 1`,
          [EMPRESA],
        );
        if (!resultado?.routes?.length) throw new Error(`A otimização da rota ${rota.nome} não devolveu rota.`);
        const criadaEm = new Date(instante(dia, inicio, fuso) - 25 * 60000).toISOString();
        if (rota.inicio) {
          await q('UPDATE route SET created_at = $1 WHERE route_id = $2', [criadaEm, routeId]);
          await q(
            'UPDATE optimized_route_history SET created_at = $1 WHERE id = (SELECT history_id FROM route WHERE route_id = $2)',
            [criadaEm, routeId],
          );
        }

        const visao = await celular.app.findOne(routeId);
        let paradas = [...visao.stops].sort((a, b) => a.stop_sequence - b.stop_sequence);
        for (const [x, y] of rota.trocas ?? []) {
          if (paradas[x - 1] && paradas[y - 1]) [paradas[x - 1], paradas[y - 1]] = [paradas[y - 1], paradas[x - 1]];
        }
        const deFora = ids.filter((id) => !paradas.some((s) => s.order_id === id));
        if (deFora.length) {
          const motivos = (resultado.unassignedOrders ?? []).map((u) => `#${u.orderId}: ${u.reason}`).join('; ');
          console.log(`Rota ${rota.nome}: a otimização deixou de fora ${deFora.join(', ')} (${motivos}).`);
        }
        resumo.push(`Rota ${rota.nome} = #${routeId}: ${paradas.length} paradas`);

        if (!rota.inicio) {
          console.log(`Rota ${rota.nome} #${routeId}: planejada para ${inicio}, aguardando o motorista.`);
          continue;
        }

        // ---- Execução, como o aplicativo teria enviado.
        let t = instante(dia, rota.inicio, fuso) + Math.round(sorte() * 4) * 60000;
        const pings = [];
        const evento = (extra = {}, lugar = null) => ({
          client_event_id: randomUUID(),
          occurred_at: new Date(t).toISOString(),
          ...(lugar ? { latitude: lugar.lat, longitude: lugar.lng, accuracy_m: 8 } : {}),
          ...extra,
        });

        await celular.app.start(routeId, evento({}, deposito));
        pings.push(...parado(deposito, t, 60000));
        t += 60000;

        let atual = deposito;
        for (const [n, parada] of paradas.entries()) {
          const destino = { lat: Number(parada.latitude), lng: Number(parada.longitude) };

          if (rota.ocioso && rota.ocioso.antesDaParada === n + 1) {
            const fora = desvio(atual, destino, rota.ocioso.desvioM);
            const ida = await caminho([atual, fora]);
            const dIda = ida.segundos * 1000 * 1.15;
            pings.push(...percorrer(ida.linha, t, dIda));
            t += dIda;
            const dParado = rota.ocioso.minutos * 60000;
            pings.push(...parado(fora, t, dParado));
            t += dParado;
            atual = fora;
          }

          const trecho = await caminho([atual, destino]);
          const dTrecho = trecho.segundos * 1000 * (1.1 + sorte() * 0.25);
          pings.push(...percorrer(trecho.linha, t, dTrecho));
          t += dTrecho;

          await celular.app.arrive(routeId, parada.order_id, evento({}, destino));
          const atendimento = (4 + Math.round(sorte() * 5)) * 60000;
          pings.push(...parado(destino, t, atendimento));
          t += atendimento;

          const indice = pedidoIds.indexOf(parada.order_id);
          const plano = rota.falhas[indice];
          if (!plano) {
            const notas = RECEBEDORES[indice % RECEBEDORES.length];
            await celular.app.deliver(routeId, parada.order_id, evento({ notes: notas }, destino));
          } else {
            await celular.app.fail(
              routeId,
              parada.order_id,
              evento({ occurrence_type: plano.tipo, notes: plano.notas }, destino),
            );
          }
          t += 60000;
          atual = destino;
        }

        const volta = await caminho([atual, deposito]);
        const dVolta = volta.segundos * 1000 * 1.1;
        pings.push(...percorrer(volta.linha, t, dVolta));
        t += dVolta;

        // O rastro sobe antes do encerramento, como o app faz.
        const pontos = pings.map((p) => ({
          client_ping_id: randomUUID(),
          recorded_at: new Date(p.em).toISOString(),
          latitude: Number(p.lat.toFixed(6)),
          longitude: Number(p.lng.toFixed(6)),
          accuracy_m: 5 + Math.round(sorte() * 10),
          speed_mps: Number(p.vel.toFixed(1)),
        }));
        for (let i = 0; i < pontos.length; i += 200) {
          await celular.app.recordLocations(routeId, { points: pontos.slice(i, i + 200) });
        }
        await celular.app.finish(routeId, evento({}, deposito));
        console.log(
          `Rota ${rota.nome} #${routeId}: ${hhmm(instante(dia, rota.inicio, fuso), fuso)}–${hhmm(t, fuso)}, ${pontos.length} pontos de GPS${volta.ruas ? '' : ' (linha reta: OSRM indisponível)'}.`,
        );
      }
    } finally {
      await q(
        'UPDATE company SET operation_start_time = $1, operation_end_time = $2, stop_duration_minutes = $3 WHERE id_company = $4',
        [inicioOriginal, fimOriginal, paradaOriginal, EMPRESA],
      );
    }

    console.log('\n' + resumo.join('\n'));
    console.log('Pronto.');
  } finally {
    await app.close();
  }
}

main().catch((erro) => {
  console.error(erro?.response ?? erro?.message ?? erro);
  process.exitCode = 1;
});
