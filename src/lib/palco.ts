/**
 * O palco 3D: uma tela fixa e transparente sobre a página.
 *
 * Cada elemento [data-vaga] recebe um aparelho, que acompanha a vaga na rolagem,
 * segue o cursor e pode ser girado 360° arrastando. No computador, o aparelho
 * da abertura viaja até o seu capítulo. Os pinos [data-pino] dentro da vaga
 * ficam presos a pontos do aparelho; ao focar um deles, o aparelho se vira.
 */
import * as THREE from 'three';
import {aparelhos, type IdAparelho} from './content';
import {carregar, estudio, vivos, type Modelo} from './modelos';

const DIST = 1700;
const lim = (v: number, m: number) => Math.max(-m, Math.min(m, v));
const suave = (t: number) => t * t * (3 - 2 * t);

type Pino = {el: HTMLElement; pos: THREE.Vector3};
type Item = {
  el: HTMLElement;
  id: IdAparelho;
  m: Modelo;
  grupo: THREE.Group;
  destino?: Item;
  lado: number;
  camada: HTMLElement | null;
  pinos: Pino[];
  giro: number;
  tombo: number;
  incl: number;
  zoom: number;
  dx: number;
  dy: number;
  /** Quanto a pessoa girou, e com que velocidade soltou. */
  ay: number;
  ax: number;
  vy: number;
  preso: boolean;
  chegou: number;
};

const foco: Partial<Record<IdAparelho, number>> = {};
let corAlvo = new THREE.Color('#d6d6d4');
let sujo = true;

/** Vira o aparelho para um dos seus pontos (ou de volta ao descanso, com -1). */
export function focar(id: IdAparelho, i: number) {
  if (i < 0) delete foco[id];
  else foco[id] = i;
  sujo = true;
}

export function pintarUltra(hex: string) {
  corAlvo = new THREE.Color(hex === '#c6c7c7' ? '#d6d6d4' : hex);
  sujo = true;
}

export async function montarPalco(canvas: HTMLCanvasElement, parado: boolean) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
  renderer.toneMapping = THREE.NeutralToneMapping;
  const cena = new THREE.Scene();
  const ambiente = estudio(renderer);
  cena.environment = ambiente.texture;
  const luz = new THREE.DirectionalLight('#ffffff', 0.8);
  cena.add(luz);
  const camera = new THREE.PerspectiveCamera(30, 1, 100, 5000);
  camera.position.z = DIST;

  const lista = await Promise.all(aparelhos.map((a) => carregar(a.id)));
  const modelos = Object.fromEntries(lista.map((m) => [m.id, m])) as Record<IdAparelho, Modelo>;
  vivos.corUltra.copy(corAlvo);

  const itens: Item[] = [...document.querySelectorAll<HTMLElement>('[data-vaga]')].map((el) => {
    const id = el.dataset.vaga as IdAparelho;
    const m = modelos[id];
    const grupo = new THREE.Group();
    const dentro = new THREE.Group();
    dentro.position.set(-m.centro[0], -m.centro[1], -m.centro[2]);
    for (const p of m.partes) dentro.add(new THREE.Mesh(p.geo, p.mat));
    grupo.add(dentro);
    grupo.rotation.order = 'XYZ';
    cena.add(grupo);
    const pontos = aparelhos.find((a) => a.id === id)!.pontos;
    const camada = el.classList.contains('vaga-capitulo') ? document.querySelector<HTMLElement>(`[data-camada="${id}"]`) : null;
    const pinos = [...(camada?.querySelectorAll<HTMLElement>('[data-pino]') ?? [])].map((p, i) => ({
      el: p,
      pos: new THREE.Vector3(...pontos[i].pos).sub(new THREE.Vector3(...m.centro)),
    }));
    return {
      el, id, m, grupo, camada, pinos, lado: Number(el.dataset.lado ?? 0),
      giro: m.pose[1] + (parado ? 0 : 1.4), tombo: m.pose[0], incl: m.pose[2], zoom: 1, dx: 0, dy: 0, ay: 0, ax: 0, vy: 0, preso: false, chegou: 0,
    };
  });
  for (const i of itens) if (i.el.dataset.viaja !== undefined) i.destino = itens.find((o) => o !== i && o.id === i.id);
  const fazPar = (i: Item) => itens.find((o) => o.destino === i);

  await renderer.compileAsync(cena, camera);

  const solta: (() => void)[] = [];
  const ouve = (alvo: EventTarget, k: string, f: (e: never) => void) => {
    alvo.addEventListener(k, f as EventListener, {passive: true});
    solta.push(() => alvo.removeEventListener(k, f as EventListener));
  };

  let larg = 0;
  let alt = 0;
  const medir = () => {
    larg = canvas.clientWidth;
    alt = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(larg, alt, false);
    camera.aspect = larg / alt;
    camera.fov = (2 * Math.atan(alt / 2 / DIST) * 180) / Math.PI;
    camera.updateProjectionMatrix();
    sujo = true;
  };
  medir();
  ouve(window, 'resize', medir);

  let mx = 0;
  let my = 0;
  if (!parado)
    ouve(window, 'pointermove', (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mx = (e.clientX / larg) * 2 - 1;
      my = (e.clientY / alt) * 2 - 1;
    });

  for (const i of itens) {
    let x = 0;
    let y = 0;
    let quem = i;
    ouve(i.el, 'pointerdown', (e: PointerEvent) => {
      if ((e.target as Element).closest('button')) return;
      const par = fazPar(i);
      quem = par && !i.grupo.visible ? par : i;
      quem.preso = true;
      quem.vy = 0;
      x = e.clientX;
      y = e.clientY;
      i.el.setPointerCapture(e.pointerId);
      i.el.dataset.girou = '';
    });
    ouve(i.el, 'pointermove', (e: PointerEvent) => {
      if (!quem.preso) return;
      const d = (e.clientX - x) * 0.0085;
      quem.ay += d;
      quem.vy = d * 60;
      quem.ax = lim(quem.ax + (e.clientY - y) * 0.005, 0.7);
      x = e.clientX;
      y = e.clientY;
    });
    const larga = () => (quem.preso = false);
    ouve(i.el, 'pointerup', larga);
    ouve(i.el, 'pointercancel', larga);
  }

  const v = new THREE.Vector3();
  const eu = new THREE.Euler();
  let raf = 0;
  let antes = '';
  let t0 = performance.now();
  const quadro = (agora: number) => {
    raf = requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (agora - t0) / 1000);
    t0 = agora;
    const k = parado ? 1 : 1 - Math.exp(-dt * 5.5);
    const viagem = larg >= 1000 && !parado;
    const rolagem = window.scrollY;
    let chave = '';
    for (const i of itens) i.grupo.visible = true;

    for (const i of itens) {
      if (!i.grupo.visible) continue;
      const r = i.el.getBoundingClientRect();
      let cx = r.left + r.width / 2;
      let cy = r.top + r.height / 2;
      let w = r.width;
      let h = r.height;
      let giro = 0;
      let noCapitulo = i;
      if (i.destino && viagem) {
        const d = i.destino.el.getBoundingClientRect();
        const dy = d.top + d.height / 2;
        const t = Math.max(0, Math.min(1, rolagem / (dy + rolagem - alt / 2)));
        const s = suave(t);
        i.destino.grupo.visible = false;
        cx += (d.left + d.width / 2 - cx) * s;
        cy = t < 1 ? cy + rolagem + (alt / 2 - cy - rolagem) * s : dy;
        w += (d.width - w) * s;
        h += (d.height - h) * s;
        // Vira de costas no caminho e volta: a pessoa vê o aparelho por todos os lados.
        giro = -Math.sin(t * Math.PI) * 2.7;
        noCapitulo = t > 0.6 ? i.destino : i;
      } else if (!parado) {
        const p = lim((cy - alt / 2) / alt, 1);
        giro = p * 1.5 * (i.lado || 1);
        cx += i.lado * Math.max(0, p - 0.3) * Math.min(larg * 0.3, 260);
      }
      if (cy + h < 0 || cy - h > alt) {
        i.grupo.visible = false;
        i.ay = i.ax = i.vy = 0;
        continue;
      }

      const temPinos = noCapitulo.pinos.length > 0;
      const f = temPinos ? foco[i.id] : undefined;
      const ponto = f === undefined ? undefined : aparelhos.find((a) => a.id === i.id)!.pontos[f];
      if (!i.preso) {
        i.ay += i.vy * dt;
        i.vy *= Math.exp(-dt * 2.6);
        if (ponto) {
          // Focou um ponto: desfaz o giro da mão pelo caminho mais curto.
          i.ay -= Math.round(i.ay / (2 * Math.PI)) * 2 * Math.PI;
          i.giro = i.giro - Math.round((i.giro - (ponto.vira[1] + (viagem && i.destino ? giro : 0))) / (2 * Math.PI)) * 2 * Math.PI;
          i.ay *= Math.exp(-dt * 6);
          i.vy = 0;
        }
        i.ax *= Math.exp(-dt * (ponto ? 6 : 0.9));
      }
      const volta = viagem && i.destino ? giro : 0;
      const ty = ponto ? ponto.vira[1] + volta : i.m.pose[1] + giro + mx * 0.22;
      const tx = ponto ? ponto.vira[0] : i.m.pose[0] + my * 0.12;
      const solto = i.preso ? 1 : k;
      i.giro += (ty + i.ay - i.giro) * solto;
      i.tombo += (tx + i.ax - i.tombo) * solto;
      i.incl += ((ponto ? 0 : i.m.pose[2]) - i.incl) * k;
      const escalaVaga = Number(noCapitulo.el.dataset.escala ?? 1);
      i.zoom += ((ponto ? ponto.zoom : escalaVaga) - i.zoom) * k;

      const e = Math.min(h / i.m.altura, w / i.m.largura) * 0.96 * i.zoom;
      eu.set(i.tombo, i.giro, i.incl);
      let alvoX = 0;
      let alvoY = 0;
      if (ponto) {
        v.set(...ponto.pos).sub(new THREE.Vector3(...i.m.centro)).applyEuler(eu);
        alvoX = -v.x * e * 0.55;
        alvoY = -v.y * e * 0.55;
      }
      i.dx += (alvoX - i.dx) * k;
      i.dy += (alvoY - i.dy) * k;
      i.grupo.scale.setScalar(e);
      i.grupo.position.set(cx - larg / 2 + i.dx, alt / 2 - cy + i.dy, 0);
      i.grupo.rotation.copy(eu);

      if (temPinos) {
        const b = noCapitulo === i ? r : noCapitulo.el.getBoundingClientRect();
        noCapitulo.camada!.classList.toggle('longe', b.bottom < 150);
        for (const [n, p] of noCapitulo.pinos.entries()) {
          v.copy(p.pos).multiplyScalar(e).applyEuler(eu);
          const z = v.z;
          v.add(i.grupo.position);
          const q = DIST / (DIST - v.z);
          p.el.style.transform = `translate(${(v.x * q + larg / 2 - b.left).toFixed(1)}px, ${(alt / 2 - v.y * q - b.top).toFixed(1)}px)`;
          const py = alt / 2 - v.y * q;
          const visto = py > 95 && z > e * -0.12 && (f === undefined || f === n) && Math.abs(cy - alt / 2) < alt * 0.55;
          p.el.classList.toggle('visto', visto);
        }
      }
      chave += `${cx.toFixed(1)},${cy.toFixed(1)},${e.toFixed(2)},${i.giro.toFixed(3)},${i.tombo.toFixed(3)},${i.dx.toFixed(1)},${i.dy.toFixed(1)};`;
    }

    // A luz do botão acende quando alguém pergunta por ela.
    for (const id of ['sphere', 'ultra'] as const) {
      const m = vivos.luzes[id]!;
      const n = foco[id];
      const alvo = n !== undefined && aparelhos.find((a) => a.id === id)!.pontos[n].luz ? 1.6 : 0;
      m.emissiveIntensity += (alvo - m.emissiveIntensity) * k;
      chave += m.emissiveIntensity.toFixed(2);
    }
    vivos.corUltra.lerp(corAlvo, k);
    chave += vivos.corUltra.getHexString();

    if (chave === antes && !sujo) return;
    antes = chave;
    sujo = false;
    luz.position.set(-0.6 + mx, 0.9 - my * 0.6, 1.1);
    if (larg >= 1000) {
      renderer.render(cena, camera);
      return;
    }
    // Tela pequena: cada aparelho é desenhado só dentro da sua faixa, sem cobrir o texto.
    renderer.setScissorTest(false);
    renderer.clear();
    renderer.setScissorTest(true);
    renderer.autoClear = false;
    const vistos = itens.filter((i) => i.grupo.visible);
    for (const i of vistos) i.grupo.visible = false;
    for (const i of vistos) {
      if (i.camada) {
        const r = i.el.getBoundingClientRect();
        renderer.setScissor(0, alt - r.bottom, larg, r.height);
      } else renderer.setScissor(0, 0, larg, alt);
      i.grupo.visible = true;
      renderer.render(cena, camera);
      i.grupo.visible = false;
    }
    renderer.autoClear = true;
    renderer.setScissorTest(false);
  };
  raf = requestAnimationFrame(quadro);
  document.documentElement.classList.add('tem-3d');

  return () => {
    cancelAnimationFrame(raf);
    solta.forEach((f) => f());
    ambiente.dispose();
    renderer.dispose();
    document.documentElement.classList.remove('tem-3d');
  };
}
