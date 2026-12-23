/**
 * Todos os textos, contatos e aparelhos do site ficam aqui.
 *
 * Fontes: perfil @audionovamorumbi no Instagram (contato, endereço, serviços e
 * publicações) e páginas de produto em www.audionova.com.br (dados técnicos),
 * consultados em dezembro de 2026. Confira antes de mudar um número.
 */
import fotoLyric from '../assets/lyric-poster.webp';
import fotoSphere from '../assets/sphere-poster.webp';
import fotoUltra from '../assets/ultra-poster.webp';
import fotoVirto from '../assets/virto-poster.webp';
import postAdaptacao from '../assets/post-adaptacao.webp';
import postCuidado from '../assets/post-cuidado.webp';
import postEscolher from '../assets/post-escolher.webp';
import postTentar from '../assets/post-tentar.webp';

export const loja = {
  nome: 'AudioNova Morumbi',
  instagram: {
    usuario: '@audionovamorumbi',
    url: 'https://www.instagram.com/audionovamorumbi',
    /** Abre direto a conversa (Direct) com o perfil. */
    direct: 'https://ig.me/m/audionovamorumbi',
  },
  /** WhatsApp da loja: só números, com 55 + DDD. */
  whatsapp: '5511969251551',
  whatsappVisivel: '(11) 96925-1551',
  endereco: ['Rua Aureliano Guimarães, 172, sala 617', 'Morumbi, São Paulo'],
  mapa: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Rua Aureliano Guimarães, 172, São Paulo'),
  central: {telefone: 'tel:08000111000', telefoneVisivel: '0800 011 1000'},
} as const;

export const zap = (texto: string) => `https://wa.me/${loja.whatsapp}?text=${encodeURIComponent(texto)}`;

export const menu = [
  ['#aparelhos', 'Aparelhos'],
  ['#escolher', 'Qual combina'],
  ['#avaliacao', 'Avaliação'],
  ['#instagram', 'Instagram'],
  ['#contato', 'Contato'],
] as const;

export const inicio = {
  titulo: 'Você escuta, mas não entende?',
  texto:
    'Na AudioNova Morumbi você faz a avaliação auditiva, conhece os aparelhos Phonak e tem acompanhamento em cada ajuste.',
  botao: 'Agendar pelo WhatsApp',
  segundo: 'Ver os aparelhos',
} as const;

export type Cor = {nome: string; hex: string};

/** As oito cores do Audéo Infinio Ultra. A primeira é a da foto. */
export const cores: Cor[] = [
  {nome: 'Silver Gray', hex: '#c6c7c7'},
  {nome: 'Champagne', hex: '#c2b6a2'},
  {nome: 'Sand Beige', hex: '#c6b08a'},
  {nome: 'Beige', hex: '#d2b18a'},
  {nome: 'Sandalwood', hex: '#a57c5c'},
  {nome: 'Chestnut', hex: '#79604f'},
  {nome: 'Graphite Gray', hex: '#7f8184'},
  {nome: 'Velvet Black', hex: '#423f3c'},
];

export type IdAparelho = 'sphere' | 'ultra' | 'virto' | 'lyric';
/** Uma parte do aparelho que a pessoa pode tocar. */
export type Ponto = {
  nome: string;
  texto: string;
  /** Lugar no modelo 3D e como virá-lo para mostrar: [tombo, giro]. */
  pos: [number, number, number];
  vira: [number, number];
  zoom: number;
  luz?: boolean;
};
export type Aparelho = {
  id: IdAparelho;
  nome: string;
  foto: string;
  titulo: string;
  resumo: string;
  dados: [string, string][];
  pontos: Ponto[];
  onde: string;
  bateria: string;
  destaque: string;
};

export const aparelhos: Aparelho[] = [
  {
    id: 'sphere',
    nome: 'Audéo Sphere Infinio Ultra',
    foto: fotoSphere,
    titulo: 'A conversa na frente do barulho',
    resumo:
      'Um chip dedicado de inteligência artificial separa a voz do ruído em volta. Feito para o restaurante, a festa e a mesa cheia.',
    dados: [
      ['56 h', 'de bateria com uma carga'],
      ['360°', 'fala em todas as direções'],
      ['IP68', 'resistente à água e ao pó'],
    ],
    pontos: [
      {nome: 'Microfones', texto: 'Captam a voz em todas as direções, os 360° em volta de você.', pos: [0.165, -0.03, 0.47], vira: [0.05, -0.45], zoom: 1.35},
      {nome: 'Botão', texto: 'Um toque para mudar o volume ou atender o telefone.', pos: [0, 0.25, 0.44], vira: [0.12, -0.12], zoom: 1.35},
      {nome: 'Luz indicadora', texto: 'Mostra se o aparelho está ligado ou carregando.', pos: [0, 0.45, 0.4], vira: [0.12, 0.16], zoom: 1.6, luz: true},
      {nome: 'Contatos de recarga', texto: 'À noite ele encaixa no carregador. Uma carga dura 56 horas.', pos: [0.26, -0.8, 0.1], vira: [0, -1.25], zoom: 1.35},
      {nome: 'Receptor', texto: 'A ponta que vai no canal e leva o som até dentro da orelha.', pos: [-0.24, -0.1, -1.25], vira: [0.05, 1.25], zoom: 0.95},
    ],
    onde: 'Atrás da orelha',
    bateria: '56 h por carga',
    destaque: 'Conversar em lugares barulhentos',
  },
  {
    id: 'ultra',
    nome: 'Audéo R Infinio Ultra',
    foto: fotoUltra,
    titulo: 'Ele se ajusta, você só ouve',
    resumo: 'Reconhece o ambiente e muda sozinho: na rua, no carro, com música ou em casa. E vem em oito cores.',
    dados: [
      ['31 h', 'de bateria com uma carga'],
      ['Bluetooth', 'para celular e TV'],
      ['IP68', 'resistente à água e ao pó'],
    ],
    pontos: [
      {nome: 'Botão', texto: 'Mais alto e fácil de achar com o dedo, sem precisar olhar.', pos: [0, 0.3, 0.45], vira: [0.05, -0.6], zoom: 1.2},
      {nome: 'Microfones', texto: 'Percebem onde você está para o aparelho se ajustar sozinho.', pos: [0.165, -0.03, 0.47], vira: [0.05, -0.4], zoom: 1.35},
      {nome: 'Contatos de recarga', texto: 'Sem pilha para trocar. Uma carga dura 31 horas.', pos: [0.27, -0.8, 0.1], vira: [0, -1.25], zoom: 1.35},
      {nome: 'Receptor', texto: 'A ponta que vai no canal, ligada por um fio fino e discreto.', pos: [-0.24, -0.1, -1.25], vira: [0.05, 1.25], zoom: 0.95},
    ],
    onde: 'Atrás da orelha',
    bateria: '31 h por carga',
    destaque: 'Ajuste automático no dia a dia',
  },
  {
    id: 'virto',
    nome: 'Virto R Infinio',
    foto: fotoVirto,
    titulo: 'Feito no molde da sua orelha',
    resumo: 'Fica dentro da orelha, sem nada atrás. É produzido sob medida e recarregável.',
    dados: [
      ['30 h', 'com uma carga de 3 horas'],
      ['Sob medida', 'para o seu canal auditivo'],
      ['Leve a profunda', 'graus de perda atendidos'],
    ],
    pontos: [
      {nome: 'Molde', texto: 'A parte que entra no canal segue o formato da sua orelha.', pos: [-0.5, 0.1, -1.2], vira: [0.1, 1.75], zoom: 1},
      {nome: 'Microfones', texto: 'Ficam na abertura da orelha, onde o som chega naturalmente.', pos: [0.5, 0.38, 0.25], vira: [0.1, -0.3], zoom: 1.35},
      {nome: 'Botão', texto: 'Controla o aparelho sem tirar da orelha.', pos: [0, 0.6, 0.27], vira: [0.35, 0.15], zoom: 1.4},
      {nome: 'Ventilação', texto: 'Ajuda a aliviar a sensação de ouvido tampado.', pos: [-0.63, -0.74, -0.02], vira: [-0.45, 0.5], zoom: 1.15},
    ],
    onde: 'Dentro da orelha',
    bateria: 'Até 30 h por carga',
    destaque: 'Quem usa óculos ou prefere nada atrás',
  },
  {
    id: 'lyric',
    nome: 'Lyric',
    foto: fotoLyric,
    titulo: 'Ninguém vê. Nem você.',
    resumo:
      'O profissional coloca dentro do canal auditivo e ele fica lá, dia e noite, por cerca de 2 meses. Depois é só trocar.',
    dados: [
      ['24 horas', 'por dia, até no banho'],
      ['2 meses', 'de uso, em média'],
      ['Leve a moderada', 'graus de perda atendidos'],
    ],
    pontos: [
      {nome: 'Espuma macia', texto: 'Acomoda-se ao canal e segura o aparelho no lugar.', pos: [0.62, 0.3, 0.3], vira: [0.15, -1.0], zoom: 1.15},
      {nome: 'Microfone', texto: 'Capta o som já dentro do canal auditivo.', pos: [0, 0.12, 0.92], vira: [0.05, -0.2], zoom: 1.2},
      {nome: 'Alça de retirada', texto: 'Serve para o aparelho sair na hora da troca.', pos: [0.02, 0.14, -1.55], vira: [0.15, -2.2], zoom: 0.8},
    ],
    onde: 'No canal, invisível',
    bateria: 'Sem recarga nem troca de pilha',
    destaque: 'Quem quer discrição total',
  },
];

/** As respostas somam pontos para os aparelhos que atendem a cada preferência. */
export const escolha = {
  titulo: 'Qual combina com você?',
  texto: 'Responda e veja os aparelhos reagirem.',
  perguntas: [
    {
      nome: 'Onde prefere usar?',
      opcoes: [
        {texto: 'Atrás da orelha', vale: ['sphere', 'ultra']},
        {texto: 'Dentro da orelha', vale: ['virto']},
        {texto: 'Que ninguém veja', vale: ['lyric', 'lyric']},
        {texto: 'Tanto faz', vale: []},
      ],
    },
    {
      nome: 'Onde é mais difícil ouvir?',
      opcoes: [
        {texto: 'Restaurantes e festas', vale: ['sphere', 'sphere']},
        {texto: 'Telefone e TV', vale: ['ultra', 'virto']},
        {texto: 'Em quase todo lugar', vale: ['ultra', 'sphere']},
      ],
    },
    {
      nome: 'E a recarga?',
      opcoes: [
        {texto: 'Tudo bem recarregar', vale: ['sphere', 'ultra', 'virto']},
        {texto: 'Prefiro não pensar nisso', vale: ['lyric', 'lyric']},
      ],
    },
  ] as {nome: string; opcoes: {texto: string; vale: IdAparelho[]}[]}[],
  nota: 'É um ponto de partida para a conversa. Quem confirma o aparelho certo é a avaliação.',
} as const;

export const ouvir = {
  titulo: 'Entenda o que some primeiro',
  texto:
    'A perda auditiva costuma levar antes os sons agudos: passarinhos, campainhas, o “s” e o “f” das palavras. Por isso a pessoa escuta, mas não entende. Mova o controle, veja a frase e toque a cena.',
  frase: 'Sônia, faz um café fresco para a Cecília?',
  tocar: 'Tocar a cena',
  parar: 'Parar',
  controle: 'Perda de agudos',
  niveis: ['Nenhuma', 'Leve', 'Moderada', 'Acentuada'],
  nota: 'Simulação ilustrativa. Não é um exame nem mostra o som de um aparelho.',
} as const;

/** Sinais e etapas tirados das publicações do perfil. */
export const avaliacao = {
  titulo: 'Comece pela avaliação, não pelo aparelho',
  texto:
    'Não existe um aparelho melhor para todos. Existe o mais adequado à sua perda auditiva, à sua rotina e aos lugares que você frequenta.',
  pergunta: 'Algum destes sinais é familiar?',
  ajuda: 'Marque os seus. Eles entram na mensagem para a loja, no fim da página.',
  sinais: [
    'Dificuldade para entender conversas',
    'Pedir para repetir com frequência',
    'Aumentar muito o volume da TV',
    'Já tentei usar aparelho e não me adaptei',
  ],
  etapas: [
    ['Avaliação', 'Conversa sobre a sua rotina e exame da audição.'],
    ['Escolha', 'O modelo certo para a sua perda e as suas necessidades.'],
    ['Adaptação', 'O cérebro se acostuma aos poucos, no seu tempo.'],
    ['Acompanhamento', 'Ajustes com o fonoaudiólogo até ficar confortável.'],
  ],
} as const;

const post = (id: string) => `https://www.instagram.com/audionovamorumbi/p/${id}/`;

export const publicacoes = {
  titulo: 'Direto do nosso Instagram',
  texto: 'Orientações sobre audição, adaptação e a rotina da clínica.',
  botao: 'Seguir @audionovamorumbi',
  lista: [
    {foto: postCuidado, titulo: 'Mais que aparelhos: cuidado, escuta e acompanhamento', url: post('DdKU5YfhaS9')},
    {foto: postAdaptacao, titulo: 'Os primeiros dias com o aparelho auditivo', url: post('DeP22L7FHnB')},
    {foto: postTentar, titulo: '“Usou e não se adaptou.” Vale tentar de novo?', url: post('Dd9MQnbEbAG')},
    {foto: postEscolher, titulo: 'Mitos que levam a escolher o aparelho errado', url: post('Dc3qTTmkaDI')},
  ],
} as const;

export const contato = {
  titulo: 'Fale com a loja',
  texto: 'Três perguntas rápidas e a mensagem fica pronta para enviar.',
  assuntos: ['Agendar uma avaliação auditiva', 'Experimentar um aparelho', 'Ajustar meu aparelho', 'Tirar uma dúvida'],
  periodos: ['Manhã', 'Tarde', 'Tanto faz'],
  copiado: 'Mensagem copiada. Agora é só colar na conversa do Instagram.',
  falhou: 'Não foi possível copiar. Selecione a mensagem acima e copie.',
  legal:
    'A indicação do aparelho depende de avaliação com um profissional de saúde auditiva. Phonak e Lyric são marcas do grupo Sonova.',
} as const;
