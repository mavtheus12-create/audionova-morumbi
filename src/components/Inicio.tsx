import {aparelhos, inicio, loja, zap} from '../lib/content';
import {IconeGirar, IconeMensagem} from './Icones';
import {Onda} from './Onda';
import {Vaga} from './Vaga';

export function Inicio() {
  return (
    <section className="inicio">
      <Onda />
      <div className="inicio-texto">
        <h1>{inicio.titulo}</h1>
        <p className="lead">{inicio.texto}</p>
        <div className="acoes">
          <a className="botao" href={zap(`Olá, ${loja.nome}! Quero agendar uma avaliação auditiva.`)} target="_blank" rel="noreferrer">
            <IconeMensagem /> {inicio.botao}
          </a>
          <a className="botao vazado" href="#escolher">Descobrir qual combina comigo</a>
        </div>
      </div>
      <Vaga a={aparelhos[0]} viaja lado={1} className="vaga-inicio">
        <span className="dica"><IconeGirar /> Arraste para girar</span>
      </Vaga>
    </section>
  );
}
