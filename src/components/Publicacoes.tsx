import {loja, publicacoes} from '../lib/content';
import {IconeInstagram} from './Icones';

export function Publicacoes() {
  return (
    <section id="instagram" className="publicacoes">
      <div className="abre">
        <div>
          <h2>{publicacoes.titulo}</h2>
          <p className="lead">{publicacoes.texto}</p>
        </div>
        <a className="botao vazado" href={loja.instagram.url} target="_blank" rel="noreferrer"><IconeInstagram /> {publicacoes.botao}</a>
      </div>
      <ul>
        {publicacoes.lista.map((p) => (
          <li key={p.url}>
            <a href={p.url} target="_blank" rel="noreferrer">
              <img src={p.foto} alt="" loading="lazy" />
              <span>{p.titulo}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
