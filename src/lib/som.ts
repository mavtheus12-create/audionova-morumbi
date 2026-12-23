/**
 * A cena sonora da seção "Ouvir", toda sintetizada no navegador (nenhum
 * arquivo de áudio): zumbido de rua, uma melodia de sininhos e passarinhos.
 * Um filtro passa-baixa corta os agudos conforme o controle.
 */

const CORTES = [18000, 3200, 1500, 700];

let ctx: AudioContext | null = null;
let filtro: BiquadFilterNode;
let mestre: GainNode;
let relogio = 0;
let passo = 0;
let proximo = 0;
let nivelAtual = 0;
export let analisador: AnalyserNode | null = null;

function montar() {
  ctx = new AudioContext();
  filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.Q.value = 0.4;
  // Dois filtros em série dão uma queda mais parecida com a de uma perda real.
  const filtro2 = ctx.createBiquadFilter();
  filtro2.type = 'lowpass';
  filtro2.Q.value = 0.4;
  mestre = ctx.createGain();
  mestre.gain.value = 0;
  analisador = ctx.createAnalyser();
  analisador.fftSize = 512;
  analisador.smoothingTimeConstant = 0.82;
  filtro.connect(filtro2).connect(analisador).connect(mestre).connect(ctx.destination);
  filtros = [filtro, filtro2];

  // Rua ao fundo: ruído grave e baixinho, em laço.
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) {
    b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    d[i] = b * 2.6;
  }
  const rua = ctx.createBufferSource();
  rua.buffer = buf;
  rua.loop = true;
  const g = ctx.createGain();
  g.gain.value = 0.22;
  rua.connect(g).connect(filtro);
  rua.start();
}
let filtros: BiquadFilterNode[] = [];

function nota(f: number, t: number) {
  if (!ctx) return;
  for (const [mult, vol, dur] of [[1, 0.16, 1.3], [2.76, 0.07, 0.7], [5.4, 0.05, 0.35]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f * mult;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(filtro);
    o.start(t);
    o.stop(t + dur);
  }
}

function pio(t: number) {
  if (!ctx) return;
  const base = 3300 + Math.random() * 1600;
  const n = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) {
    const s = t + i * 0.11;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(base, s);
    o.frequency.exponentialRampToValueAtTime(base * 1.35, s + 0.03);
    o.frequency.exponentialRampToValueAtTime(base * 0.82, s + 0.08);
    g.gain.setValueAtTime(0, s);
    g.gain.linearRampToValueAtTime(0.13, s + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, s + 0.09);
    o.connect(g).connect(filtro);
    o.start(s);
    o.stop(s + 0.1);
  }
}

const MELODIA = [392, 0, 494, 587, 0, 494, 659, 0, 587, 0, 494, 440, 0, 392, 0, 0];

function agenda() {
  if (!ctx) return;
  while (proximo < ctx.currentTime + 0.4) {
    const f = MELODIA[passo % MELODIA.length];
    if (f) nota(f, proximo);
    if (passo % 3 === 1) pio(proximo + Math.random() * 0.15);
    passo++;
    proximo += 0.33;
  }
}

export function definirPerda(nivel: number) {
  nivelAtual = nivel;
  if (!ctx) return;
  for (const f of filtros) f.frequency.setTargetAtTime(CORTES[nivel], ctx.currentTime, 0.08);
}

export async function tocar() {
  if (!ctx) montar();
  await ctx!.resume();
  definirPerda(nivelAtual);
  proximo = ctx!.currentTime + 0.08;
  mestre.gain.setTargetAtTime(0.7, ctx!.currentTime, 0.12);
  clearInterval(relogio);
  relogio = window.setInterval(agenda, 120);
  agenda();
}

export function parar() {
  if (!ctx) return;
  clearInterval(relogio);
  mestre.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
  const c = ctx;
  window.setTimeout(() => {
    if (mestre.gain.value < 0.02) void c.suspend();
  }, 500);
}
