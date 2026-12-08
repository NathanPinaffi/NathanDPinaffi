import harvardLogo from '../assets/logos/harvard.webp'
import yaleLogo from '../assets/logos/yale.webp'
import amherstLogo from '../assets/logos/amherst.webp'
import princetonLogo from '../assets/logos/princeton.webp'
import brownLogo from '../assets/logos/brown.webp'
import reedLogo from '../assets/logos/reed.webp'
import mitLogo from '../assets/logos/mit.webp'
import stetsonLogo from '../assets/logos/stetson.webp'

/**
 * Todo o texto do site vive aqui.
 *
 * Para publicar: acrescente um objeto no início de `posts`.
 * Para usar um backend: troque `posts` por um fetch que devolva `Post[]`.
 * Nas publicações, $...$ vira fórmula em LaTeX e `...` vira código.
 * Na história, [[...]] é sublinhado com giz e ((...)) é circulado.
 */

export type Lang = 'pt' | 'en'
export type Localized = Record<Lang, string>

const l = (pt: string, en: string): Localized => ({ pt, en })

export const nav = [
  { id: 'home', label: l('Home', 'Home') },
  { id: 'nathan', label: l('Nathan', 'Nathan') },
  { id: 'projetos', label: l('Projetos', 'Projects') },
  { id: 'news', label: l('News', 'News') },
]

export const hero = {
  lines: [l('Uma história', 'A story'), l('além dos bits', 'beyond the bits'), l('e das equações', 'and the equations')],
  intro: l('Oi, eu sou o Nathan Pinaffi e estudo Física e Matemática na Unicamp.', 'Hi, I’m Nathan Pinaffi. I study Physics and Mathematics at Unicamp.'),
  cta: l('Ver projetos', 'See projects'),
  portraitAlt: l(
    'Meu retrato, que se desfaz em pixels e vira uma foto minha na infância',
    'My portrait, which breaks into pixels and becomes a photo of me as a child',
  ),
}

export const story = {
  origin: {
    title: l('Antes das fórmulas, o céu', 'Before the formulas, the sky'),
    first: l(
      'Sou uma pessoa autista e vim da [[escola pública]]. Desde criança enxergo ((padrões)) de um jeito só meu, e foi no céu que encontrei os primeiros.',
      'I’m autistic and came up through Brazilian [[public schools]]. Since childhood I have seen ((patterns)) in my own way, and the sky is where I found the first ones.',
    ),
    second: l(
      'Aos ((10 anos)), minha curiosidade pelo cosmos virou [[medalha]] na Olimpíada Brasileira de Astronomia e Astronáutica, a OBA.',
      'At ((age 10)), my curiosity about the cosmos earned me [[a medal]] at the Brazilian Olympiad of Astronomy and Astronautics, the OBA.',
    ),
    note: l('eu, criança', 'me, as a child'),
    obaAlt: l('Logo da OBA, Olimpíada Brasileira de Astronomia e Astronáutica', 'Logo of OBA, the Brazilian Olympiad of Astronomy and Astronautics'),
  },
  systems: {
    title: l('Da pergunta ao sistema', 'From question to system'),
    first: l(
      'Eu queria entender como as coisas funcionam, e o passo seguinte era construir. Em ((2019)), entrei no Instituto Federal do Sul de Minas Gerais, o IFSULDEMINAS, para cursar o [[técnico em Informática]].',
      'I wanted to understand how things work, and the next step was building them. In ((2019)), I entered the Federal Institute of Southern Minas Gerais, IFSULDEMINAS, to train as an [[IT technician]].',
    ),
    note: l('ideia → código → sistema', 'idea → code → system'),
    terminal: l(
      '$ whoami\nnathan\n$ cat formacao.txt\n2019  IFSULDEMINAS, Técnico em Informática\n2021  formado\n$ ./proximo-passo\n2025  Unicamp, Física',
      '$ whoami\nnathan\n$ cat education.txt\n2019  IFSULDEMINAS, IT technician\n2021  graduated\n$ ./next-step\n2025  Unicamp, Physics',
    ),
  },
  geometry: {
    title: l('O espaço também se curva', 'Space curves too'),
    first: l(
      'A [[Geometria Diferencial]] mede a forma de um espaço a partir de dentro dele, sem precisar olhar de fora.',
      '[[Differential Geometry]] measures the shape of a space from the inside, with no need to look from outside.',
    ),
    metricNote: l('mede distâncias', 'measures distance'),
    curvatureNote: l('mede a curva', 'measures bending'),
    caption: l(
      'Neste toro, a métrica dá as distâncias e a curvatura gaussiana muda de sinal: positiva por fora, em ciano, e negativa por dentro, em violeta.',
      'On this torus, the metric gives distances and the Gaussian curvature changes sign: positive outside, in cyan, and negative inside, in violet.',
    ),
  },
  relativity: {
    title: l('A gravidade é geometria', 'Gravity is geometry'),
    first: l(
      'Na [[Relatividade Geral]], a massa e a energia curvam o espaço-tempo, e essa curvatura é o que chamamos de ((gravidade)). A matemática do toro é a mesma que descreve um buraco negro.',
      'In [[General Relativity]], mass and energy curve spacetime, and that curvature is what we call ((gravity)). The mathematics of the torus is the same one that describes a black hole.',
    ),
    note: l('curvatura = matéria', 'curvature = matter'),
    caption: l('Simulação da luz em volta de um buraco negro, desenhada em pixels e em curva contínua.', 'Simulation of light around a black hole, drawn in pixels and as a continuous curve.'),
  },
  quantum: {
    title: l('Entre o zero e o um, uma esfera', 'Between zero and one, a sphere'),
    first: l(
      'Também sou membro do [[Grupo de Computação Quântica]] da Unicamp. Um bit escolhe entre dois valores. Um qubit ocupa ((qualquer ponto)) da esfera de Bloch até ser medido.',
      'I’m also a member of the [[Quantum Computing Group]] at Unicamp. A bit picks one of two values. A qubit can sit at ((any point)) on the Bloch sphere until it is measured.',
    ),
    second: l(
      'É ali que a abstração matemática e a física fundamental se encontram: o estado é um vetor, e cada operação é [[uma rotação]].',
      'This is where mathematical abstraction and fundamental physics meet: the state is a vector, and every operation is [[a rotation]].',
    ),
    normNote: l('as chances somam 1', 'the odds add up to 1'),
  },
  horizon: {
    title: l('De Campinas para a próxima pergunta', 'From Campinas to the next question'),
    first: l(
      'Estou me candidatando a [[bolsas de pesquisa]] nos Estados Unidos e ((aguardando)) as decisões de admissão.',
      'I’m applying for [[research fellowships]] in the United States and ((waiting)) for admission decisions.',
    ),
    second: l(
      'Meu caminho começou na escola pública brasileira, e agora busco a [[pesquisa de ponta]] em um ambiente internacional.',
      'My path began in a Brazilian public school, and now I’m aiming for [[frontier research]] in an international setting.',
    ),
    list: l('Estas são algumas das universidades para as quais estou me [[candidatando]].', 'These are some of the universities I’m [[applying]] to.'),
    hint: l('Os números marcam cada campus no mapa. Escolha um para traçar a rota a partir de Campinas.', 'The numbers mark each campus on the map. Pick one to trace the route from Campinas.'),
    mapCountry: l('Estados Unidos', 'United States'),
    mapNortheast: l('Nordeste ampliado', 'Northeast, enlarged'),
    others: l('entre outras', 'among others'),
    distanceTo: l('Em linha reta, de Campinas ao campus', 'In a straight line, from Campinas to campus'),
    destination: l('Estados Unidos', 'United States'),
    distance: l('Em linha reta, de Campinas ao centro do país', 'In a straight line, from Campinas to the center of the country'),
  },
}

export interface University {
  name: string
  place: string
  /** Longitude e latitude do campus, para a rota no globo. */
  at: [number, number]
  /**
   * Logo oficial, importado de src/assets/logos/.
   * Sem ele, o cartão mostra no lugar o número da universidade no mapa.
   */
  logo?: string
}

export const universities: University[] = [
  { name: 'Harvard', place: 'Cambridge, Massachusetts', at: [-71.12, 42.37], logo: harvardLogo },
  { name: 'MIT', place: 'Cambridge, Massachusetts', at: [-71.09, 42.36], logo: mitLogo },
  { name: 'Yale', place: 'New Haven, Connecticut', at: [-72.92, 41.32], logo: yaleLogo },
  { name: 'Amherst College', place: 'Amherst, Massachusetts', at: [-72.52, 42.37], logo: amherstLogo },
  { name: 'Princeton', place: 'Princeton, New Jersey', at: [-74.66, 40.34], logo: princetonLogo },
  { name: 'Brown', place: 'Providence, Rhode Island', at: [-71.4, 41.83], logo: brownLogo },
  { name: 'Reed College', place: 'Portland, Oregon', at: [-122.63, 45.48], logo: reedLogo },
  { name: 'Stetson', place: 'DeLand, Florida', at: [-81.3, 29.04], logo: stetsonLogo },
]

export const formulas = {
  metric: String.raw`g_{ij} = \begin{pmatrix} (R + r\cos v)^2 & 0 \\ 0 & r^2 \end{pmatrix}`,
  einstein: String.raw`G_{\mu\nu} = \frac{8\pi G}{c^4}\, T_{\mu\nu}`,
  curvature: String.raw`K = \frac{\cos v}{r\,(R + r\cos v)}`,
  qubit: String.raw`|\psi\rangle = \alpha|0\rangle + \beta|1\rangle`,
  norm: String.raw`|\alpha|^2 + |\beta|^2 = 1`,
}

/** Bolsa no IFSULDEMINAS. Dados e telas do artigo apresentado na 13ª Jornada Científica e Tecnológica, em 2021. */
export const sisprova = {
  title: l('SisProva', 'SisProva'),
  first: l(
    'Na pandemia, as aulas foram para a tela, e o Google Sala de Aula não tinha provas com banco de questões nem tempo marcado. Como [[bolsista]], criei o SisProva com outro aluno do curso, sob orientação de três professores.',
    'During the pandemic, classes moved to the screen, and Google Classroom had no exams with question banks or time limits. On a [[scholarship]], I built SisProva with a fellow student, guided by three teachers.',
  ),
  second: l(
    'O professor monta um banco de questões, e a plataforma sorteia uma prova com tempo marcado para cada aluno, dentro do Google Sala de Aula. Três professores a testaram com seis turmas.',
    'Teachers build a question bank, and the platform draws a timed exam for each student, inside Google Classroom. Three teachers tested it with six classes.',
  ),
  note: l('cada aluno, uma prova diferente', 'a different exam for each student'),
  stack: ['React', 'Node.js', 'MongoDB', 'Google Classroom'],
  source: l('Telas do artigo apresentado na 13ª Jornada Científica e Tecnológica do IFSULDEMINAS, em 2021.', 'Screens from the paper presented at the 13th IFSULDEMINAS Scientific and Technological Conference, in 2021.'),
  screens: [
    { id: 'login', label: l('Entrada', 'Sign in'), alt: l('Tela de entrada do SisProva, verde, com montanhas e o botão de entrar com o Google', 'SisProva sign-in screen, green, with mountains and a Google sign-in button') },
    { id: 'turmas', label: l('Turmas', 'Classes'), alt: l('Lista de turmas do professor no SisProva', 'List of the teacher’s classes in SisProva') },
    { id: 'banco', label: l('Questões', 'Questions'), alt: l('Tela com os bancos de questões e as provas criadas', 'Screen with question banks and created exams') },
    { id: 'classroom', label: l('Sala de Aula', 'Classroom'), alt: l('Prova do SisProva publicada como atividade no Google Sala de Aula', 'SisProva exam posted as an assignment in Google Classroom') },
  ],
} as const

export const unicamp = {
  title: l('Unicamp', 'Unicamp'),
  first: l(
    'Em ((2025)), entrei em Física na Universidade Estadual de Campinas. [[Ainda estou no curso]], entre a equipe, a pesquisa e a sala de aula.',
    'In ((2025)), I entered Physics at the University of Campinas. I’m [[still in the program]], between team, research and classroom.',
  ),
  note: l('do IF para a Unicamp', 'from IF to Unicamp'),
  research: l('Aqui na Unicamp, eu estou [[pesquisando]]:', 'Here at Unicamp, I am [[researching]]:'),
  activities: [
    { icon: 'bolt', name: l('Júpiter, Baja Unicamp', 'Jupiter, Baja Unicamp'), detail: l('Participei da divisão de hidrogênio da equipe', 'I took part in the team’s hydrogen division') },
    { icon: 'integral', name: l('Geometria Diferencial e Relatividade Geral', 'Differential Geometry and General Relativity'), detail: l('Minhas áreas de pesquisa', 'My research areas') },
    { icon: 'cat', name: l('Grupo de Computação Quântica da Unicamp', 'Unicamp Quantum Computing Group'), detail: l('Sou membro do grupo', 'I’m a member of the group') },
  ],
  photos: {
    sign: l('Eu, sentado sobre o letreiro da Unicamp, em um dia de sol', 'Me sitting on top of the Unicamp sign on a sunny day'),
    card: l('Eu, segurando minha carteira estudantil da Unicamp', 'Me holding my Unicamp student card'),
  },
} as const

export interface Milestone {
  year: string
  name: Localized
  detail: Localized
  medal?: boolean
  url?: string
}

export const milestonesIntro = l('Em três anos de IFSULDEMINAS, também ganhei ((medalhas)).', 'In three years at IFSULDEMINAS, I also won ((medals)).')

export const milestones: Milestone[] = [
  { year: '2019', name: l('Entrada no IFSULDEMINAS', 'Entered IFSULDEMINAS'), detail: l('Curso técnico em Informática', 'IT technician program') },
  { year: '2020', name: l('Bolsista no SisProva', 'SisProva scholarship'), detail: l('Início do desenvolvimento da plataforma', 'Development of the platform began') },
  { year: '2021', medal: true, name: l('Medalha no campeonato do Inatel', 'Medal at the Inatel competition'), detail: l('Instituto Nacional de Telecomunicações', 'National Institute of Telecommunications') },
  {
    year: '2021', medal: true, name: l('Medalha na OLIP', 'Medal at OLIP'), detail: l('Olimpíada Interna de Programação do IFSULDEMINAS', 'IFSULDEMINAS Internal Programming Olympiad'),
    url: 'https://www.muz.ifsuldeminas.edu.br/noticias/242-if/3568-a-partir-de-17-5-estao-abertas-as-inscricoes-para-a-11-olimpiada-interna-de-programacao-do-if',
  },
  { year: '2021', name: l('Formatura', 'Graduation'), detail: l('Técnico em Informática, no fim do ano', 'IT technician, at the end of the year') },
]

export const enem = {
  title: l('940 na redação do Enem', '940 on the Enem essay'),
  first: l(
    'Nem só de código e cálculo se faz a minha história. Em [[2024]], tirei ((940)) na redação do Enem, o exame nacional que abre as portas das universidades brasileiras. O tema foi a valorização da herança africana no Brasil.',
    'My story is not made only of code and calculus. In [[2024]], I scored ((940)) on the essay of Enem, the national exam that opens the doors of Brazilian universities. The topic was valuing African heritage in Brazil.',
  ),
  score: 940,
  sheet: l('A redação', 'The essay, in Portuguese'),
  outOf: l('de 1.000 pontos', 'out of 1,000 points'),
  open: l('Ler a redação completa', 'Read the full essay'),
  close: l('Recolher a redação', 'Collapse the essay'),
  note: l('escrever também é demonstrar', 'writing is proving, too'),
  alt: l('Nota 940 de 1.000 na redação do Enem', 'Score of 940 out of 1,000 on the Enem essay'),
  resultsAlt: l('Resultado do Enem, edição 2024, com a nota 940 em Redação. As outras notas estão borradas.', 'Enem results, 2024 edition, showing 940 for the essay. The other scores are blurred.'),
  resultsCaption: l('Resultado da edição 2024.', 'Results of the 2024 edition.'),
}

export const github = {
  title: l('Projetos no GitHub', 'Projects on GitHub'),
  intro: l('Meu código é aberto, de um fogo em pixels à plataforma que continua o SisProva. Fique à vontade para explorar.', 'My code is open, from a pixel fire to the platform that continues SisProva. Feel free to explore.'),
  all: l('Ver todos no GitHub', 'See all on GitHub'),
  updated: l('Atualizado em', 'Updated in'),
}

export interface Repository {
  name: string
  description: Localized
  stack: string[]
  year: string
  url: string
  /** Efeito que ilustra o cartão. */
  visual?: 'orbit' | 'fire'
}

export const repositories: Repository[] = [
  {
    name: 'Orbital', year: '2026', visual: 'orbit', url: 'https://github.com/NathanPinaffi/Orbital', stack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL'],
    description: l(
      'Plataforma para criar, aplicar e corrigir avaliações, integrada ao Google Sala de Aula. Leva adiante a ideia do SisProva, com correção automática e questões classificadas pela Taxonomia de Bloom.',
      'A platform to create, give and grade exams, integrated with Google Classroom. It carries the SisProva idea forward, with automatic grading and questions classified by Bloom’s Taxonomy.',
    ),
  },
  {
    name: 'doomFireAlgorithm', year: '2021', visual: 'fire', url: 'https://github.com/NathanPinaffi/doomFireAlgorithm', stack: ['JavaScript'],
    description: l('O algoritmo do fogo de DOOM, recriado em JavaScript.', 'The DOOM fire algorithm, recreated in JavaScript.'),
  },
  {
    name: 'camecc', year: '2026', url: 'https://github.com/NathanPinaffi/camecc', stack: ['PHP', 'HTML'],
    description: l('Site do Centro Acadêmico da Matemática, Estatística e Computação Científica.', 'Website of the student union for Mathematics, Statistics and Scientific Computing.'),
  },
  {
    name: 'QR-Code-Reader-and-Generator', year: '2023', url: 'https://github.com/NathanPinaffi/QR-Code-Reader-and-Generator', stack: ['JavaScript'],
    description: l('Leitor e gerador de QR Codes.', 'QR Code reader and generator.'),
  },
  {
    name: 'Mailtrap-Backend', year: '2023', url: 'https://github.com/NathanPinaffi/Mailtrap-Backend', stack: ['TypeScript', 'Node.js'],
    description: l('Serviço de backend para envio de e‑mails.', 'Backend service for sending email.'),
  },
]

export type Topic = 'geometry' | 'quantum' | 'engineering' | 'admissions' | 'updates'

export const topics: { id: Topic | 'all'; label: Localized }[] = [
  { id: 'all', label: l('Todos', 'All') },
  { id: 'geometry', label: l('Geometria Diferencial', 'Differential Geometry') },
  { id: 'quantum', label: l('Computação Quântica', 'Quantum Computing') },
  { id: 'engineering', label: l('Engenharia', 'Engineering') },
  { id: 'admissions', label: l('US Admissions', 'US Admissions') },
  { id: 'updates', label: l('Novidades', 'Updates') },
]

export type Block =
  | { type: 'text'; text: Localized }
  | { type: 'heading'; text: Localized }
  | { type: 'math'; tex: string }
  | { type: 'code'; language: string; code: string }

export interface Post {
  slug: string
  topic: Topic
  date: string
  title: Localized
  summary: Localized
  body: Block[]
  /** Textos de demonstração: remova o campo quando Nathan revisar o conteúdo. */
  sample?: boolean
}

export const blog = {
  title: l('Caderno de pesquisa', 'Research notebook'),
  intro: l('Aqui divido com você meus estudos, código, reflexões e o andamento das admissões.', 'Here I share my studies, code, reflections and how admissions are going.'),
  filterLabel: l('Filtrar por tema', 'Filter by topic'),
  sample: l('Texto de exemplo', 'Sample text'),
  empty: l('Ainda não há publicações neste tema.', 'No posts on this topic yet.'),
  close: l('Fechar', 'Close'),
}

export const posts: Post[] = [
  {
    slug: 'todo-mapa-distorce',
    topic: 'geometry',
    date: '2026-12-07',
    sample: true,
    title: l('Por que todo mapa-múndi distorce', 'Why every world map distorts'),
    summary: l('Gauss mostrou que a culpa não é do cartógrafo. É da curvatura.', 'Gauss showed it is not the mapmaker’s fault. It is curvature.'),
    body: [
      { type: 'text', text: l('Tente embrulhar uma laranja com uma folha de papel sem amassar. Não dá, e há um teorema por trás disso.', 'Try to wrap an orange in a sheet of paper without creasing it. You cannot, and there is a theorem behind that.') },
      { type: 'text', text: l('Em uma superfície, a primeira forma fundamental $E, F, G$ mede distâncias. A segunda, $L, M, N$, mede como a superfície se dobra no espaço. A curvatura gaussiana junta as duas:', 'On a surface, the first fundamental form $E, F, G$ measures distances. The second, $L, M, N$, measures how the surface bends in space. Gaussian curvature combines the two:') },
      { type: 'math', tex: String.raw`K = \frac{LN - M^2}{EG - F^2}` },
      { type: 'heading', text: l('O teorema notável', 'The remarkable theorem') },
      { type: 'text', text: l('O *Theorema Egregium* diz que $K$ depende só das distâncias medidas sobre a própria superfície. Se um mapa preservasse todas as distâncias, preservaria também a curvatura.', 'The *Theorema Egregium* says $K$ depends only on distances measured on the surface itself. If a map preserved every distance, it would preserve curvature too.') },
      { type: 'math', tex: String.raw`K_{S^2} = \frac{1}{R^2} \neq 0 = K_{\mathbb{R}^2}` },
      { type: 'text', text: l('Como os dois valores são diferentes, nenhum mapa plano da Terra acerta todas as distâncias. Cada projeção escolhe o que vai errar.', 'Since the two values differ, no flat map of the Earth gets every distance right. Each projection chooses what to get wrong.') },
    ],
  },
  {
    slug: 'um-qubit-em-uma-esfera',
    topic: 'quantum',
    date: '2026-12-07',
    sample: true,
    title: l('Um qubit cabe em uma esfera', 'A qubit fits on a sphere'),
    summary: l('Dois números complexos, uma restrição e uma fase que ninguém mede.', 'Two complex numbers, one constraint and a phase nobody can measure.'),
    body: [
      { type: 'text', text: l('Um qubit é escrito com dois números complexos, $\\alpha$ e $\\beta$. São quatro números reais. Por que então ele cabe na superfície de uma esfera, que só tem dois?', 'A qubit is written with two complex numbers, $\\alpha$ and $\\beta$. That is four real numbers. So why does it fit on the surface of a sphere, which has only two?') },
      { type: 'text', text: l('A normalização $|\\alpha|^2 + |\\beta|^2 = 1$ elimina um. A fase global, que não muda nenhuma medida, elimina outro. Sobram dois ângulos:', 'Normalization, $|\\alpha|^2 + |\\beta|^2 = 1$, removes one. The global phase, which changes no measurement, removes another. Two angles remain:') },
      { type: 'math', tex: String.raw`|\psi\rangle = \cos\frac{\theta}{2}\,|0\rangle + e^{i\varphi}\sin\frac{\theta}{2}\,|1\rangle` },
      { type: 'heading', text: l('Em código', 'In code') },
      { type: 'code', language: 'python', code: `import numpy as np

H = np.array([[1, 1], [1, -1]]) / np.sqrt(2)   # Hadamard
zero = np.array([1, 0])

psi = H @ zero
print(np.abs(psi) ** 2)   # [0.5 0.5]` },
      { type: 'text', text: l('A porta de Hadamard leva $|0\\rangle$, no polo, até o equador. Ali, as duas respostas têm a mesma chance.', 'The Hadamard gate takes $|0\\rangle$, at the pole, to the equator. There, both answers are equally likely.') },
    ],
  },
  {
    slug: 'como-este-site-se-transforma',
    topic: 'engineering',
    date: '2026-12-07',
    sample: true,
    title: l('Como este site se transforma', 'How this site changes shape'),
    summary: l('As órbitas, a rede, o toro e o globo são sempre as mesmas 48 linhas.', 'The orbits, the network, the torus and the globe are always the same 48 lines.'),
    body: [
      { type: 'text', text: l('O fundo desta página não troca de cena. Ele tem 48 linhas de 48 pontos, e cada cena apenas diz onde esses pontos devem estar.', 'The background of this page never switches scenes. It has 48 lines of 48 points, and each scene only says where those points should be.') },
      { type: 'text', text: l('Entre duas cenas $A$ e $B$, a rolagem define $s$ e cada ponto percorre:', 'Between two scenes $A$ and $B$, scrolling sets $s$ and each point travels:') },
      { type: 'math', tex: String.raw`P(s) = (1 - s)\,A + s\,B, \qquad s \in [0, 1]` },
      { type: 'code', language: 'ts', code: `const k = smooth(clamp(f * 1.6 - (line / LINES) * 0.6))
x = a.x[i] + (b.x[i] - a.x[i]) * k` },
      { type: 'text', text: l('O atraso por linha faz a forma se desfiar aos poucos, em vez de saltar inteira.', 'The per-line delay makes the shape unravel gradually instead of jumping all at once.') },
    ],
  },
  {
    slug: 'aplicando-para-os-eua',
    topic: 'admissions',
    date: '2026-12-07',
    sample: true,
    title: l('Aplicando para os Estados Unidos', 'Applying to the United States'),
    summary: l('As candidaturas a bolsas de pesquisa estão em andamento.', 'Applications for research fellowships are under way.'),
    body: [
      { type: 'text', text: l('Estou me candidatando a bolsas de pesquisa nos Estados Unidos e aguardando as decisões de admissão. Vou registrar aqui cada etapa, com o que deu certo e o que não deu.', 'I am applying for research fellowships in the United States and waiting for admission decisions. I will record each step here, what worked and what did not.') },
      { type: 'text', text: l('Se você também vem da escola pública e pensa em tentar, este espaço é para você.', 'If you also come from a public school and are thinking about trying, this space is for you.') },
    ],
  },
  {
    slug: 'o-caderno-esta-aberto',
    topic: 'updates',
    date: '2026-12-07',
    sample: true,
    title: l('O caderno está aberto', 'The notebook is open'),
    summary: l('O que você vai encontrar por aqui.', 'What you will find here.'),
    body: [
      { type: 'text', text: l('Este é o lugar onde vou publicar o que estudo, o que programo e o que ainda não entendi. As notas saem conforme o trabalho anda.', 'This is where I will publish what I study, what I code and what I do not understand yet. Notes come out as the work moves along.') },
    ],
  },
]

export const instagram = {
  title: l('Ciência em vídeo', 'Science on video'),
  handle: '@nathanpinaffi',
  url: 'https://www.instagram.com/nathanpinaffi',
  bio: l('Cálculos, carros e nerdices', 'Calculus, cars and nerdy things'),
  intro: l(
    'De vez em quando, posto vídeos de matemática, física e ciências. Me siga para ver o próximo.',
    'Every now and then, I post videos on math, physics and science. Follow me to catch the next one.',
  ),
  /** Seguidores em 8 de dezembro de 2026. O site usa este número quando api/instagram.js não traz o atual. */
  followers: 1903,
  followersLabel: l('seguidores no Instagram', 'followers on Instagram'),
  invite: l('só falta você!\nme segue lá', 'you are missing!\ncome follow me'),
  follow: l('Seguir no Instagram', 'Follow on Instagram'),
  watch: l('Assistir', 'Watch'),
  external: l('Abrir no Instagram', 'Open on Instagram'),
}

export interface Reel {
  /** Código do link: instagram.com/reel/<id>/ */
  id: string
  cover: 'newton' | 'relatividade' | 'gaussiana'
  title: Localized
  summary: Localized
}

export const reels: Reel[] = [
  {
    id: 'DevUpAjOLqO', cover: 'newton',
    title: l('Da matemática à Relatividade Geral', 'From mathematics to General Relativity'),
    summary: l('Newton, a maçã e o cálculo: a inclinação da curva é a velocidade.', 'Newton, the apple and calculus: the slope of the curve is the velocity.'),
  },
  {
    id: 'DfBJvH1uUHu', cover: 'relatividade',
    title: l('Da Geometria à Relatividade Geral', 'From Geometry to General Relativity'),
    summary: l('A parte 2: como nasce um buraco negro e por que, perto dele, até a luz faz curva.', 'Part 2: how a black hole is born and why, near it, even light bends.'),
  },
  {
    id: 'DWfIiehjzxv', cover: 'gaussiana',
    title: l('Dedução da integral gaussiana', 'Deriving the Gaussian integral'),
    summary: l('A conta inteira, passo a passo, usando coordenadas polares.', 'The whole calculation, step by step, using polar coordinates.'),
  },
]

export const footer = {
  place: l('Campinas, SP', 'Campinas, Brazil'),
  now: l('Estou pesquisando Geometria Diferencial e Computação Quântica', 'I’m researching Differential Geometry and Quantum Computing'),
  waiting: l('E aguardando admissões nos EUA', 'And awaiting US admissions'),
}

export const links = [
  { name: 'Instagram', handle: '@nathanpinaffi', url: 'https://www.instagram.com/nathanpinaffi' },
  { name: 'LinkedIn', handle: 'in/nathanpinaffi', url: 'https://br.linkedin.com/in/nathanpinaffi' },
  { name: 'GitHub', handle: 'NathanPinaffi', url: 'https://github.com/NathanPinaffi' },
]
