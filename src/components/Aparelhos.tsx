import {useState} from 'react';
import {aparelhos, cores, type Aparelho} from '../lib/content';
import {Vaga} from './Vaga';

const palco = () => import('../lib/palco');

function Cores() {
  const [cor, setCor] = useState(cores[0]);
  return (
    <fieldset className="cores">
      <legend>Cor: <strong>{cor.nome}</strong></legend>
      <div>
        {cores.map((c) => (
          <label key={c.nome} title={c.nome}>
            <input
              type="radio"
              name="cor"
              checked={c === cor}
              aria-label={c.nome}
              onChange={() => {
                setCor(c);
                void palco().then((m) => m.pintarUltra(c.hex));
              }}
            />
            <span style={{background: c.hex}} />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Capitulo({a, i, perguntar}: {a: Aparelho; i: number; perguntar: (n: string) => void}) {
  const lado = i % 2 ? -1 : 1;
  const [ponto, setPonto] = useState(-1);
  const tocar = (n: number) => {
    const novo = n === ponto ? -1 : n;
    setPonto(novo);
    void palco().then((m) => m.focar(a.id, novo));
  };
  return (
    <article className={`capitulo ${lado < 0 ? 'invertido' : ''}`} id={a.id}>
      <div className="capitulo-texto">
        <h3>{a.nome}</h3>
        <p className="titulo">{a.titulo}</p>
        <p>{a.resumo}</p>
        <dl className="dados">
          {a.dados.map(([v, d]) => (
            <div key={v}><dt>{v}</dt><dd>{d}</dd></div>
          ))}
        </dl>
        {a.id === 'ultra' && <Cores />}
        <div className="partes">
          <p>Toque numa parte para ver no aparelho:</p>
          <ul>
            {a.pontos.map((p, n) => (
              <li key={p.nome}><button type="button" aria-pressed={n === ponto} onClick={() => tocar(n)}>{p.nome}</button></li>
            ))}
          </ul>
          <p className="parte-texto" aria-live="polite">{ponto < 0 ? '' : a.pontos[ponto].texto}</p>
        </div>
        <button type="button" className="botao" onClick={() => perguntar(a.nome)}>Perguntar sobre este aparelho</button>
      </div>
      <Vaga a={a} lado={lado} className="vaga-capitulo" />
      {/* Camada à parte: no celular a vaga fica presa no alto e os pinos precisam ficar na frente do 3D. */}
      <div className="camada" data-camada={a.id}>
        {a.pontos.map((p, n) => (
          <button key={p.nome} type="button" className="pino" data-pino tabIndex={-1} aria-hidden="true" onClick={() => tocar(n)}>
            <i /><span>{p.nome}</span>
          </button>
        ))}
        {ponto >= 0 && <button type="button" className="botao vazado inteiro" onClick={() => tocar(ponto)}>Ver inteiro</button>}
      </div>
    </article>
  );
}

export function Aparelhos({perguntar}: {perguntar: (n: string) => void}) {
  return (
    <section id="aparelhos" className="aparelhos">
      <div className="abre">
        <h2>Conheça os aparelhos Phonak</h2>
        <p className="lead">Gire, aproxime e toque em cada parte.</p>
      </div>
      {aparelhos.map((a, i) => <Capitulo key={a.id} a={a} i={i} perguntar={perguntar} />)}
    </section>
  );
}
