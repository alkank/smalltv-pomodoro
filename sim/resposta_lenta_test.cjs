// Resposta JSON para quem para de receber: compila webFastClient, webLoop, webSendPart, jsonFlush e jsonEnd REAIS com o TCP e o envio do core
// 3.1.2 de mentira (prazo por objeto, 3 escritas por pedaço) e confere que o relógio para no máximo ~2 s, uma vez só, e que nenhum pedaço chega pela metade.
const fs = require('fs'), path = require('path');
const out = process.argv[2];
if (!out) throw Error('saida.cpp obrigatória');
const src = fs.readFileSync(path.join(__dirname, '../smalltv-pomodoro/modulos/web_portal.cpp'), 'utf8').replace(/\r\n/g, '\n');
const fn = sig => { const a = src.indexOf(sig); if (a < 0) throw Error('não achei ' + sig); return src.slice(a, src.indexOf('\n}', a) + 3); };
for (const f of ['web_portal', 'storage_stats']) {
  const s = fs.readFileSync(path.join(__dirname, '../smalltv-pomodoro/modulos/' + f + '.cpp'), 'utf8'), k = (s.match(/server\.sendContent/g) || []).length;
  if (k != (f == 'web_portal' ? 2 : 0)) throw Error(f + ': resposta em partes passa pelo webSendPart (sendContent direto pode prender a tela)');
}
fs.writeFileSync(out, `#include <cassert>
#include <cstdint>
#include <cstdio>
#include <memory>
#include <string>
#define ESP8266 1
static uint32_t agora = 1; static uint32_t millis() { return agora; }
static int espaco = 1072, porMs = 100; static uint32_t paraEm = 0xFFFFFFFF, voltaEm = 0xFFFFFFFF;
static void delay(int ms) { while (ms--) { agora++; if (agora < paraEm || agora >= voltaEm) espaco = std::min(1072, espaco + porMs); } }
static void yield() {}
struct Rede { std::string rx; bool viva = true, cortada = false; };
struct WiFiClient { std::shared_ptr<Rede> r; uint32_t prazo = 5000;  // o core põe 5 s no do servidor; cópia leva o valor e segue sozinha
  bool connected() { return r && r->viva; } void abort() { if (r) { r->viva = false; r->cortada = true; } }
  void setNoDelay(bool) {} void setTimeout(uint32_t t) { prazo = t; } int availableForWrite() { return connected() ? espaco : 0; }
  size_t escreve(const char *p, size_t n, uint32_t max) { size_t k = 0; uint32_t t = agora; while (k < n && connected()) { size_t w = std::min<size_t>(n - k, espaco); if (w) { r->rx.append(p + k, w); espaco -= w; k += w; t = agora; } else { if (agora - t >= max) break; delay(1); } } return k; } };
struct String { std::string s; String() {} String(const char *p) : s(p) {} size_t length() const { return s.size(); } const char *c_str() const { return s.c_str(); } String &operator=(const char *p) { s = p; return *this; } };
static uint8_t diagWhere; static size_t sendRem; static void webSendPump() {}
static uint32_t demora;
struct { WiFiClient c; WiFiClient &client() { return c; } void handleClient() { agora += demora; }
  void sendContent_P(const char *p, size_t k) { char h[12]; int n = snprintf(h, sizeof h, "%zx\\r\\n", k); c.escreve(h, n, c.prazo); c.escreve(p, k, 1000); c.escreve("\\r\\n", 2, c.prazo); } } server;
#define WEB_SEND_MS ${src.match(/#define WEB_SEND_MS (\d+)/)[1]}
${fn('static void webFastClient()')}${fn('void webLoop() {\n  if (sendRem)')}#define WEB_PART ${src.match(/#define WEB_PART (\d+)/)[1]}
${fn('void webSendPart(')}${fn('void jsonFlush(')}${fn('void jsonEnd(')}
static uint32_t resposta(int pedacos) { server.c = WiFiClient(); server.c.r = std::make_shared<Rede>(); espaco = 1072; diagWhere = 0; webFastClient(); uint32_t t = agora;
  for (int i = 0; i < pedacos; i++) { std::string b(i % 5 == 4 ? 2300 : 700, 'a' + i % 26); String j(b.c_str()); if (i % 3) { jsonFlush(j); assert(!j.length()); } else { webSendPart(j); assert(j.length() == b.size()); } delay(1); }
  String fim("}"); jsonEnd(fim); return agora - t; }
// lê os pedaços: 0 = furado, 1 = inteiro até o fim, 2 = só pedaços inteiros, sem o fim (conexão cortada)
static int confere(const std::string &r) { size_t p = 0; while (p < r.size()) { size_t e = r.find("\\r\\n", p); if (e == std::string::npos) return 0; size_t n = strtoul(r.c_str() + p, 0, 16); p = e + 2 + n; if (p + 2 > r.size() || r.compare(p, 2, "\\r\\n")) return 0; p += 2; if (!n) return p == r.size(); } return 2; }
int main() {
  uint32_t t = resposta(12);
  assert(server.c.r->viva && confere(server.c.r->rx) == 1 && t < 500 && !diagWhere);        // rede boa: inteiro, sem aviso
  porMs = 2; t = resposta(12); assert(server.c.r->viva && confere(server.c.r->rx) == 1);     // rede fraca, mas andando: não corta
  porMs = 100;
  for (int em = 0; em < 40; em++) {  // para de receber em qualquer ponto, até no pedaço final: um prazo só, corte e motivo anotado
    paraEm = agora + em; voltaEm = 0xFFFFFFFF; t = resposta(12); int c = confere(server.c.r->rx);
    if (!c || t > 2600 || (server.c.r->viva ? c != 1 : c != 2 || diagWhere != 3)) { printf("em %d: %u ms, confere %d\\n", em, (unsigned)t, c); return 1; }
  }
  for (int volta : {300, 900, 1500, 1900, 2100, 3000}) for (int em = 0; em < 12; em++) {  // falha curta: completa ou cortada, nunca furada
    paraEm = agora + em; voltaEm = paraEm + volta; t = resposta(12); int c = confere(server.c.r->rx);
    if (!c || t > 2600 || (volta < 1950 && c != 1)) { printf("volta em %d (%d): %u ms, confere %d\\n", volta, em, (unsigned)t, c); return 1; }
  }
  demora = 100; diagWhere = 0; webLoop(); assert(!diagWhere); demora = 700; webLoop(); assert(diagWhere == 4); diagWhere = 1; webLoop(); assert(diagWhere == 1);
  puts("resposta lenta: ok (prazo no cliente do servidor, um corte só, rede fraca completa, motivo em stallAt)");
}
`.replace('#include <memory>', '#include <algorithm>\n#include <memory>'));
