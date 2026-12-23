/**
 * Transforma as malhas de src/assets/modelos (scripts/modelar.py) em aparelhos
 * prontos para a cena: materiais, linhas de junção, marca e detalhes da placa.
 */
import * as THREE from 'three';
import type {IdAparelho} from './content';

type Malha = {p: string; n: string; o: string; t: string};
const arquivos: Record<IdAparelho, () => Promise<{default: unknown}>> = {
  sphere: () => import('../assets/modelos/sphere.json'),
  ultra: () => import('../assets/modelos/ultra.json'),
  virto: () => import('../assets/modelos/virto.json'),
  lyric: () => import('../assets/modelos/lyric.json'),
};

export type Modelo = {
  id: IdAparelho;
  partes: {geo: THREE.BufferGeometry; mat: THREE.Material}[];
  /** Largura do aparelho quando a altura é 2, para caber na vaga. */
  largura: number;
  altura: number;
  /** Ponto em torno do qual o aparelho gira. */
  centro: [number, number, number];
  /** Pose de descanso: [tombo, giro, inclinação]. */
  pose: [number, number, number];
};

const bytes = (b64: string) => {
  const s = atob(b64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
};

function geometria(m: Malha) {
  const g = new THREE.BufferGeometry();
  const p = Float32Array.from(new Int16Array(bytes(m.p)), (v) => v / 8192);
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(bytes(m.n)), (v) => v / 127), 3));
  g.setAttribute('oclusao', new THREE.BufferAttribute(new Uint8Array(bytes(m.o)), 1, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(m.t)), 1));
  return g;
}

/** Acrescenta ao material a oclusão gravada e um trecho que pinta por posição. */
function vestir<T extends THREE.MeshPhysicalMaterial>(mat: T, pintura = '', uniforms: Record<string, THREE.IUniform> = {}, relevo = ''): T {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float oclusao; varying float vOc; varying vec3 vP; varying vec3 vN0;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOc = oclusao; vP = position; vN0 = normal;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying float vOc; varying vec3 vP; varying vec3 vN0;
${Object.keys(uniforms).map((k) => `uniform sampler2D ${k};`).join('\n')}
uniform mat3 normalMatrix;
float linha(float d, float w) { float a = fwidth(d) * .8 + 1e-5; return 1. - smoothstep(w - a, w + a, abs(d)); }
float maxs(float a, float b, float k) { float h = clamp(.5 + .5 * (a - b) / k, 0., 1.); return mix(b, a, h) + k * h * (1. - h); }
float sorte(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
float ruido(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(sorte(i), sorte(i + vec3(1,0,0)), f.x), mix(sorte(i + vec3(0,1,0)), sorte(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(sorte(i + vec3(0,0,1)), sorte(i + vec3(1,0,1)), f.x), mix(sorte(i + vec3(0,1,1)), sorte(i + vec3(1,1,1)), f.x), f.y), f.z); }`,
      )
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat metalExtra = -1.;')
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>\n${pintura}\nif (metalExtra >= 0.) metalnessFactor = metalExtra;\ndiffuseColor.rgb *= mix(.12, 1., vOc * vOc);`,
      )
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${relevo}`)
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular *= mix(.1, 1., vOc); reflectedLight.indirectDiffuse *= mix(.35, 1., vOc);');
  };
  mat.customProgramCacheKey = () => pintura + relevo;
  return mat;
}

function tela(w: number, h: number, desenha: (c: CanvasRenderingContext2D) => void, cor = false) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  desenha(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.anisotropy = 8;
  if (cor) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const marca = () =>
  tela(1024, 160, (c) => {
    c.fillStyle = '#000';
    c.fillRect(0, 0, 1024, 160);
    c.fillStyle = '#fff';
    c.scale(1.4, 1);
    c.font = '800 128px Arial, Helvetica, sans-serif';
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    [...'PHONAK'].forEach((l, i) => c.fillText(l, 66 + i * 120, 86));
  });

/** Placa do Virto: vermelho = prata, verde = cinza das grelhas, azul = disco brilhante. */
const placa = () =>
  tela(2048, 2048, (c) => {
    const e = 1024;
    c.fillStyle = '#000';
    c.fillRect(0, 0, 2048, 2048);
    c.translate(e, e);
    c.scale(e, -e);
    c.lineCap = 'round';
    c.fillStyle = '#00f';
    c.beginPath();
    c.arc(0, 0.05, 0.73, 0, 7);
    c.fill();
    // grelhas dos microfones
    for (const s of [1, -1]) {
      c.fillStyle = '#0f0';
      c.beginPath();
      const p = (a: number, r: number) => [s * r * Math.cos((a * Math.PI) / 180), 0.05 + r * Math.sin((a * Math.PI) / 180)] as const;
      for (let a = 11; a <= 56; a += 1) c.lineTo(...p(a, 0.665));
      c.lineTo(...p(59, 0.61));
      for (let a = 54; a >= 14; a -= 1) c.lineTo(...p(a, 0.535 + 0.03 * Math.abs((a - 33) / 21) ** 2));
      c.lineTo(...p(9, 0.60));
      c.fill();
    }
    // antena em três braços
    c.fillStyle = '#ff0';
    for (const s of [1, -1])
      for (const a of [19, 26, 33, 40, 47]) {
        c.beginPath();
        c.arc(s * 0.6 * Math.cos((a * Math.PI) / 180), 0.05 + 0.6 * Math.sin((a * Math.PI) / 180), 0.017, 0, 7);
        c.fill();
      }
    c.strokeStyle = '#f00';
    c.lineWidth = 0.052;
    c.beginPath();
    c.arc(0, 0.05, 0.185, 0, 7);
    c.stroke();
    for (const a of [30, 150, 270]) {
      const [x, y] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      c.beginPath();
      c.moveTo(x * 0.2, 0.05 + y * 0.2);
      c.lineTo(x * 0.37, 0.05 + y * 0.37);
      c.stroke();
    }
    c.fillStyle = '#000';
    c.beginPath();
    c.arc(0, 0.05, 0.158, 0, 7);
    c.fill();
    c.fillStyle = '#f00';
    c.beginPath();
    c.arc(0, 0.05, 0.042, 0, 7);
    c.fill();
    // luz
    c.lineWidth = 0.066;
    c.beginPath();
    c.moveTo(0.29, -0.47);
    c.lineTo(0.38, -0.40);
    c.stroke();
  });

/** Materiais que mudam em tempo real: a cor do Audéo R e as luzes. */
export const vivos = {
  corUltra: new THREE.Color('#c6c7c7'),
  luzes: {} as Partial<Record<IdAparelho, THREE.MeshPhysicalMaterial>>,
};

function retro(id: 'sphere' | 'ultra', m: Record<string, Malha>): Modelo['partes'] {
  const cor = id === 'ultra' ? vivos.corUltra : new THREE.Color('#d6d6d4');
  const base = {metalness: 0.46, roughness: 0.4, clearcoat: 0.22, clearcoatRoughness: 0.4};
  // A junção separa a peça das costas da peça de baixo, como nas fotos.
  const junta =
    id === 'sphere'
      ? `float q = maxs((.17 - .33 * vP.y * vP.y * step(0., vP.y)) - .10 - vP.z + .05 * vP.y, -.79 - vP.y, .30);
         diffuseColor.rgb *= 1. - .62 * linha(q, .0032);`
      : `float q = -.80 - vP.y + .10 * vP.x * vP.x * 4. + .07 * (vP.z - .2);
         diffuseColor.rgb *= 1. - .5 * linha(q, .003);`;
  const logo = `if (vP.x > 0. && vN0.x > .3) { vec2 l = vec2((vP.y + .66) / .46, (vP.z + .085 + .05 * vP.y) / .074 + .5);
    if (l.x > 0. && l.x < 1. && l.y > 0. && l.y < 1.) { float t = texture2D(uMarca, l).r; diffuseColor.rgb *= mix(1., .5, t); } }`;
  const casca = vestir(new THREE.MeshPhysicalMaterial(base), junta + logo, {uMarca: {value: marca()}});
  const tecla = vestir(new THREE.MeshPhysicalMaterial({...base, roughness: 0.4}));
  casca.color = cor;
  tecla.color = cor;
  const luz = new THREE.MeshPhysicalMaterial({color: '#d9dcda', roughness: 0.35, emissive: '#2bd455', emissiveIntensity: 0});
  vivos.luzes[id] = luz;
  const vidro = {roughness: 0.12, metalness: 0, transparent: true, depthWrite: false};
  return [
    {geo: geometria(m.corpo), mat: casca},
    {geo: geometria(m.tecla), mat: tecla},
    {geo: geometria(m.luz), mat: luz},
    {geo: geometria(m.contato), mat: new THREE.MeshPhysicalMaterial({color: '#e9e6df', metalness: 1, roughness: 0.2})},
    {geo: geometria(m.alma), mat: new THREE.MeshPhysicalMaterial({color: '#b9744a', metalness: 0.6, roughness: 0.4})},
    {geo: geometria(m.fio), mat: new THREE.MeshPhysicalMaterial({...vidro, color: '#f4f7f6', opacity: 0.42, clearcoat: 1})},
    {geo: geometria(m.receptor), mat: new THREE.MeshPhysicalMaterial({color: '#3b3d3e', roughness: 0.35, metalness: 0.3})},
    {geo: geometria(m.oliva), mat: new THREE.MeshPhysicalMaterial({...vidro, color: '#5b6163', opacity: 0.55, side: THREE.DoubleSide, clearcoat: 1})},
  ];
}

function virto(m: Record<string, Malha>): Modelo['partes'] {
  const pintura = `if (vN0.z > .35 && vP.z > .02) { vec4 k = texture2D(uPlaca, vP.xy * .5 + .5);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.022), smoothstep(.45, .55, k.b)); roughnessFactor = mix(roughnessFactor, .12, k.b);
      float g = smoothstep(.45, .55, k.g), r = smoothstep(.45, .55, k.r), furo = g * r; r *= 1. - furo;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.23, .235, .24), g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80), r);
      roughnessFactor = mix(roughnessFactor, .42, max(g, r)); metalExtra = max(g * .3, r * .55); diffuseColor.rgb *= 1. - .97 * furo; }`;
  const mat = {color: '#3d3e40', roughness: 0.26, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.12};
  return [
    {geo: geometria(m.corpo), mat: vestir(new THREE.MeshPhysicalMaterial(mat), pintura, {uPlaca: {value: placa()}})},
    {geo: geometria(m.tecla), mat: vestir(new THREE.MeshPhysicalMaterial({...mat, color: '#4a4c4d', roughness: 0.32}))},
  ];
}

function lyric(m: Record<string, Malha>): Modelo['partes'] {
  const poros = `{ vec3 q = vP * 46.; float e = .35; float n0 = ruido(q) + .5 * ruido(q * 2.3);
    vec3 g = vec3(ruido(q + vec3(e,0,0)) + .5 * ruido((q + vec3(e,0,0)) * 2.3), ruido(q + vec3(0,e,0)) + .5 * ruido((q + vec3(0,e,0)) * 2.3), ruido(q + vec3(0,0,e)) + .5 * ruido((q + vec3(0,0,e)) * 2.3)) - n0;
    normal = normalize(normal - normalMatrix * g * .30); }`;
  const claro = {roughness: 0.12, metalness: 0, clearcoat: 1};
  return [
    {geo: geometria(m.espuma), mat: vestir(new THREE.MeshPhysicalMaterial({color: '#f0c808', roughness: 0.88, sheen: 0.4, sheenColor: '#ffe45c', sheenRoughness: 0.6}), '', {}, poros)},
    {geo: geometria(m.nucleo), mat: vestir(new THREE.MeshPhysicalMaterial({...claro, color: '#dfe2e2', metalness: 0.35}))},
    {geo: geometria(m.mic), mat: vestir(new THREE.MeshPhysicalMaterial({...claro, color: '#c9cdce', metalness: 0.25, roughness: 0.25}))},
    {geo: geometria(m.aro), mat: new THREE.MeshPhysicalMaterial({color: '#8f9698', metalness: 0.7, roughness: 0.3})},
    {geo: geometria(m.laco), mat: new THREE.MeshPhysicalMaterial({color: '#1f63b5', roughness: 0.4})},
  ];
}

const FICHA: Record<IdAparelho, Pick<Modelo, 'largura' | 'altura' | 'centro' | 'pose'>> = {
  sphere: {largura: 1.05, altura: 2.2, centro: [0, 0.02, 0.02], pose: [0.04, -0.5, -0.06]},
  ultra: {largura: 1.1, altura: 2.2, centro: [0, 0.02, 0.02], pose: [0.04, -0.5, 0.1]},
  virto: {largura: 2.1, altura: 2.05, centro: [-0.05, -0.02, -0.25], pose: [0.1, 0.32, 0]},
  lyric: {largura: 2.5, altura: 1.9, centro: [0, 0, 0], pose: [0.2, -0.85, 0.08]},
};

export async function carregar(id: IdAparelho): Promise<Modelo> {
  const m = (await arquivos[id]()).default as Record<string, Malha>;
  const partes = id === 'virto' ? virto(m) : id === 'lyric' ? lyric(m) : retro(id, m);
  return {id, partes, ...FICHA[id]};
}

/** Estúdio de foto: caixas de luz grandes num ambiente cinza. É o que dá o brilho acetinado. */
export function estudio(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0.46, 0.47, 0.465);
  const caixa = (x: number, y: number, z: number, w: number, h: number, i: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(i, i, i * 0.985), side: THREE.DoubleSide}));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  caixa(0, 6, 1.5, 7, 5, 4.2);
  caixa(-6, 1.5, 2.5, 3.2, 8, 4.0);
  caixa(6.5, 0.5, 0.5, 2.4, 8, 3.2);
  caixa(1.5, 2.5, 7, 3, 2.2, 1.5);
  caixa(0, 1, -7, 9, 5, 1.6);
  caixa(0, -6, 0, 9, 9, 0.3);
  const pm = new THREE.PMREMGenerator(renderer);
  const alvo = pm.fromScene(s, 0.025);
  pm.dispose();
  return alvo;
}
