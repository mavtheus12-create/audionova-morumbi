import foto from '../assets/atendimento.webp';
import {avaliacao} from '../lib/content';

export function Avaliacao({sinais, setSinais}: {sinais: string[]; setSinais: (s: string[]) => void}) {
  return (
    <section id="avaliacao" className="avaliacao">
      <div className="avaliacao-topo">
        <div>
          <h2>{avaliacao.titulo}</h2>
          <p className="lead">{avaliacao.texto}</p>
        </div>
        <div className="oval">
          <img src={foto} alt="Profissional da AudioNova mostra um aparelho auditivo a uma paciente" loading="lazy" />
        </div>
      </div>
      <div className="avaliacao-base">
        <fieldset className="sinais">
          <legend>{avaliacao.pergunta}</legend>
          <p>{avaliacao.ajuda}</p>
          {avaliacao.sinais.map((s) => (
            <label key={s}>
              <input
                type="checkbox"
                checked={sinais.includes(s)}
                onChange={(e) => setSinais(e.target.checked ? [...sinais, s] : sinais.filter((x) => x !== s))}
              />
              <span>{s}</span>
            </label>
          ))}
        </fieldset>
        <ol className="etapas">
          {avaliacao.etapas.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
      </div>
    </section>
  );
}
