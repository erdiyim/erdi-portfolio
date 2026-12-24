// Hero 3D sahnesi. Yalnızca hero3d/index.js tarafından, uygun cihazda ve sayfa yüklendikten sonra indirilir.
import {
  BackSide, BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, FrontSide, GLSL3, Group, HalfFloatType,
  LinearFilter, LinearSRGBColorSpace, Mesh, NoBlending, OneFactor, PerspectiveCamera, RawShaderMaterial, Scene, Vector2,
  WebGLRenderer, WebGLRenderTarget,
} from 'three';
import { arkaYuz, cam, kose, tel } from './golgelendirici.js';

// Sabit görsel (tools/gorseller/hero-poster.mjs) tam bu anın karesidir: 3D devreye girerken sıçrama olmaz
export const BASLANGIC_ANI = 16.0;
export const DURUS = { x: -0.42, y: 0.52, z: 0.30 };

/** (u, v) ızgarası: konumları köşe gölgelendiricisi hesaplar */
function izgara(uAdet, vAdet) {
  const nokta = new Float32Array((uAdet + 1) * (vAdet + 1) * 3);
  let i = 0;
  for (let a = 0; a <= uAdet; a++) for (let b = 0; b <= vAdet; b++) {
    nokta[i++] = (a / uAdet) * Math.PI * 2;
    nokta[i++] = (b / vAdet) * Math.PI * 2;
    nokta[i++] = 0;
  }
  const dizin = new Uint32Array(uAdet * vAdet * 6);
  i = 0;
  for (let a = 0; a < uAdet; a++) for (let b = 0; b < vAdet; b++) {
    const p = a * (vAdet + 1) + b, q = p + vAdet + 1;
    dizin.set([p, q, p + 1, q, q + 1, p + 1], i);
    i += 6;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(nokta, 3));
  g.setIndex(new BufferAttribute(dizin, 1));
  return g;
}

export function sahneKur(tuval, { boyut, oran }) {
  const cizer = new WebGLRenderer({ canvas: tuval, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  cizer.outputColorSpace = LinearSRGBColorSpace; // gama dönüşümü gölgelendiricide
  cizer.autoClear = false;
  cizer.setClearColor(0x000000, 0);

  const kamera = new PerspectiveCamera(27, 1, 1, 20);
  kamera.position.z = 8.2;
  const arkaHedef = new WebGLRenderTarget(2, 2, { type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter, samples: 4 });

  const u = {
    uZaman: { value: BASLANGIC_ANI },
    uCozunurluk: { value: new Vector2(1, 1) },
    uArka: { value: arkaHedef.texture },
    uFare: { value: new Vector2(0, 0) },
    uGuc: { value: 0 },
    uYaricap: { value: 0.17 },
    uBant: { value: -2 },
    uCikis: { value: 0 },
    uIsik: { value: new Vector2(0, 0) },
    uOpaklik: { value: 1 },
  };
  const malzeme = (fragmentShader, ek) => new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: kose, fragmentShader, uniforms: u, ...ek });
  const geo = izgara(360, 96);
  const parca = (m) => { const p = new Mesh(geo, m); p.frustumCulled = false; return p; };

  const arkaSahne = new Scene(), onSahne = new Scene();
  const arkaGrup = new Group(), onGrup = new Group();
  arkaGrup.add(parca(malzeme(arkaYuz, { side: BackSide, blending: NoBlending })));
  const camParca = parca(malzeme(cam, { side: FrontSide, blending: NoBlending }));
  const telParca = parca(malzeme(tel, { side: DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneFactor }));
  telParca.renderOrder = 1;
  onGrup.add(camParca, telParca);
  arkaSahne.add(arkaGrup);
  onSahne.add(onGrup);

  function boyutla(yeniBoyut, yeniOran) {
    cizer.setPixelRatio(yeniOran);
    cizer.setSize(yeniBoyut, yeniBoyut, false);
    cizer.getDrawingBufferSize(u.uCozunurluk.value);
    arkaHedef.setSize(Math.ceil(u.uCozunurluk.value.x / 2), Math.ceil(u.uCozunurluk.value.y / 2));
  }
  boyutla(boyut, oran);

  // d: { zaman, donX, donY, donZ, olcek, y, telAcik }
  function ciz(d) {
    u.uZaman.value = d.zaman;
    for (const g of [arkaGrup, onGrup]) {
      g.rotation.set(DURUS.x + d.donX, DURUS.y + d.donY, DURUS.z + d.donZ);
      g.position.set(0, d.y, d.z);
    }
    telParca.visible = d.telAcik;
    cizer.setRenderTarget(arkaHedef);
    cizer.clear();
    cizer.render(arkaSahne, kamera);
    cizer.setRenderTarget(null);
    cizer.clear();
    cizer.render(onSahne, kamera);
  }

  /** Gölgelendiriciler arka planda derlenir: ilk çizim ana iş parçacığını kilitlemesin */
  async function hazirla() {
    await cizer.compileAsync(arkaSahne, kamera);
    await cizer.compileAsync(onSahne, kamera);
  }

  function kapat() {
    geo.dispose();
    arkaHedef.dispose();
    [arkaGrup, onGrup].forEach((g) => g.children.forEach((p) => p.material.dispose()));
    cizer.dispose();
  }

  return { ciz, hazirla, boyutla, kapat, u };
}
