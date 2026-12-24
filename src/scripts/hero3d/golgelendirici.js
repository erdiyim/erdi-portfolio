// Hero 3D sahnesinin gölgelendiricileri (GLSL ES 3.00).
// Form: derin olukları halka boyunca burulan, yavaşça akan kapalı bir heykel. Tüm yüzey köşe gölgelendiricisinde
// (u, v) parametresinden hesaplanır; normal de aynı formülün komşu noktalarından gelir.

const ORTAK = /* glsl */ `
precision highp float;
uniform float uZaman;
`;

const FORM = /* glsl */ `
vec3 form(vec2 p) {
  float u = p.x, v = p.y, t = uZaman;
  // Omurga: yavaşça salınan, düzlemden taşan kapalı bir halka
  float R = 1.0 + 0.10 * sin(2.0 * u + 0.6 + t * 0.21);
  vec3 er = vec3(cos(u), sin(u), 0.0);
  vec3 c = er * R;
  c.z += 0.22 * sin(2.0 * u - t * 0.27) + 0.10 * sin(3.0 * u + t * 0.33);
  // Kesit: üç derin yumuşak oluk. v ızgarası oluklarla birlikte burulur (köşeler olukları izler, parlamalar
  // tırtıklanmaz). Bir turda 4/3 dönüş: oluk oluğa denk gelir, dikiş izi oluşmaz.
  float oluk = 0.5 + 0.5 * cos(3.0 * (v + 0.45 * sin(u - t * 0.24)));
  float r = (0.62 + 0.10 * sin(u * 2.0 + 1.1 - t * 0.31)) * (1.0 - 0.58 * (1.0 - oluk * oluk * (3.0 - 2.0 * oluk)));
  float y = v - u * 1.33333333 - t * 0.10;
  vec3 k = c + (er * cos(y) + vec3(0.0, 0.0, sin(y))) * r;
  // Hafif akış: yüzey sıvı gibi dalgalansın
  k += 0.060 * sin(2.2 * k.yzx + vec3(0.0, 1.7, 3.1) + t * 0.50);
  return k;
}
`;

export const kose = /* glsl */ `${ORTAK}
uniform mat4 modelMatrix, viewMatrix, projectionMatrix;
in vec3 position; // xy: (u, v)
out vec3 vN;
out vec3 vP;
out vec2 vUV;
out float vDerinlik;
${FORM}
void main() {
  vec2 p = position.xy;
  const float e = 0.012;
  vec3 o = form(p);
  vec3 du = form(p + vec2(e, 0.0)) - o;
  vec3 dv = form(p + vec2(0.0, e)) - o;
  vN = mat3(modelMatrix) * normalize(cross(du, dv));
  vec4 w = modelMatrix * vec4(o, 1.0);
  vP = w.xyz;
  vUV = p;
  vec4 g = viewMatrix * w;
  vDerinlik = -g.z;
  gl_Position = projectionMatrix * g;
}
`;

// Arka yüzeyin normali ve derinliği: camın içinden geçen ışığın ikinci kırılması ve kalınlığı için
export const arkaYuz = /* glsl */ `${ORTAK}
in vec3 vN;
in float vDerinlik;
out vec4 renk;
void main() { renk = vec4(normalize(vN), vDerinlik); }
`;

// Tel kafes maskesi. Dönen değer 0: cam, 1: tel kafes. "halka" maskenin kenarındaki tarama çizgisi.
const MASKE = /* glsl */ `
uniform vec2 uCozunurluk;
uniform vec2 uFare;      // sahne birimi: merkez 0, yarım kenar 0.5
uniform float uGuc;      // 0..1, fare yakınken yumuşakça açılır
uniform float uYaricap;
uniform float uBant;     // açılıştaki tek tarama (sahne dışındayken etkisiz)
uniform float uCikis;    // 0..1, kaydırınca cam alttan yukarı tel kafese çözülür
float maske(vec3 p, out float halka) {
  vec2 s = (gl_FragCoord.xy - 0.5 * uCozunurluk) / uCozunurluk.y;
  // Kenar cetvelle çizilmiş gibi durmasın: yüzeyin biçimine göre hafifçe dalgalanır
  float dalga = sin(p.x * 3.1 + uZaman * 0.9) * sin(p.y * 2.7 - uZaman * 0.7) + 0.5 * sin(p.z * 5.0 + uZaman);
  float r = uYaricap * uGuc;
  float d = length(s - uFare) + dalga * 0.016;
  float m = (1.0 - smoothstep(r - 0.085, r + 0.015, d)) * smoothstep(0.0, 0.35, uGuc);
  halka = 0.80 * exp(-pow((d - r) / 0.0055, 2.0)) * uGuc + 0.20 * exp(-pow((d - r) / 0.035, 2.0)) * uGuc;
  float y = s.y * 0.96 + s.x * 0.28 + dalga * 0.012;
  float b = smoothstep(uBant - 0.34, uBant - 0.12, y) * (1.0 - smoothstep(uBant - 0.02, uBant + 0.01, y));
  m = max(m, b);
  halka += exp(-pow((y - uBant) / 0.0065, 2.0)) + 0.28 * exp(-pow((y - uBant) / 0.034, 2.0));
  float cizgi = mix(-0.85, 0.75, uCikis);
  float acik = smoothstep(0.0, 0.04, uCikis);
  m = max(m, (1.0 - smoothstep(cizgi - 0.16, cizgi + 0.02, y)) * acik);
  halka += (exp(-pow((y - cizgi) / 0.0075, 2.0)) + 0.25 * exp(-pow((y - cizgi) / 0.035, 2.0))) * acik * (1.0 - uCikis);
  return clamp(m, 0.0, 1.0);
}
`;

const MOR = 'vec3(0.212, 0.102, 0.871)'; // #7f5af0 (doğrusal renk)

export const cam = /* glsl */ `${ORTAK}
uniform vec3 cameraPosition;
uniform mat4 viewMatrix;
uniform sampler2D uArka;
uniform vec2 uIsik; // fareyi gecikmeli izleyen ana ışık
uniform float uOpaklik;
in vec3 vN;
in vec3 vP;
in vec2 vUV;
in float vDerinlik;
out vec4 renk;
${MASKE}
const vec3 MOR = ${MOR};

// Kenarı yumuşak, bir ucu daha parlak ışık kutusu (düz beyaz leke yerine gerçek stüdyo yansıması)
float softbox(vec3 d, vec3 yon, vec3 ust, vec2 boy, float yum) {
  vec3 z = normalize(yon), x = normalize(cross(ust, z)), y = cross(z, x);
  float dz = dot(d, z);
  if (dz <= 0.0) return 0.0;
  vec2 p = vec2(dot(d, x), dot(d, y)) / dz;
  // Yansıma piksele göre çok inceyse kenarını genişlet, parlaklığını o oranda azalt: noktalı parlama olmaz
  vec2 g = min(fwidth(p), vec2(0.6));
  vec2 q = 1.0 - smoothstep(boy - yum - g, boy + yum + g, abs(p));
  q *= boy / (boy + 0.6 * g);
  return q.x * q.y * (0.30 + 0.70 * smoothstep(-boy.x, boy.x, p.x)) * (0.55 + 0.45 * smoothstep(boy.y, -boy.y, p.y));
}

// Sanal stüdyo: karanlık oda, ince ışık kutuları, sağda ve altta mor
vec3 ortam(vec3 d) {
  vec3 c = mix(vec3(0.0006, 0.0006, 0.0014), vec3(0.0060, 0.0052, 0.0110), smoothstep(-0.6, 1.0, d.y));
  c += softbox(d, vec3(-0.45 + uIsik.x * 0.9, 1.0, 0.55 + uIsik.y * 0.5), vec3(0.0, 0.0, 1.0), vec2(1.10, 0.13), 0.09) * vec3(5.2, 5.2, 5.6);
  c += softbox(d, vec3(-1.0, 0.25, 0.75), vec3(0.0, 1.0, 0.0), vec2(0.045, 1.3), 0.030) * vec3(4.4, 4.4, 4.8);
  c += softbox(d, vec3(0.9, 0.55, 0.9), vec3(-0.4, 1.0, 0.0), vec2(0.020, 0.8), 0.016) * vec3(3.0, 3.0, 3.4);
  c += softbox(d, vec3(1.0, -0.20, 0.05 + uIsik.x * 0.3), vec3(0.0, 1.0, 0.0), vec2(0.30, 0.95), 0.28) * MOR * 3.0;
  c += softbox(d, vec3(-0.3, -1.0, 0.25), vec3(0.0, 0.0, 1.0), vec2(0.75, 0.16), 0.16) * MOR * 2.2;
  c += MOR * 0.012 * pow(max(dot(d, normalize(vec3(0.3, 0.1, -1.0))), 0.0), 3.0);
  return c;
}

void main() {
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
  float nv = clamp(dot(N, V), 0.0, 1.0);
  vec2 ekran = gl_FragCoord.xy / uCozunurluk;
  // Beş örnek: camın arkasındaki kıvrımların sınırı basamaklı değil, buzlu camdaki gibi yumuşak görünür
  vec2 yer = ekran - (mat3(viewMatrix) * N).xy * 0.035;
  vec4 arka = texture(uArka, yer) * 0.28;
  arka += (texture(uArka, yer + vec2(0.0042, 0.0016)) + texture(uArka, yer + vec2(-0.0016, 0.0042))
         + texture(uArka, yer - vec2(0.0042, 0.0016)) + texture(uArka, yer - vec2(-0.0016, 0.0042))) * 0.18;
  float kalinlik = clamp(arka.w - vDerinlik, 0.0, 1.6);

  // İki yüzeyli kırılma: ön yüzün normali, arka yüzün normaliyle karıştırılır; renkler ayrı kırılır (dağılma)
  vec3 nk = normalize(N - 0.42 * arka.xyz);
  vec3 kir = vec3(
    ortam(refract(-V, nk, 1.0 / 1.33)).r,
    ortam(refract(-V, nk, 1.0 / 1.45)).g,
    ortam(refract(-V, nk, 1.0 / 1.60)).b);
  vec3 emilim = exp(-(0.08 + kalinlik) * vec3(1.9, 2.3, 1.3));

  float F = 0.05 + 0.95 * pow(1.0 - nv, 5.0);
  vec3 yansima = ortam(reflect(-V, N));
  vec3 c = kir * emilim * (1.0 - F) * 3.4;
  c += MOR * exp(-kalinlik * 5.5) * smoothstep(0.0, 0.10, kalinlik) * 0.10 * nv;
  c += yansima * (F + 0.46 * vec3(0.92, 0.90, 1.0));
  // İnce kenar ışığı
  float kenar = pow(1.0 - nv, 4.6);
  c += MOR * kenar * 0.46 + vec3(0.9, 0.88, 1.0) * pow(1.0 - nv, 9.0) * 0.14;

  float halka;
  float m = maske(vP, halka);
  c += (MOR * 1.9 + 0.22) * halka;

  c = 1.0 - exp(-c * 1.25);
  c = pow(c, vec3(1.0 / 2.2));
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0; // renk basamağı oluşmasın
  float a = (1.0 - m) * uOpaklik;
  renk = vec4(max(c, 0.0) * a, a);
}
`;

export const tel = /* glsl */ `${ORTAK}
uniform float uOpaklik;
uniform vec3 cameraPosition;
in vec3 vN;
in vec3 vP;
in vec2 vUV;
in float vDerinlik;
out vec4 renk;
${MASKE}
float cizgi(float x, float kalin) {
  float g = fwidth(x);
  float d = abs(fract(x - 0.5) - 0.5) / max(g, 1e-5);
  // Çok sıkışan yerlerde çizgiler kaynaşıp parlamasın
  return (1.0 - smoothstep(kalin - 0.6, kalin + 0.6, d)) * (1.0 - smoothstep(0.18, 0.55, g));
}
void main() {
  float halka;
  float m = maske(vP, halka);
  if (m < 0.004) discard;
  vec2 g = vUV / 6.28318530718 * vec2(96.0, 27.0);
  float ag = max(max(cizgi(g.x, 0.75), cizgi(g.y, 0.75)), 0.55 * cizgi(g.x + g.y, 0.55));
  vec2 dn = abs(fract(g - 0.5) - 0.5) / max(fwidth(g), vec2(1e-5));
  float dugum = 1.0 - smoothstep(1.2, 2.4, length(dn));
  float on = gl_FrontFacing ? 1.0 : 0.34;
  float yakin = smoothstep(9.6, 6.4, vDerinlik);
  float nv = abs(dot(normalize(vN), normalize(cameraPosition - vP)));
  // Kaydırınca tüm form tel kafese dönüyor: çizgiler üst üste binip beyaza patlamasın diye ışığı kısılır
  float kis = mix(1.0, 0.50, uCikis);
  vec3 c = mix(vec3(0.33, 0.23, 0.80), vec3(0.60, 0.47, 1.0), on * yakin) * ag * (0.30 + 0.55 * yakin) * kis;
  c += vec3(0.80, 0.72, 1.0) * dugum * 0.42 * yakin * kis;
  c += vec3(0.498, 0.353, 0.941) * (0.05 + 0.16 * pow(1.0 - nv, 2.0)); // yüzeyin hayaleti: boşluk değil, içi görünen cam
  c *= on * m * uOpaklik;
  renk = vec4(c, max(c.r, max(c.g, c.b)) * 0.5);
}
`;
