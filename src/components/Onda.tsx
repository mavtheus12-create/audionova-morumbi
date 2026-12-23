import {useEffect, useRef} from 'react';

/**
 * A linha da abertura: chega embaralhada, passa pelo aparelho e sai limpa.
 * Mexer o cursor por perto agita o som.
 */
export function Onda() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext('2d')!;
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let visivel = true;
    let mx = -999;
    let forca = 0;
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mx = e.clientX - r.left;
      if (e.clientY > r.top - 80 && e.clientY < r.bottom + 80) forca = Math.min(1, forca + 0.08);
    };
    const desenha = (ms: number) => {
      if (!parado) raf = requestAnimationFrame(desenha);
      if (!visivel) return;
      const w = c.clientWidth;
      const h = c.clientHeight;
      const d = Math.min(devicePixelRatio, 2);
      if (c.width !== Math.round(w * d)) {
        c.width = Math.round(w * d);
        c.height = Math.round(h * d);
      }
      g.setTransform(d, 0, 0, d, 0, 0);
      g.clearRect(0, 0, w, h);
      const t = ms / 1000;
      const v = document.querySelector('.vaga-inicio')?.getBoundingClientRect();
      const meio = v ? v.left + v.width / 2 - c.getBoundingClientRect().left : w / 2;
      forca *= 0.985;
      for (const [n, cor, lw] of [[2, 'rgba(43,212,85,.22)', 1.5], [1, 'rgba(43,212,85,.42)', 1.5], [0, '#2bd455', 2.5]] as const) {
        g.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const p = 1 / (1 + Math.exp((x - meio) / 26));
          const perto = 1 + forca * 0.9 * Math.exp(-(((x - mx) / 170) ** 2));
          const ruido =
            Math.sin(x * 0.061 + t * 3.1 + n) * 0.34 + Math.sin(x * 0.137 - t * 4.7 + n * 2) * 0.3 +
            Math.sin(x * 0.293 + t * 6.3 - n) * 0.2 + Math.sin(x * 0.023 - t * 1.3) * 0.3;
          const limpo = Math.sin(x * 0.026 - t * 2.1 - n * 0.35) * 0.62;
          const y = h / 2 + (ruido * p + limpo * (1 - p)) * perto * h * (0.34 - n * 0.05);
          if (x) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.strokeStyle = cor;
        g.lineWidth = lw;
        g.lineJoin = 'round';
        g.stroke();
      }
    };
    const io = new IntersectionObserver(([e]) => (visivel = e.isIntersecting));
    io.observe(c);
    addEventListener('pointermove', move, {passive: true});
    raf = requestAnimationFrame(desenha);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('pointermove', move);
    };
  }, []);
  return <canvas ref={ref} className="onda" aria-hidden="true" />;
}
