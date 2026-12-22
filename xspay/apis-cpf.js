/**
 * APIs de CPF disponíveis no projeto
 * Adicione/remova APIs conforme necessário
 */

const CPF_APIS = [
  {
    name: 'ElaiFlow',
    enabled: true,
    url: (cpf) => `https://api-apela.online/?user=f91d4e71eeeb5f5744b118acf8b84638&cpf=${cpf}`,
    extractor: (data) => ({
      nome: data.nome,
      mae: data.mae,
      data: data.nascimento
    }),
    timeout: 5000
  },

  {
    name: 'DNNL',
    enabled: true,
    url: (cpf) => `https://searchapi.dnnl.live/consulta?token_api=4097&cpf=${cpf}`,
    extractor: (data) => ({
      nome: data.NOME,
      mae: data.NOME_MAE,
      data: data.NASC
    }),
    timeout: 4000
  },

  {
    name: 'ZapGroup',
    enabled: true,
    url: (cpf) => `https://api.zapgroup.shop/consultar-filtrada/cpf?cpf=${cpf}&token=8b00b8adc1f9cdc83f02d6c680b8d6fcce64e08c7907283a7c13e3616ac56635`,
    extractor: (data) => ({
      nome: data.nome,
      mae: data.mae,
      data: data.nascimento
    }),
    timeout: 4000
  }
];

/**
 * Dados para fallback (quando todas as APIs falharem)
 */
const FAKE_DATA = {
  nomes: [
    'João Silva Santos',
    'Maria Oliveira Costa',
    'Pedro Pereira Lima',
    'Ana Carolina Martins',
    'Carlos Roberto Alves',
    'Fernanda Souza Ferreira',
    'Lucas Gabriel Cardoso',
    'Julia Beatriz Ribeiro'
  ],
  maes: [
    'Maria Aparecida dos Santos',
    'Ana Paula de Oliveira',
    'Patricia Souza Lima',
    'Sandra Regina Alves',
    'Claudia Maria Pereira',
    'Rosangela Silva Nascimento',
    'Francisca Almeida Rocha',
    'Luciana Barbosa Martins'
  ],
  datas: [
    '15/03/1985',
    '22/07/1990',
    '08/11/1988',
    '30/01/1992',
    '12/06/1987',
    '25/09/1989',
    '14/04/1991',
    '07/12/1986'
  ],

  generate() {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    return {
      nome: pick(this.nomes),
      mae: pick(this.maes),
      data: pick(this.datas)
    };
  }
};

/**
 * Testa uma API de CPF
 */
async function testCPFAPI(cpf, api) {
  let timerId = null;
  try {
    console.log(`🔍 Tentando ${api.name}...`);
    const url = api.url(cpf);
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (controller) {
      timerId = setTimeout(() => controller.abort(), api.timeout || 5000);
    }
    const res = await fetch(url, {
      method: 'GET',
      signal: controller ? controller.signal : undefined
    });

    if (!res.ok) {
      console.warn(`⚠️ ${api.name}: HTTP ${res.status}`);
      return null;
    }

    const data = await res.json();
    const extracted = api.extractor(data);

    if (extracted && extracted.nome && extracted.data) {
      console.log(`✅ ${api.name} OK:`, extracted);
      return { api: api.name, data: extracted };
    }

    return null;
  } catch (err) {
    console.warn(`⚠️ ${api.name} falhou:`, err.message);
    return null;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

/**
 * Consulta CPF com fallback automático
 */
async function consultarCPF(cpf) {
  const enabledAPIs = CPF_APIS.filter(api => api.enabled);

  for (const api of enabledAPIs) {
    const result = await testCPFAPI(cpf, api);
    if (result) return result;
  }

  // Fallback: dados fake
  console.warn('⚠️ Todas as APIs falharam. Usando dados fake...');
  return {
    api: 'Fake (offline)',
    data: FAKE_DATA.generate()
  };
}

// Export para Node.js (se necessário)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CPF_APIS, FAKE_DATA, testCPFAPI, consultarCPF };
}
