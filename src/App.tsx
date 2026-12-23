import {useEffect, useRef, useState} from 'react';
import {Aparelhos} from './components/Aparelhos';
import {Avaliacao} from './components/Avaliacao';
import {Contato} from './components/Contato';
import {Escolha} from './components/Escolha';
import {Header} from './components/Header';
import {Inicio} from './components/Inicio';
import {Ouvir} from './components/Ouvir';
import {Publicacoes} from './components/Publicacoes';

export default function App() {
  const tela = useRef<HTMLCanvasElement>(null);
  // O que a pessoa escolhe ao longo da página vai para a mensagem do contato.
  const [aparelho, setAparelho] = useState('');
  const [sinais, setSinais] = useState<string[]>([]);

  // O 3D é baixado à parte. Até lá (ou sem WebGL) aparecem as imagens.
  useEffect(() => {
    let vivo = true;
    let desmontar: (() => void) | undefined;
    const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
    import('./lib/palco')
      .then(({montarPalco}) => montarPalco(tela.current!, parado))
      .then((f) => (vivo ? (desmontar = f) : f()))
      .catch((e) => console.warn('Sem 3D, usando as imagens.', e));
    return () => {
      vivo = false;
      desmontar?.();
    };
  }, []);

  const perguntar = (nome: string) => {
    setAparelho(nome);
    document.getElementById('contato')?.scrollIntoView();
  };

  return (
    <>
      <a className="pular" href="#conteudo">Ir para o conteúdo</a>
      <Header />
      <main id="conteudo">
        <Inicio />
        <Aparelhos perguntar={perguntar} />
        <Escolha perguntar={perguntar} />
        <Ouvir />
        <Avaliacao sinais={sinais} setSinais={setSinais} />
        <Publicacoes />
      </main>
      <Contato aparelho={aparelho} limpar={() => setAparelho('')} sinais={sinais} />
      <canvas ref={tela} className="palco" aria-hidden="true" />
    </>
  );
}
