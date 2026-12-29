// Resposta da Alexa: executa o hueLight (net_services.cpp) como JavaScript e confere que as 3 lâmpadas dão JSON válido.
// Pega resposta cortada (buffer menor que o texto) e aspas erradas, que a Alexa ignora sem avisar.
const source = require('./fonte.cjs');
const a = source.indexOf('static void hueLight(String &j, int i) {');
if (a < 0) throw Error('não achei o hueLight');
const body = source.slice(source.indexOf('{', a) + 1, source.indexOf('\n}', a));
if (/snprintf_P\((?!id,)/.test(body)) throw Error('hueLight: só o uniqueid usa buffer fixo; o JSON tem cerca de 270 bytes');
const js = body.replace(/^\s*(uint8_t|WiFi|char|snprintf_P).*$/gm, '').replace(/\bF\(/g, '(');
for (let lang = 0; lang < 3; lang++) for (let i = 0; i < 3; i++) {
  const txt = new Function('i', 'id', 'hueOn', 'tr', 'alexaBri', `let j = ''; ${js}; return j;`)(i, 'AA:BB:CC:DD:EE:FF:00:11-0' + (i + 1), () => i === 1, (...t) => t[lang], 255);
  const o = JSON.parse(txt);
  if (o.state.on !== (i === 1) || !o.name || !o.uniqueid.endsWith('0' + (i + 1)) || !o.swversion) throw Error('hueLight: campo errado em ' + txt);
}
console.log('alexa_json: 3 lâmpadas em 3 idiomas ok');
