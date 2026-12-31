// Carregador do painel (web/loader.html): roda o script real com um relógio e um site de mentira.
//  - memória que não abriu: mostra o botão Formatar mesmo sem internet, sem tentar baixar o painel;
//  - página velha (a memória voltou depois que ela abriu): o botão recarrega e NÃO chama /api/format;
//  - relógio sem resposta no clique: não formata, avisa e deixa tentar de novo; recusar a confirmação não faz nada;
//  - caminho normal, site fora do ar, gravação recusada (500/507) e idioma sem tradução (inglês).
const fs = require('fs'), path = require('path'), assert = require('assert');
const html = fs.readFileSync(path.join(__dirname, '../web/loader.html'), 'utf8');
const js = html.slice(html.indexOf('<script>') + 8, html.indexOf('</script>'));
const espera = () => new Promise(r => setTimeout(r, 5));
const R = (status, corpo) => ({ ok: status == 200, status, json: async () => corpo, text: async () => String(corpo), blob: async () => 'painel' });

function abre({ estado, site = 'ok', grava = 200, lingua = 'pt-BR', sim = true, formata = 200 }) {
  const w = { pedidos: [], recarregou: 0, perguntas: 0, estado, sim, formata };
  const el = tag => ({ tag, filhos: [], _t: '', set textContent(v) { this._t = v; this.filhos = []; }, get textContent() { return this._t; }, append(x) { this.filhos.push(x); } });
  const m = el('p'), d = el('small');
  const document = { getElementById: i => i == 'm' ? m : d, createElement: el };
  const fetch = async (u, o = {}) => {
    w.pedidos.push((o.method || 'GET') + ' ' + (u.startsWith('http') ? 'site' : u));
    if (u.startsWith('/api/state')) { if (w.estado == null) throw TypeError('Failed to fetch'); return R(typeof w.estado == 'number' && w.estado > 1 ? w.estado : 200, { fs: { ok: w.estado } }); }
    if (u.startsWith('http')) { if (site == 'fora') throw TypeError('Failed to fetch'); return R(site == 'ok' ? 200 : site); }
    if (u == '/api/format') { assert.strictEqual(o.headers['X-SmallTV'], '1'); return R(w.formata, 'ok'); }
    if (u == '/api/panel') return R(grava, grava == 200 ? 'ok' : 'Memoria');
    throw Error('pedido inesperado ' + u);
  };
  new Function('document', 'navigator', 'localStorage', 'fetch', 'location', 'confirm', 'FormData', 'setTimeout', js)(document, { language: lingua }, {}, fetch,
    { reload: () => w.recarregou++ }, () => { w.perguntas++; return w.sim; }, class { append() {} }, () => {});
  w.msg = () => m.textContent;
  w.botao = () => { for (const p of d.filhos) if (p.tag == 'p') return p.filhos[0]; };
  w.link = () => d.filhos.some(a => a.href == '/update');
  w.formatou = () => w.pedidos.includes('POST /api/format');
  return w;
}

(async () => {
  let w = abre({ estado: 0, site: 'fora' }); await espera();
  assert(w.botao() && w.link() && /Nada foi apagado/.test(w.msg()), 'memória que não abriu, sem internet: explica e mostra o botão');
  assert(!w.pedidos.includes('GET site'), 'com a memória fora, não baixa o painel');
  w.sim = false; w.botao().onclick(); await espera(); assert(!w.formatou() && w.perguntas == 1, 'recusar a confirmação não faz nada');
  w.sim = true; w.botao().onclick(); await espera(); assert(w.formatou() && /Reiniciando/.test(w.msg()) && w.botao().disabled, 'confirmado e ainda sem memória: pede para formatar');

  w = abre({ estado: 0 }); await espera(); w.estado = 1; w.botao().onclick(); await espera();
  assert(!w.formatou() && w.recarregou == 1, 'página velha com a memória de volta: recarrega e não formata');

  for (const ruim of [null, 401]) {
    w = abre({ estado: 0 }); await espera(); w.estado = ruim; w.botao().onclick(); await espera();
    assert(!w.formatou() && /não respondeu/.test(w.msg()) && !w.botao().disabled, 'sem saber da memória, não formata e deixa tentar de novo');
  }
  w = abre({ estado: 0, formata: 403 }); await espera(); w.botao().onclick(); await espera();
  assert(/não respondeu/.test(w.msg()) && !w.botao().disabled, 'pedido recusado: avisa');

  for (const estado of [1, null]) { w = abre({ estado }); await espera(); assert(w.recarregou == 1 && w.pedidos.includes('POST /api/panel') && !w.botao(), 'caminho normal: instala e recarrega (também se o estado falhar)'); }
  w = abre({ estado: 1, site: 'fora' }); await espera(); assert(/baixar o painel/.test(w.msg()) && !w.botao() && w.link(), 'site fora: sem botão de formatar');
  w = abre({ estado: 1, grava: 507 }); await espera(); assert(/gravá-lo/.test(w.msg()) && !w.botao(), 'memória cheia: sem botão');
  w = abre({ estado: 1, grava: 500 }); await espera(); assert(w.botao(), 'o relógio recusou por falta de memória: botão');
  for (const [l, re] of [['de', /Nothing was erased/], ['', /Nothing was erased/], ['es-MX', /No se borró nada/]]) { w = abre({ estado: 0, lingua: l }); await espera(); assert(re.test(w.msg()), 'idioma ' + l); }
  console.log('carregador: botão sem internet, página velha não formata, relógio sem resposta não formata, idiomas ok');
})().catch(e => { console.error(e); process.exit(1); });
