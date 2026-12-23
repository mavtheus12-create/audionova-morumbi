import {useEffect, useState} from 'react';
import {loja, menu, zap} from '../lib/content';
import {IconeAparelho, IconeEscolher, IconeMensagem, IconeOuvido} from './Icones';

/** Qual seção está no meio da tela. */
function useSecao() {
  const [atual, setAtual] = useState('');
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setAtual(`#${e.target.id}`)),
      {rootMargin: '-50% 0px -49% 0px'},
    );
    document.querySelectorAll('main > section, footer').forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);
  return atual;
}

const BARRA = [
  ['#aparelhos', 'Aparelhos', IconeAparelho],
  ['#escolher', 'Escolher', IconeEscolher],
  ['#avaliacao', 'Avaliação', IconeOuvido],
  ['#contato', 'Contato', IconeMensagem],
] as const;

export function Header() {
  const [grande, setGrande] = useState(false);
  const atual = useSecao();
  useEffect(() => {
    document.documentElement.classList.toggle('letra-grande', grande);
  }, [grande]);
  const marca = (href: string) => (atual === href ? ({'aria-current': 'true'} as const) : {});
  return (
    <>
      <header className="topo">
        <a href="#" className="marca">AudioNova <span>Morumbi</span></a>
        <nav aria-label="Seções">
          {menu.map(([href, nome]) => <a key={href} href={href} {...marca(href)}>{nome}</a>)}
        </nav>
        <button type="button" className="letra" aria-pressed={grande} onClick={() => setGrande(!grande)}>
          {grande ? 'Letra normal' : 'Aumentar letra'}
        </button>
        <a className="botao" href={zap(`Olá, ${loja.nome}!`)} target="_blank" rel="noreferrer">
          <IconeMensagem /> WhatsApp
        </a>
      </header>
      <nav className="barra" aria-label="Atalhos">
        {BARRA.map(([href, nome, Icone]) => (
          <a key={href} href={href} {...marca(href)}><Icone />{nome}</a>
        ))}
      </nav>
    </>
  );
}
