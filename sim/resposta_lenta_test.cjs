// Resposta JSON para quem para de receber: compila webFastClient, webLoop e jsonFlush REAIS com o TCP e o envio do core
// 3.1.2 de mentira (prazo por objeto, 3 escritas por pedaço) e confere que o relógio para no máximo ~4 s, uma vez só.
const fs = require('fs'), path = require('path');
const out = process.argv[2];
if (!out) throw Error('saida.cpp obrigatória');
const src = fs.readFileSync(path.join(__dirname, '../smalltv-pomodoro/modulos/web_portal.cpp'), 'utf8').replace(/\r\n/g, '\n');
const fn = sig => { const a = src.indexOf(sig); if (a < 0) throw Error('não achei ' + sig); return src.slice(a, src.indexOf('\n}', a) + 3); };
if (/server\.sendContent\(chunk\)/.test(fs.readFileSync(path.join(__dirname, '../smalltv-pomodoro/modulos/storage_stats.cpp'), 'utf8'))) throw Error('/api/files: os pedaços passam pelo jsonFlush');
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
struct String { std::string s; String() {} String(const char *p) : s(p) {} size_t length() const { return s.size(); } String &operator=(const char *p) { s = p; return *this; } };
static uint8_t diagWhere; static size_t sendRem; static void webSendPump() {}
static uint32_t demora;
struct { WiFiClient c; WiFiClient &client() { return c; } void handleClient() { agora += demora; }
  void sendContent(const String &v) { char h[12]; int n = snprintf(h, sizeof h, "%zx\\r\\n", v.s.size()); c.escreve(h, n, c.prazo); c.escreve(v.s.data(), v.s.size(), 1000); c.escreve("\\r\\n", 2, c.prazo); } } server;
#define WEB_SEND_MS ${src.match(/#define WEB_SEND_MS (\d+)/)[1]}
${fn('static void webFastClient()')}${fn('void webLoop() {\n  if (sendRem)')}${fn('void jsonFlush(')}
static uint32_t resposta(int pedacos) { server.c = WiFiClient(); server.c.r = std::make_shared<Rede>(); espaco = 1072; diagWhere = 0; webFastClient(); uint32_t t = agora;
  for (int i = 0; i < pedacos; i++) { String j(std::string(700, 'a' + i % 26).c_str()); jsonFlush(j); assert(!j.length()); delay(1); } return agora - t; }
int main() {
  uint32_t t = resposta(12);
  assert(server.c.r->viva && server.c.r->rx.size() == 12 * (700 + 7) && t < 500 && !diagWhere);        // rede boa: inteiro, sem aviso
  porMs = 2; t = resposta(12); assert(server.c.r->viva && server.c.r->rx.size() == 12 * 707);           // rede fraca, mas andando: não corta
  porMs = 100;
  for (int em = 0; em < 12; em++) {  // para de receber em qualquer ponto: um prazo só, conexão cortada e o motivo anotado
    paraEm = agora + em; t = resposta(40); assert(server.c.r->cortada && diagWhere == 3); if (t > 3300) { printf("parou %u ms (corte em %d)\\n", (unsigned)t, em); return 1; }
  }
  paraEm = agora + 2; voltaEm = agora + 900; t = resposta(12);                                            // falha curta (uma retransmissão): completa
  assert(server.c.r->viva && server.c.r->rx.size() == 12 * 707);
  demora = 100; diagWhere = 0; webLoop(); assert(!diagWhere); demora = 700; webLoop(); assert(diagWhere == 4); diagWhere = 1; webLoop(); assert(diagWhere == 1);
  puts("resposta lenta: ok (prazo no cliente do servidor, um corte só, rede fraca completa, motivo em stallAt)");
}
`.replace('#include <memory>', '#include <algorithm>\n#include <memory>'));
