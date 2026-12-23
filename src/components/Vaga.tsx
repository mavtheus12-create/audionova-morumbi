import type {ReactNode} from 'react';
import type {Aparelho} from '../lib/content';

/** Lugar de um aparelho na página. A imagem só fica se o 3D não puder abrir. */
export function Vaga({a, lado = 0, viaja, escala = 1, className = '', children}: {
  a: Aparelho; lado?: number; viaja?: boolean; escala?: number; className?: string; children?: ReactNode;
}) {
  return (
    <div className={`vaga ${className}`} data-vaga={a.id} data-lado={lado} data-escala={escala} {...(viaja ? {'data-viaja': ''} : {})}>
      <img src={a.foto} alt={`Aparelho auditivo ${a.nome}`} draggable={false} />
      {children}
    </div>
  );
}
