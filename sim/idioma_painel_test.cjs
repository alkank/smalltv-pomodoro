// Idioma do painel: o inglês é a base (a página sem nenhum dicionário não pode mostrar português) e o loadI18n() real
// baixa pt/es e os outros do site, usa o dicionário guardado de uma versão anterior sem internet e avisa uma vez só.
const fs = require('fs'), path = require('path'), assert = require('assert');
const web = f => fs.readFileSync(path.join(__dirname, '../web', f), 'utf8'), html = web('index.html');
const base = JSON.parse(web('i18n.json')), pt = Object.fromEntries(Object.entries(base.dict).filter(([en, v]) => v[0] != en).map(([en, v]) => [v[0], en]));

// nenhum texto em português na fonte: como texto da página, atributo ou 'texto' do script (só as respostas do firmware)
{
  const fwt = html.match(/^const FWT=.*$/m)[0], src = html.replace(fwt, '');
  const livre = new Set(['hora', 'tela']);  // identificadores do editor.js
  for (const [f, cru] of [['index.html', src], ['share.js', web('share.js')], ['editor.js', web('editor.js')]]) {
    const s = cru.replace(/^\s*\/\/.*$/gm, '');
    for (const k in pt) {
      if (f == 'editor.js' && livre.has(k)) continue;
      const e = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      assert(!new RegExp(`(['"\`])${e}\\1|>\\s*${e}\\s*<`).test(s), f + ': texto em português na fonte: ' + k + ' (use "' + pt[k] + '")');
    }
  }
  assert(/<html lang="en">/.test(html), 'página em inglês');
}

(async () => {
  const a = html.indexOf('let i18Fail='), b = html.indexOf('// chamado por load()', a), src = html.slice(a, b);
  const espera = () => new Promise(r => setTimeout(r, 5));
  const abre = (LG, { rede = true, status = 200, guardado = {} } = {}) => {
    const w = { avisos: [], pedidos: [], redesenhos: 0, chaves: [], I18N: Object.create(null), I18X: Array.from({ length: 8 }, () => Object.create(null)), rede, ls: { ...guardado }, on: {} };
    const f = new Function('w', 'LG0', `let LG=LG0,BUILTIN=[],BUILTINX=[],st={},sessKey='desenhado';const CATX=[],I18N=w.I18N,I18X=w.I18X,LANGS=['pt','en','es','de','ru','fr','zh','ko'],SITE='https://s/',I18V='nova',I18I='sri',
      I18XV=[0,0,0,'nova','nova','nova','nova','nova'],I18XI=I18XV,localStorage=w.ls,toast=m=>w.avisos.push(m),i18n=()=>w.redesenhos++,buildFaces=()=>{},schips=()=>w.chips=1,drawGame=()=>{},$=()=>({dataset:{}}),load=()=>w.chaves.push(sessKey);
      const addEventListener=(e,f)=>w.on[e]=f;
      const fetch=u=>{w.pedidos.push(u);return w.rede?Promise.resolve({ok:${status}==200,json:async()=>u.includes('i18n-nova')?{dict:{Hi:['Oi','Hola']},builtin:['es'],cat:[{x:['X','x']},{}]}:{dict:{Hi:'Hallo'},builtin:['de'],cat:{}}}):Promise.reject(new Error('rede'))};
      ${src};w.troca=l=>{LG=l;i18Fail=-1;loadI18n()};w.catx=CATX;loadI18n()`);
    f(w, LG); return w;
  };
  let w = abre(0); await espera();
  assert.deepStrictEqual(w.pedidos, ['https://s/panel/i18n-nova.json']);
  assert(w.I18N.Hi[0] == 'Oi' && w.chips && w.ls.i18n2 && !w.avisos.length, 'português baixa, redesenha (com os filtros) e guarda');
  assert.deepStrictEqual(w.chaves, [''], 'os planos de foco já desenhados em inglês são refeitos quando o dicionário chega');
  assert(/LG=l;i18Fail=-1;sessKey='';/.test(html), 'e na troca de idioma');
  w = abre(3); await espera();
  assert(w.I18X[3].Hi == 'Hallo' && w.ls.i18n2_de && w.pedidos.length == 2, 'alemão: arquivo base e o próprio');
  // sem internet e sem nada guardado: um aviso só, nada quebra; quando a internet volta, baixa sozinho
  for (const l of [0, 2, 3]) { w = abre(l, { rede: false }); await espera(); assert.strictEqual(w.avisos.length, 1, 'aviso no idioma ' + l); }
  w.rede = true; w.on.online(); await espera(); assert(w.I18X[3].Hi == 'Hallo' && w.avisos.length == 1, 'volta da internet');
  w = abre(0, { status: 404 }); await espera(); assert(w.avisos.length == 1 && !w.ls.i18n2, 'erro do site não vira dicionário');
  // inglês não precisa de nada: falha calada
  w = abre(1, { rede: false }); await espera(); assert(!w.avisos.length, 'inglês nunca avisa');
  w.troca(0); await espera(); assert.strictEqual(w.avisos.length, 1, 'trocar de idioma avisa de novo');
  // versão anterior guardada e site fora: usa a antiga, sem aviso e sem gravar por cima
  const velho = JSON.stringify({ dict: { Hi: ['Oi velho', 'x'] }, builtin: [], cat: [], v: 'antiga' });
  w = abre(0, { rede: false, guardado: { i18n2: velho } }); await espera();
  assert(w.I18N.Hi[0] == 'Oi velho' && !w.avisos.length && w.ls.i18n2 == velho, 'dicionário anterior guardado');
  w.rede = true; w.on.online(); await espera(); assert(w.I18N.Hi[0] == 'Oi', 'e troca pelo novo quando dá');
  // o dicionário do painel até a 1.28.1 (chaves em português) não é lido
  w = abre(0, { rede: false, guardado: { i18n: JSON.stringify({ dict: { Oi: ['Hi', 'Hola'] }, v: 'nova' }) } }); await espera();
  assert(!w.I18N.Oi && w.avisos.length == 1, 'cache antigo ignorado');
  // versão certa guardada: nenhum pedido
  w = abre(0, { guardado: { i18n2: JSON.stringify({ dict: { Hi: ['Oi', 'Hola'] }, builtin: [], cat: [], v: 'nova' }) } }); await espera();
  assert(!w.pedidos.length && w.I18N.Hi[0] == 'Oi', 'guardado na versão certa: sem internet');
  // idioma da página antes da resposta do relógio
  const lg = html.slice(html.indexOf('let LG=1;'), html.indexOf('\n', html.indexOf('let LG=1;')));
  const LG = ls => new Function('localStorage', "const LANGS=['pt','en','es','de','ru','fr','zh','ko'];" + lg + ';return LG')(ls);
  assert.deepStrictEqual([LG({}), LG({ lg: '0' }), LG({ lang: '0' }), LG({ lg: '7' }), LG({ lg: 'x' }), LG({ lg: '99' })], [1, 0, 0, 7, 1, 1]);
  console.log('idioma do painel: inglês sem dicionário, sem português na fonte, dicionários com e sem internet: ok');
})().catch(e => { console.error(e); process.exit(1); });
