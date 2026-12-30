// Envio de fotos e do painel aos poucos: compila o trecho REAL de modulos/web_portal.cpp com um TCP de mentira e confere
// que nenhuma volta do laço prende a tela, que o arquivo chega inteiro e que todo fim (certo, corte, demora) fecha o arquivo.
const fs = require('fs'), path = require('path');
const out = process.argv[2];
if (!out) throw Error('saida.cpp obrigatória');
const src = fs.readFileSync(path.join(__dirname, '../smalltv-pomodoro/modulos/web_portal.cpp'), 'utf8').replace(/\r\n/g, '\n');
const a = src.indexOf('static File sendFile;'), b = src.indexOf('#else', a);
if (a < 0 || b < 0) throw Error('não achei o envio aos poucos');
for (const m of src.slice(b).matchAll(/webStreamFile\((\w+), [^\n]*\n([^\n]*)/g))
  if (new RegExp('^\\s*' + m[1] + '\\.close\\(\\)').test(m[2]) && !/else webStreamFile/.test(m[0])) throw Error('quem chama webStreamFile não pode fechar o arquivo: ' + m[0]);
fs.writeFileSync(out, `#include <cassert>
#include <cstdint>
#include <cstdio>
#include <cstring>
#include <memory>
#include <string>
#define F(x) x
#define PSTR(x) x
typedef const char *PGM_P;
enum { HTTP_GET, HTTP_HEAD };
static uint32_t agora = 1;
static uint32_t millis() { return agora; }
static int espaco, porMs;        // buffer livre do TCP e quanto o Wi-Fi escoa por ms
static void delay(int ms) { agora += ms; espaco += porMs * ms; if (espaco > 1072) espaco = 1072; }
struct Arq { std::string d; size_t p = 0; bool aberto = true; };
struct File { std::shared_ptr<Arq> a; size_t size() { return a->d.size(); } void close() { if (a) a->aberto = false; a.reset(); }
  size_t read(uint8_t *o, size_t n) { assert(a && a->aberto); n = std::min(n, a->d.size() - a->p); memcpy(o, a->d.data() + a->p, n); a->p += n; return n; } };
struct Rede { std::string recebido; bool viva = true, cortada = false; };
struct WiFiClient { std::shared_ptr<Rede> r; bool connected() { return r && r->viva; } void abort() { if (r) { r->cortada = true; r->viva = false; } }
  void setNoDelay(bool) {} void setTimeout(int) {} int availableForWrite() { return espaco; }
  size_t write(const uint8_t *b, size_t n) { assert((int)n <= espaco); espaco -= n; r->recebido.append((const char *)b, n); return n; } };
static uint8_t diagWhere; static int metodo, atendidos;
struct { WiFiClient c; size_t len = 0; WiFiClient &client() { return c; } int method() { return metodo; } void sendHeader(const char *, const char *) {}
  void setContentLength(size_t n) { len = n; } void send_P(int, PGM_P, PGM_P) {} void handleClient() { atendidos++; } } server;
${src.slice(a, b)}
static std::shared_ptr<Arq> manda(size_t n) {
  auto q = std::make_shared<Arq>(); for (size_t i = 0; i < n; i++) q->d += (char)(i * 31 + i / 256);
  server.c.r = std::make_shared<Rede>(); File f{q}; webStreamFile(f, "image/gif"); assert(server.len == n); return q;
}
static uint32_t pior;
static int voltas(int max) { int v = 0; atendidos = 0; pior = 0; while (!atendidos && v < max) { uint32_t t = agora; webLoop(); pior = std::max(pior, agora - t); v++; agora += 5; espaco = std::min(1072, espaco + porMs * 5); } return v; }
int main() {
  for (size_t n : {1u, 511u, 512u, 513u, 53479u, 185134u}) {     // rede boa e fraca: chega inteiro, sem prender a tela
    for (int vel : {100, 3}) {
      porMs = vel; espaco = 1072; auto q = manda(n); voltas(100000);
      assert(server.c.r->recebido == q->d && !server.c.r->cortada && !q->aberto && pior <= 205);
    }
  }
  porMs = 0; espaco = 1072; auto q = manda(50000); voltas(5000);  // Wi-Fi parado: desiste em ~5 s, corta e volta a atender
  assert(server.c.r->cortada && !q->aberto && atendidos == 1 && pior <= 205);
  porMs = 100; q = manda(50000); webLoop(); server.c.r->viva = false; voltas(50); assert(!q->aberto && atendidos == 1);  // navegador saiu no meio
  q = manda(50000); q->d.resize(20000); voltas(5000); assert(server.c.r->cortada && !q->aberto && atendidos == 1);          // arquivo encurtou
  { auto v = manda(0); voltas(3); assert(atendidos == 1); }
  metodo = HTTP_HEAD; q = manda(100); voltas(3); assert(atendidos == 1 && server.c.r->recebido.empty());
  puts("envio aos poucos: arquivo inteiro, no máximo ~200 ms por volta, e corte, demora e HEAD liberam o arquivo e o servidor");
}
`);
