import {useEffect, useRef, useState} from 'react';
import {ouvir} from '../lib/content';
import {analisador, definirPerda, parar, tocar} from '../lib/som';

const BARRAS = 28;

/** Separa os sons agudos da frase (s, z, f, x, ç e o c antes de e/i). */
const pedacos = ouvir.frase.split(/([szfxç]|c(?=[eéií]))/i);

/** Uma cena sonora que a pessoa liga, com um controle que tira os agudos. */
export function Ouvir() {
  const [tocando, setTocando] = useState(false);
  const [nivel, setNivel] = useState(0);
  const caixa = useRef<HTMLDivElement>(null);
  const barras = useRef<HTMLDivElement>(null);

  // O som para sozinho quando a seção sai da tela ou a aba é trocada.
  useEffect(() => {
    if (!tocando || !caixa.current) return;
    const para = () => {
      parar();
      setTocando(false);
    };
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && para());
    io.observe(caixa.current);
    const aba = () => document.hidden && para();
    document.addEventListener('visibilitychange', aba);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', aba);
    };
  }, [tocando]);

  useEffect(() => () => parar(), []);

  // As barras mostram o espectro de verdade: graves à esquerda, agudos à direita.
  useEffect(() => {
    const els = [...(barras.current?.children ?? [])] as HTMLElement[];
    if (!tocando) {
      els.forEach((el) => (el.style.transform = 'scaleY(0.05)'));
      return;
    }
    let raf = 0;
    const dados = new Uint8Array(256);
    const laco = () => {
      analisador?.getByteFrequencyData(dados);
      els.forEach((el, i) => {
        const a = Math.floor(1 + 90 * (i / BARRAS) ** 2);
        const b = Math.max(a + 1, Math.floor(1 + 90 * ((i + 1) / BARRAS) ** 2));
        let m = 0;
        for (let j = a; j < b; j++) m = Math.max(m, dados[j]);
        el.style.transform = `scaleY(${Math.max(0.05, m / 255).toFixed(3)})`;
      });
      raf = requestAnimationFrame(laco);
    };
    raf = requestAnimationFrame(laco);
    return () => cancelAnimationFrame(raf);
  }, [tocando]);

  return (
    <section id="ouvir" className="ouvir">
      <div>
        <h2>{ouvir.titulo}</h2>
        <p className="lead">{ouvir.texto}</p>
      </div>
      <div ref={caixa} className="som">
        <p className="frase" data-nivel={nivel} aria-label={ouvir.frase}>
          {pedacos.map((t, i) => (i % 2 ? <b key={i} aria-hidden="true">{t}</b> : <span key={i} aria-hidden="true">{t}</span>))}
        </p>
        <div ref={barras} className="barras" aria-hidden="true">
          {Array.from({length: BARRAS}, (_, i) => <span key={i} style={{transform: 'scaleY(0.05)'}} />)}
        </div>
        <div className="eixo" aria-hidden="true"><span>graves</span><span>agudos</span></div>
        <label className="controle">
          <span>{ouvir.controle}: <strong>{ouvir.niveis[nivel]}</strong></span>
          <input
            type="range"
            min={0}
            max={3}
            step={1}
            value={nivel}
            aria-valuetext={ouvir.niveis[nivel]}
            onChange={(e) => {
              const n = Number(e.target.value);
              setNivel(n);
              definirPerda(n);
            }}
          />
        </label>
        <button
          type="button"
          className="botao"
          onClick={() => {
            if (tocando) parar();
            else void tocar();
            setTocando(!tocando);
          }}
        >
          {tocando ? ouvir.parar : ouvir.tocar}
        </button>
        <p className="nota">{ouvir.nota}</p>
      </div>
    </section>
  );
}
