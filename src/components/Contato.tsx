import {useRef, useState, type FormEvent} from 'react';
import {contato, loja, zap} from '../lib/content';
import {IconeInstagram, IconeMensagem} from './Icones';

function Opcoes({titulo, nome, itens, valor, muda}: {
  titulo: string; nome: string; itens: readonly string[]; valor: string; muda: (v: string) => void;
}) {
  return (
    <fieldset className="opcoes">
      <legend>{titulo}</legend>
      <div>
        {itens.map((i) => (
          <label key={i}>
            <input type="radio" name={nome} value={i} checked={valor === i} onChange={() => muda(i)} onClick={() => valor === i && muda(i)} />
            <span>{i}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

const minusc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * O formulário não envia nada para servidor nenhum. O WhatsApp já abre com a
 * mensagem escrita; o Instagram não aceita texto no link, então ela é copiada.
 */
export function Contato({aparelho, limpar, sinais}: {aparelho: string; limpar: () => void; sinais: string[]}) {
  const [nome, setNome] = useState('');
  const [assunto, setAssunto] = useState('');
  const [periodo, setPeriodo] = useState('');
  const [aviso, setAviso] = useState('');
  const [passo, setPasso] = useState(0);
  const [feito, setFeito] = useState(0);
  // Dá tempo de ver a opção marcada antes de passar à próxima pergunta.
  const ir = (n: number) => {
    setFeito((f) => Math.max(f, n));
    window.setTimeout(() => setPasso(n), 260);
  };
  const previa = useRef<HTMLParagraphElement>(null);

  const mensagem = [
    `Olá, ${loja.nome}!`,
    nome.trim() && `Meu nome é ${nome.trim()}.`,
    assunto && `Quero ${minusc(assunto)}.`,
    aparelho && `Tenho interesse no ${aparelho}.`,
    sinais.length > 0 && `O que eu percebo: ${sinais.map(minusc).join('; ')}.`,
    periodo && periodo !== 'Tanto faz' && `Melhor horário: ${periodo.toLowerCase()}.`,
  ].filter(Boolean).join(' ');

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    window.open(zap(mensagem), '_blank', 'noopener');
  };

  const peloInstagram = () => {
    // Copia e abre no mesmo clique; esperar a cópia faria o navegador barrar a aba.
    const copia = navigator.clipboard?.writeText(mensagem) ?? Promise.reject();
    copia.then(
      () => setAviso(contato.copiado),
      () => {
        setAviso(contato.falhou);
        if (previa.current) window.getSelection()?.selectAllChildren(previa.current);
      },
    );
    window.open(loja.instagram.direct, '_blank', 'noopener');
  };

  return (
    <footer id="contato" className="contato">
      <div className="contato-grade">
        <div>
          <h2>{contato.titulo}</h2>
          <p className="lead">{contato.texto}</p>
          <dl className="canais">
            <div><dt>WhatsApp</dt><dd><a href={zap(`Olá, ${loja.nome}!`)} target="_blank" rel="noreferrer">{loja.whatsappVisivel}</a></dd></div>
            <div><dt>Instagram</dt><dd><a href={loja.instagram.url} target="_blank" rel="noreferrer">{loja.instagram.usuario}</a></dd></div>
            <div>
              <dt>Endereço</dt>
              <dd>{loja.endereco[0]}<br />{loja.endereco[1]}<br /><a href={loja.mapa} target="_blank" rel="noreferrer">Abrir no mapa</a></dd>
            </div>
            <div><dt>Central AudioNova, ligação grátis</dt><dd><a href={loja.central.telefone}>{loja.central.telefoneVisivel}</a></dd></div>
          </dl>
        </div>

        <form onSubmit={enviar}>
          <ol className="passos" aria-label="Andamento">
            {['O que precisa', 'Horário', 'Seu nome'].map((t, i) => (
              <li key={t} {...(i === passo ? {'aria-current': 'step' as const} : {})}>
                <button type="button" onClick={() => setPasso(i)} disabled={i > feito}>{t}</button>
              </li>
            ))}
          </ol>

          {passo === 0 && <Opcoes titulo="O que você precisa?" nome="assunto" itens={contato.assuntos} valor={assunto} muda={(v) => { setAssunto(v); ir(1); }} />}
          {passo === 1 && <Opcoes titulo="Qual o melhor horário para falar?" nome="periodo" itens={contato.periodos} valor={periodo} muda={(v) => { setPeriodo(v); ir(2); }} />}
          {passo === 2 && (
            <label className="nome">
              Como podemos chamar você?
              <input type="text" name="nome" autoComplete="name" value={nome} onChange={(e) => setNome(e.target.value)} />
            </label>
          )}

          <div className="previa">
            <span>Sua mensagem</span>
            <p ref={previa}>{mensagem}</p>
            {aparelho && <button type="button" onClick={limpar}>Tirar o aparelho da mensagem</button>}
          </div>
          <button type="submit" className="botao"><IconeMensagem /> Enviar pelo WhatsApp</button>
          <button type="button" className="botao vazado" onClick={peloInstagram}><IconeInstagram /> Prefiro pelo Instagram</button>
          <p className="nota" role="status">{aviso}</p>
        </form>
      </div>
      <p className="legal">{contato.legal}</p>
    </footer>
  );
}
