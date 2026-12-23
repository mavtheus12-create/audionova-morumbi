import {useEffect, useRef, useState} from 'react';
import {aparelhos, escolha, type IdAparelho} from '../lib/content';
import {Vaga} from './Vaga';

/** Três perguntas; os aparelhos crescem ou recuam conforme as respostas. */
export function Escolha({perguntar}: {perguntar: (n: string) => void}) {
  const [resp, setResp] = useState<number[]>([-1, -1, -1]);
  const soma: Record<IdAparelho, number> = {sphere: 0, ultra: 0, virto: 0, lyric: 0};
  resp.forEach((r, p) => r >= 0 && escolha.perguntas[p].opcoes[r].vale.forEach((id) => soma[id]++));
  const maior = Math.max(...Object.values(soma));
  const completo = resp.every((r) => r >= 0);
  const vencedor = maior > 0 ? aparelhos.filter((a) => soma[a.id] === maior) : [];

  // Na tela pequena os aparelhos ficam abaixo das perguntas: leva a pessoa até eles.
  const fila = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = fila.current;
    if (completo && el && el.getBoundingClientRect().top > innerHeight * 0.6) el.scrollIntoView({block: 'start'});
  }, [completo]);

  return (
    <section id="escolher" className="escolher">
      <div className="escolher-topo">
        <div>
          <h2>{escolha.titulo}</h2>
          <p className="lead">{escolha.texto}</p>
        </div>
        <div className="perguntas">
          {escolha.perguntas.map((p, i) => (
            <fieldset key={p.nome} className="opcoes">
              <legend>{p.nome}</legend>
              <div>
                {p.opcoes.map((o, n) => (
                  <label key={o.texto}>
                    <input type="radio" name={`p${i}`} checked={resp[i] === n} onChange={() => setResp(resp.map((r, j) => (j === i ? n : r)))} />
                    <span>{o.texto}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      </div>

      <ul className="fila" ref={fila}>
        {aparelhos.map((a) => {
          const estado = maior === 0 ? '' : soma[a.id] === maior ? 'combina' : 'recua';
          return (
            <li key={a.id} className={estado}>
              <Vaga a={a} className="vaga-fila" lado={1} escala={estado === 'combina' ? 1.08 : estado === 'recua' ? 0.68 : 0.92} />
              <h3>{a.nome}</h3>
              <dl>
                <div><dt>Onde fica</dt><dd>{a.onde}</dd></div>
                <div><dt>Energia</dt><dd>{a.bateria}</dd></div>
                <div><dt>Bom para</dt><dd>{a.destaque}</dd></div>
              </dl>
            </li>
          );
        })}
      </ul>

      <div className="resultado" aria-live="polite">
        {completo && vencedor.length > 0 && (
          <>
            <p>Pelas suas respostas, comece por <strong>{vencedor.map((a) => a.nome).join(' ou ')}</strong>.</p>
            <button type="button" className="botao" onClick={() => perguntar(vencedor.map((a) => a.nome).join(' ou '))}>Levar para a conversa</button>
          </>
        )}
        <p className="nota">{escolha.nota}</p>
      </div>
    </section>
  );
}
