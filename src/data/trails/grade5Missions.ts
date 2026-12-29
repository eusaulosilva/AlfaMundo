import type { MultiYearMission } from '../../types/alfamundo';
import { GRADE_5_EXTRA_MISSIONS } from './grade5ExtraMissions';

/**
 * Banco pedagógico oficial da Trilha do 5º Ano – Mestres da leitura.
 * Autoria pedagógica: Professora Kátia Valeria Rocha.
 * Todos os códigos BNCC e descritores SAEB (D1–D15) seguem estritamente
 * src/data/catalogo_bncc_saeb_alfamundo.json.
 */
export const GRADE_5_MISSIONS: MultiYearMission[] = [
  // =========================================================================
  // BIMESTRE 1 — Fases 1, 2 e 3
  // =========================================================================
  {
    missionCode: 'AM-5-F1-M01',
    gradeYear: 5,
    phaseNumber: 1,
    bimester: 1,
    title: 'Sondagem do Portal da Recomposição (5º Ano)',
    subtitle: 'Diagnóstico de leitura explícita, finalidade textual, pontuação e ortografia',
    activityType: 'sondagem_formativa',
    bnccCodes: ['EF35LP01', 'EF04LP01', 'EF04LP05', 'EF15LP03'],
    saebCodes: ['D1', 'D9'],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Comunicado: Clube de Leitura Crítica',
      genre: 'Comunicado institucional',
      body:
        'A biblioteca da Escola Aurora convida os estudantes do 5º ano para o Clube de Leitura Crítica, que acontecerá todas as quintas-feiras, às 14h. ' +
        'Nos encontros, os participantes vão ler reportagens, crônicas e contos, debater ideias e publicar resenhas no mural da escola.',
      sourceNote: 'Texto fictício pedagógico AlfaMundo (5º ano).',
    },
    questions: [
      {
        id: 'am5-f1-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual é a finalidade principal desse comunicado? (SAEB D9)',
        spokenPrompt: 'Qual é a finalidade principal desse comunicado?',
        adaptedHint: 'Observe o verbo logo na primeira linha: "convida".',
        options: [
          'Convidar os estudantes do 5º ano e informar os detalhes do Clube de Leitura Crítica.',
          'Ensinar a construir uma estante de biblioteca.',
          'Narrar uma aventura ocorrida numa quinta-feira chuvosa.',
          'Vender exemplares de crônicas e reportagens.',
        ],
        expectedAnswer:
          'Convidar os estudantes do 5º ano e informar os detalhes do Clube de Leitura Crítica.',
        feedback: 'Perfeito! Você reconheceu a finalidade comunicativa do gênero (SAEB D9).',
      },
      {
        id: 'am5-f1-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Segundo o texto, o que os participantes vão publicar no mural da escola? (SAEB D1)',
        spokenPrompt: 'Segundo o texto, o que os participantes vão publicar no mural da escola?',
        adaptedHint: 'Releia a última frase do comunicado.',
        options: ['Resenhas', 'Receitas culinárias', 'Mapas astronômicos', 'Poemas em inglês'],
        expectedAnswer: 'Resenhas',
        feedback: 'Muito bem! Informação explícita localizada com exatidão (SAEB D1).',
      },
      {
        id: 'am5-f1-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual frase apresenta ortografia e pontuação inteiramente corretas?',
        spokenPrompt: 'Qual frase apresenta ortografia e pontuação inteiramente corretas?',
        adaptedHint: 'Verifique vírgulas em enumerações e a grafia de "exceção" e "pesquisa".',
        options: [
          'Na pesquisa, lemos livros, revistas, jornais e artigos sem exceção.',
          'Na pesquiza, lemos livros revistas jornais e artigos sem excessão.',
          'Na pesquisa lemos, livros, revistas, jornais e artigos sem esceção.',
          'Na pesquiza lemos livros, revistas, jornais, e artigos sem exceção.',
        ],
        expectedAnswer: 'Na pesquisa, lemos livros, revistas, jornais e artigos sem exceção.',
        feedback: 'Ótimo ponto de partida para a trilha dos Mestres da Leitura!',
      },
    ],
  },

  {
    missionCode: 'AM-5-F2-M01',
    gradeYear: 5,
    phaseNumber: 2,
    bimester: 1,
    title: 'O Relógio de Sol da Praça (Reino da Fluência)',
    subtitle: 'Leitura autônoma e expressiva + acentuação gráfica e formação de palavras',
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01', 'EF05LP01', 'EF05LP03', 'EF05LP08', 'EF35LP21'],
    saebCodes: ['D1', 'D6', 'D7'],
    estimatedMinutes: 9,
    starsReward: 14,
    questions: [
      {
        id: 'am5-f2-m01-q1',
        kind: 'fluencia_leitura',
        prompt:
          'Leia a narrativa abaixo em voz alta com autonomia, precisão nas proparoxítonas e expressividade adequada:',
        spokenPrompt: 'Inicie a leitura de O Relógio de Sol da Praça com clareza, ritmo e expressividade.',
        adaptedHint: 'Atenção à pronúncia das palavras acentuadas (relógio, círculo, metálica, história).',
        readingPassage:
          'No centro da praça histórica da cidade, existe um antigo relógio de sol esculpido em pedra. ' +
          'À primeira vista, parece apenas um círculo numerado com uma haste metálica inclinada; porém, quando o céu está limpo, a sombra da haste percorre lentamente os números e revela as horas com surpreendente precisão.\n' +
          'Durante uma aula de campo, a turma do 5º ano percebeu que o relógio não funcionava à noite nem em dias nublados. ' +
          '— É incrível pensar que, há séculos, a humanidade já observava o movimento aparente do Sol para organizar o tempo! — comentou Alice, encantada.',
        feedback: 'Excelente leitura! Agora responda às questões de compreensão e acentuação.',
      },
      {
        id: 'am5-f2-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual grupo reúne apenas palavras PROPAROXÍTONAS retiradas do texto (todas obrigatoriamente acentuadas)?',
        spokenPrompt: 'Qual grupo reúne apenas palavras proparoxítonas retiradas do texto?',
        adaptedHint: 'Proparoxítonas têm a ANTEPENÚLTIMA sílaba tônica (ex: cír-cu-lo).',
        options: [
          'CÍRCULO, METÁLICA, SÉCULOS e HISTÓRICA',
          'RELÓGIO, INCRÍVEL, PORÉM e PRACA',
          'SOL, PEDRA, TEMPO e CÉU',
          'CIDADE, SOMBRA, HASTE e TURMA',
        ],
        expectedAnswer: 'CÍRCULO, METÁLICA, SÉCULOS e HISTÓRICA',
        feedback: 'Perfeito! Toda proparoxítona em Português recebe acento gráfico.',
      },
      {
        id: 'am5-f2-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual é o tema central do texto lido? (SAEB D6)',
        spokenPrompt: 'Qual é o tema central do texto lido?',
        adaptedHint: 'Observe o objeto que desperta a descoberta da turma do começo ao fim.',
        options: [
          'O funcionamento e a importância histórica do relógio de sol da praça.',
          'A construção de relógios digitais modernos.',
          'Uma tempestade que destruiu a praça da cidade.',
          'As regras de um campeonato esportivo na escola.',
        ],
        expectedAnswer: 'O funcionamento e a importância histórica do relógio de sol da praça.',
        feedback: 'Excelente! Você uniu fluência leitora, acentuação e identificação do tema (SAEB D6).',
      },
    ],
  },

  {
    missionCode: 'AM-5-F3-M01',
    gradeYear: 5,
    phaseNumber: 3,
    bimester: 1,
    title: 'Oficina dos Verbos, Tempos e Ditado Mágico',
    subtitle: 'Tempos do indicativo (presente, passado, futuro) e flexão verbal consistente',
    activityType: 'ditado_magico',
    bnccCodes: ['EF05LP05', 'EF05LP06', 'EF35LP07', 'EF05LP01'],
    saebCodes: ['D2', 'D10'],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am5-f3-m01-q1',
        kind: 'ditado',
        prompt: 'Atenção ao tempo verbal! Ouça a palavra no PASSADO (terminada em -AM) e escreva:',
        spokenPrompt: 'Eles viajaram ontem. Escreva apenas o verbo: viajaram.',
        adaptedHint: 'No passado (pretérito), a 3ª pessoa do plural termina em -AM (viajaram).',
        options: ['viajaram', 'viajarão', 'viajarao', 'viajão'],
        expectedAnswer: 'viajaram',
        feedback: 'Acertou! Terminação -AM marca passado ("viajaram ontem"); -ÃO marca futuro ("viajarão amanhã").',
      },
      {
        id: 'am5-f3-m01-q2',
        kind: 'ditado',
        prompt: 'Agora ouça o verbo no FUTURO (terminado em -ÃO) e escreva:',
        spokenPrompt: 'Amanhã eles apresentarão o projeto. Escreva apenas o verbo: apresentarão.',
        adaptedHint: 'Futuro do presente na 3ª pessoa do plural termina com -ÃO.',
        options: ['apresentarão', 'apresentaram', 'aprezentarao', 'apresentarao'],
        expectedAnswer: 'apresentarão',
        feedback: 'Brilhante! Você dominou a diferença entre -AM (passado) e -ÃO (futuro).',
      },
      {
        id: 'am5-f3-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Em qual frase o verbo concorda corretamente com o sujeito e indica uma ação no PRESENTE do indicativo?',
        spokenPrompt: 'Em qual frase o verbo concorda corretamente com o sujeito no presente do indicativo?',
        adaptedHint: 'Procure um verbo que indique algo que acontece agora / habitualmente.',
        options: [
          'Os leitores do 5º ano debatem os livros com entusiasmo.',
          'Os leitores do 5º ano debateram o livro na semana passada.',
          'Os leitores do 5º ano debaterão o livro no próximo mês.',
          'Os leitores do 5º ano debate os livros com entusiasmo.',
        ],
        expectedAnswer: 'Os leitores do 5º ano debatem os livros com entusiasmo.',
        feedback: 'Perfeito! "Debatem" está no presente do indicativo e concorda com "Os leitores".',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 2 — Fases 4, 5 e 6
  // =========================================================================
  {
    missionCode: 'AM-5-F4-M01',
    gradeYear: 5,
    phaseNumber: 4,
    bimester: 2,
    title: 'Cidade das Descobertas: Luz no Fundo do Mar',
    subtitle: 'Tema, informações explícitas, inferências, polissemia e verbete enciclopédico',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP03', 'EF35LP03', 'EF35LP04', 'EF35LP05', 'EF05LP02', 'EF05LP22'],
    saebCodes: ['D1', 'D3', 'D4', 'D6'],
    estimatedMinutes: 9,
    starsReward: 12,
    baseText: {
      title: 'Verbete Enciclopédico: Bioluminescência Marinha',
      genre: 'Verbete de enciclopédia infantil',
      body:
        'Nas regiões mais profundas dos oceanos, a luz do Sol simplesmente não consegue chegar. ' +
        'Nesse ambiente de escuridão absoluta, diversas espécies de peixes, águas-vivas e lulas desenvolveram uma capacidade fascinante: a bioluminescência, que é a produção natural de luz pelo próprio organismo.\n' +
        'Essa luz azulada ou esverdeada cumpre papéis vitais: pode servir para atrair presas, espantar predadores ou enviar sinais silenciosos para outros indivíduos da mesma espécie.',
      sourceNote: 'Verbete didático autoral AlfaMundo (5º ano).',
    },
    questions: [
      {
        id: 'am5-f4-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'No texto, a expressão "papéis VITAIS" significa que a bioluminescência cumpre funções: (SAEB D3)',
        spokenPrompt: 'No texto, a expressão papéis vitais significa que a bioluminescência cumpre funções o quê?',
        adaptedHint: 'Pense na palavra "vida" → "vital".',
        options: [
          'Essenciais para a sobrevivência desses animais.',
          'Feitas de papel colorido no fundo do mar.',
          'Pouco importantes e raras na natureza.',
          'Usadas apenas durante o verão.',
        ],
        expectedAnswer: 'Essenciais para a sobrevivência desses animais.',
        feedback: 'Excelente! Você inferiu o significado de "vitais" pelo contexto (SAEB D3).',
      },
      {
        id: 'am5-f4-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Por que a bioluminescência é especialmente vantajosa nas regiões mais profundas dos oceanos? (SAEB D4)',
        spokenPrompt: 'Por que a bioluminescência é especialmente vantajosa nas regiões mais profundas dos oceanos?',
        adaptedHint: 'Relacione a primeira frase do texto com a definição de bioluminescência.',
        options: [
          'Porque a luz solar não chega até lá, e produzir a própria luz ajuda na caça, defesa e comunicação.',
          'Porque a água no fundo do oceano é muito clara e ensolarada.',
          'Porque os peixes das profundezas não possuem olhos.',
          'Porque os submarinos iluminam todo o fundo do mar o dia inteiro.',
        ],
        expectedAnswer:
          'Porque a luz solar não chega até lá, e produzir a própria luz ajuda na caça, defesa e comunicação.',
        feedback: 'Ótima inferência! Você conectou as pistas dos dois parágrafos (SAEB D4).',
      },
      {
        id: 'am5-f4-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'A palavra "BANCO" tem vários sentidos (polissemia). Em "O peixe nadou até o banco de corais", qual sentido ela assume?',
        spokenPrompt: 'Em o peixe nadou até o banco de corais, qual sentido a palavra banco assume?',
        adaptedHint: 'Pense em um grande agrupamento submerso de corais ou areia.',
        options: [
          'Agrupamento ou elevação submersa no mar.',
          'Móvel de madeira usado para sentar na praça.',
          'Instituição financeira onde se guarda dinheiro.',
          'Assento de passageiros em um ônibus.',
        ],
        expectedAnswer: 'Agrupamento ou elevação submersa no mar.',
        feedback: 'Perfeito! A polissemia mostra como o contexto define o sentido exato da palavra.',
      },
    ],
  },

  {
    missionCode: 'AM-5-F5-M01',
    gradeYear: 5,
    phaseNumber: 5,
    bimester: 2,
    title: 'Ponte das Conjunções e Relações Lógicas',
    subtitle: 'Conjunções (causa, oposição, condição, finalidade) e coesão referencial',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF35LP06', 'EF35LP14', 'EF05LP07', 'EF05LP27', 'EF35LP08'],
    saebCodes: ['D2', 'D8', 'D12'],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am5-f5-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Na frase "Levaremos os guarda-chuvas CASO o tempo feche à tarde", a conjunção "CASO" estabelece uma relação de: (SAEB D12)',
        spokenPrompt: 'Na frase levaremos os guarda-chuvas caso o tempo feche à tarde, a conjunção caso estabelece qual relação?',
        adaptedHint: 'Troque "caso" por "se" — isso indica uma condição.',
        options: ['Condição', 'Oposição', 'Tempo passado', 'Adição'],
        expectedAnswer: 'Condição',
        feedback: 'Acertou! "Caso" e "se" introduzem uma condição (SAEB D12).',
      },
      {
        id: 'am5-f5-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Na frase "Os alunos estudaram os gráficos PARA QUE pudessem explicar os resultados à comunidade", a expressão "PARA QUE" indica: (SAEB D12)',
        spokenPrompt: 'Na frase os alunos estudaram os gráficos para que pudessem explicar os resultados, para que indica o quê?',
        adaptedHint: 'Pergunte: com qual objetivo eles estudaram os gráficos?',
        options: ['Finalidade (objetivo)', 'Oposição', 'Comparação', 'Alternância'],
        expectedAnswer: 'Finalidade (objetivo)',
        feedback: 'Muito bem! "Para que" e "a fim de que" marcam finalidade.',
      },
      {
        id: 'am5-f5-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Leia: "A equipe montou um painel sobre reciclagem. ESSE TRABALHO inspirou outras turmas." A expressão "ESSE TRABALHO" retoma: (SAEB D2)',
        spokenPrompt: 'Na frase esse trabalho inspirou outras turmas, a expressão esse trabalho retoma o quê?',
        adaptedHint: 'O que a equipe acabou de montar na frase anterior?',
        options: [
          'O painel sobre reciclagem montado pela equipe',
          'As outras turmas da escola',
          'Apenas a palavra reciclagem',
          'Um livro da biblioteca',
        ],
        expectedAnswer: 'O painel sobre reciclagem montado pela equipe',
        feedback: 'Excelente! Retomadas pronominais e lexicais garantem continuidade textual (SAEB D2).',
      },
    ],
  },

  {
    missionCode: 'AM-5-F6-M01',
    gradeYear: 5,
    phaseNumber: 6,
    bimester: 2,
    title: 'Laboratório do Humor, Ironia e Pontuação',
    subtitle: 'Efeitos de sentido da pontuação, variação linguística, humor e ironia',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF05LP04', 'EF05LP10', 'EF15LP14', 'EF35LP11', 'EF35LP29'],
    saebCodes: ['D5', 'D10', 'D13', 'D14'],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Anedota: O Cachorro "Ajudante"',
      genre: 'Anedota / Tirinha',
      body:
        'No domingo, tio Marcos decidiu pintar a cerca do quintal de branco e avisou ao sobrinho Pedrinho:\n' +
        '— Olha só, o nosso cãozinho Bolinha hoje está um "verdadeiro anjo"... não latiu nem correu!\n' +
        'Quando tio Marcos se virou para pegar o rolo de tinta, viu Bolinha saindo da lata com as quatro patas brancas, deixando um tapete de carimbos pela varanda inteira!\n' +
        'Pedrinho caiu na gargalhada:\n' +
        '— Uai, tio... parece que o anjinho resolveu virar artista plástico!',
      sourceNote: 'Texto humorístico autoral fictício AlfaMundo.',
    },
    questions: [
      {
        id: 'am5-f6-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'O que gera o efeito de HUMOR nessa anedota? (SAEB D13)',
        spokenPrompt: 'O que gera o efeito de humor nessa anedota?',
        adaptedHint: 'Compare o elogio que o tio acabou de fazer com o que Bolinha aprontou no segundo seguinte.',
        options: [
          'O contraste entre o tio elogiar o cachorro como "anjo" e, logo depois, encontrá-lo sujando a varanda inteira de tinta.',
          'O fato de a cerca do quintal ser pintada na cor branca.',
          'O tio Marcos ter decidido pintar no domingo.',
          'Pedrinho gostar de aulas de pintura na escola.',
        ],
        expectedAnswer:
          'O contraste entre o tio elogiar o cachorro como "anjo" e, logo depois, encontrá-lo sujando a varanda inteira de tinta.',
        feedback: 'Acertou! A quebra de expectativa produz o humor da cena (SAEB D13).',
      },
      {
        id: 'am5-f6-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual efeito de sentido as RETICÊNCIAS (...) produzem na fala "Uai, tio... parece que o anjinho resolveu virar artista plástico!"? (SAEB D14)',
        spokenPrompt: 'Qual efeito de sentido as reticências produzem na fala de Pedrinho?',
        adaptedHint: 'Imagine Pedrinho rindo e fazendo uma pequena pausa bem-humorada antes de completar a brincadeira.',
        options: [
          'Marcam uma pausa de suspense bem-humorado e ironia antes da conclusão engraçada.',
          'Indicam que o texto foi cortado por erro de impressão.',
          'Mostram que Pedrinho esqueceu o nome do tio.',
          'Substituem um ponto de interrogação.',
        ],
        expectedAnswer:
          'Marcam uma pausa de suspense bem-humorado e ironia antes da conclusão engraçada.',
        feedback: 'Perfeito! A pontuação expressiva carrega emoção, ritmo e ironia (SAEB D14).',
      },
      {
        id: 'am5-f6-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'A expressão "Uai, tio..." na fala de Pedrinho é uma marca linguística que revela: (SAEB D10)',
        spokenPrompt: 'A expressão uai, tio na fala de Pedrinho é uma marca linguística que revela o quê?',
        adaptedHint: 'Pense em uma conversa descontraída em família e em uma expressão típica regional.',
        options: [
          'Linguagem informal/familiar com marca regional brasileira (especialmente mineira).',
          'Linguagem científica usada em laboratório.',
          'Linguagem jurídica de um documento oficial.',
          'Um erro grave que impede a compreensão do texto.',
        ],
        expectedAnswer:
          'Linguagem informal/familiar com marca regional brasileira (especialmente mineira).',
        feedback: 'Excelente análise da variação linguística (SAEB D10)!',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 3 — Fases 7, 8 e 9
  // =========================================================================
  {
    missionCode: 'AM-5-F7-M01',
    gradeYear: 5,
    phaseNumber: 7,
    bimester: 3,
    title: 'Observatório de Gráficos e Infográficos',
    subtitle: 'Leitura comparada de dados em gráficos, tabelas e textos multimodais',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF05LP23', 'EF15LP04', 'EF15LP18', 'EF15LP03'],
    saebCodes: ['D1', 'D5', 'D9'],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Infográfico: Empréstimos de Livros na Biblioteca Escolar (1º Semestre)',
      genre: 'Infográfico / Tabela comparativa',
      body:
        'Total de livros emprestados por gênero literário (Pesquisa com 200 estudantes):\n' +
        '• Histórias em Quadrinhos e Tirinhas: 74 empréstimos (37%)\n' +
        '• Contos de Aventura e Mistério: 62 empréstimos (31%)\n' +
        '• Curiosidades Científicas e Enciclopédias: 40 empréstimos (20%)\n' +
        '• Poemas e Cordéis: 24 empréstimos (12%)\n\n' +
        'Nota da bibliotecária: "Depois da oficina de sarau em maio, a procura por Poemas e Cordéis dobrou em comparação a março!"',
      sourceNote: 'Dados fictícios pedagógicos AlfaMundo.',
    },
    questions: [
      {
        id: 'am5-f7-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'De acordo com os dados do infográfico, quais são os DOIS gêneros mais procurados na biblioteca? (SAEB D5)',
        spokenPrompt: 'Quais são os dois gêneros mais procurados na biblioteca?',
        adaptedHint: 'Compare as porcentagens: 37% e 31% lideram a lista.',
        options: [
          'Histórias em Quadrinhos/Tirinhas e Contos de Aventura/Mistério',
          'Poemas/Cordéis e Curiosidades Científicas',
          'Contos de Aventura e Poemas/Cordéis',
          'Todos os gêneros tiveram exatamente o mesmo número de empréstimos',
        ],
        expectedAnswer: 'Histórias em Quadrinhos/Tirinhas e Contos de Aventura/Mistério',
        feedback: 'Muito bem! Juntos, esses dois gêneros representam 68% de todos os empréstimos (SAEB D5).',
      },
      {
        id: 'am5-f7-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual acontecimento provocou o aumento na procura por Poemas e Cordéis segundo a nota da bibliotecária? (SAEB D1)',
        spokenPrompt: 'Qual acontecimento provocou o aumento na procura por Poemas e Cordéis?',
        adaptedHint: 'Releia a última linha do infográfico.',
        options: [
          'A oficina de sarau realizada em maio.',
          'A proibição de emprestar histórias em quadrinhos.',
          'O fechamento da biblioteca em março.',
          'A chegada de computadores novos.',
        ],
        expectedAnswer: 'A oficina de sarau realizada em maio.',
        feedback: 'Perfeito! Você integrou os números da tabela à legenda explicativa.',
      },
    ],
  },

  {
    missionCode: 'AM-5-F8-M01',
    gradeYear: 5,
    phaseNumber: 8,
    bimester: 3,
    title: 'Estação das Fontes: Comparando Dois Textos',
    subtitle: 'Comparação de informações e enfoques sobre um mesmo tema em fontes distintas',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF05LP15', 'EF05LP16', 'EF15LP01', 'EF35LP03'],
    saebCodes: ['D6', 'D9', 'D11', 'D15'],
    estimatedMinutes: 9,
    starsReward: 14,
    baseText: {
      title: 'Dois Olhares sobre as Ciclovias na Cidade',
      genre: 'Comparação de textos (Notícia + Artigo de opinião)',
      body:
        'TEXTO 1 (Notícia Local): A prefeitura inaugurou 8 quilômetros de novas ciclovias ligando três bairros residenciais às escolas públicas da região. Segundo o levantamento da Secretaria de Mobilidade, o uso de bicicletas cresceu 35% nos primeiros 60 dias.\n\n' +
        'TEXTO 2 (Carta de Leitor): A criação das novas ciclovias é uma conquista maravilhosa para a saúde e o meio ambiente. No entanto, considero urgente instalar mais bicicletários seguros e iluminação noturna para que ainda mais moradores se sintam confiantes para pedalar.',
      sourceNote: 'Textos fictícios pedagógicos AlfaMundo.',
    },
    questions: [
      {
        id: 'am5-f8-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Comparando o Texto 1 e o Texto 2, qual é a principal diferença de enfoque entre eles? (SAEB D15)',
        spokenPrompt: 'Qual é a principal diferença de enfoque entre o Texto 1 e o Texto 2?',
        adaptedHint: 'Um apresenta dados objetivos da inauguração; o outro traz a opinião e sugestões de melhoria de um morador.',
        options: [
          'O Texto 1 noticia dados objetivos sobre a inauguração das ciclovias; o Texto 2 expressa opinião favorável e propõe melhorias (bicicletários e iluminação).',
          'O Texto 1 é contra o uso de bicicletas e o Texto 2 proíbe carros na cidade.',
          'Os dois textos falam sobre assuntos completamente diferentes.',
          'O Texto 1 é um poema rimado e o Texto 2 é uma receita.',
        ],
        expectedAnswer:
          'O Texto 1 noticia dados objetivos sobre a inauguração das ciclovias; o Texto 2 expressa opinião favorável e propõe melhorias (bicicletários e iluminação).',
        feedback: 'Brilhante! Comparar diferentes textos sobre o mesmo assunto é o coração do descritor SAEB D15.',
      },
      {
        id: 'am5-f8-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual afirmação representa um FATO comprovável presente no Texto 1? (SAEB D11)',
        spokenPrompt: 'Qual afirmação representa um fato comprovável presente no Texto 1?',
        adaptedHint: 'Procure dados numéricos registrados pela Secretaria de Mobilidade.',
        options: [
          'Foram inaugurados 8 km de ciclovias e o uso de bicicletas cresceu 35% em 60 dias.',
          'A criação das ciclovias é a conquista mais maravilhosa do século.',
          'Todos os moradores preferem pedalar à noite.',
          'Andar de bicicleta é mais divertido do que ler.',
        ],
        expectedAnswer:
          'Foram inaugurados 8 km de ciclovias e o uso de bicicletas cresceu 35% em 60 dias.',
        feedback: 'Perfeito! Você distinguiu com clareza fato (SAEB D11) e opinião.',
      },
    ],
  },

  {
    missionCode: 'AM-5-F9-M01',
    gradeYear: 5,
    phaseNumber: 9,
    bimester: 3,
    title: 'Universo da Leitura Crítica e Regulamentos',
    subtitle: 'Fatos vs. opiniões, argumentação e leitura autônoma de regulamento',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF35LP15', 'EF05LP09', 'EF05LP15', 'EF05LP26'],
    saebCodes: ['D9', 'D11', 'D12', 'D15'],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Regulamento da Olimpíada Escolar de Leitura',
      genre: 'Regulamento / Texto instrucional',
      body:
        'Art. 1º — Podem participar estudantes do 1º ao 5º ano regularmente matriculados na escola.\n' +
        'Art. 2º — Cada equipe deverá apresentar uma leitura dramatizada de até 5 minutos, respeitando o tempo estipulado para que todas as turmas possam se apresentar.\n' +
        'Art. 3º — Não haverá eliminação: todas as equipes receberão certificado de participação e feedback formativo dos professores.',
      sourceNote: 'Regulamento fictício pedagógico AlfaMundo.',
    },
    questions: [
      {
        id: 'am5-f9-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Segundo o Art. 2º, por que cada equipe tem o limite de até 5 minutos para a apresentação? (SAEB D12)',
        spokenPrompt: 'Segundo o artigo segundo, por que cada equipe tem o limite de até cinco minutos?',
        adaptedHint: 'Observe a expressão "para que..." no Art. 2º.',
        options: [
          'Para garantir que todas as turmas tenham tempo de se apresentar.',
          'Porque as histórias mais longas são proibidas na escola.',
          'Para eliminar as equipes que falarem devagar.',
          'Porque os professores não querem assistir às peças.',
        ],
        expectedAnswer: 'Para garantir que todas as turmas tenham tempo de se apresentar.',
        feedback: 'Muito bem! Você identificou a finalidade da regra no regulamento.',
      },
      {
        id: 'am5-f9-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual característica do Art. 3º mostra que o evento tem caráter educativo e acolhedor?',
        spokenPrompt: 'Qual característica do artigo terceiro mostra que o evento tem caráter educativo e acolhedor?',
        adaptedHint: 'Releia o que acontece com todas as equipes ao final.',
        options: [
          'Não há eliminação e todas as equipes recebem certificado e feedback formativo.',
          'Apenas uma equipe ganha prêmio e as outras saem da sala.',
          'A participação é proibida para turmas do 1º ano.',
          'Ninguém pode ler em voz alta durante o evento.',
        ],
        expectedAnswer:
          'Não há eliminação e todas as equipes recebem certificado e feedback formativo.',
        feedback: 'Excelente leitura crítica!',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 4 — Fases 10, 11 e 12 (com Simulados SAEB 5º Ano)
  // =========================================================================
  {
    missionCode: 'AM-5-F10-M01',
    gradeYear: 5,
    phaseNumber: 10,
    bimester: 4,
    title: 'Clube das Narrativas: Conflito e Sentidos',
    subtitle: 'Conflito gerador, causa/consequência, foco narrativo e recursos expressivos',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF35LP21', 'EF35LP26', 'EF35LP29', 'EF35LP31', 'EF05LP04', 'EF15LP16'],
    saebCodes: ['D4', 'D7', 'D8', 'D14'],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'A Carta na Garrafa de Vidro',
      genre: 'Conto literário',
      body:
        'Enquanto caminhava pela praia deserta após a ressaca do mar, Mateus tropeçou em uma garrafa de vidro verde meio enterrada na areia. ' +
        'Dentro dela havia um bilhete enrolado com barbante azul. O coração do menino bateu acelerado: "Será um mapa do tesouro?"\n' +
        'Ao desenrolar o papel, descobriu um poema escrito por uma turma de escola de uma ilha vizinha, pedindo que quem encontrasse a mensagem escrevesse de volta contando sobre sua cidade. ' +
        'Naquela mesma semana, Mateus levou a garrafa à sala de aula e toda a turma enviou uma carta-resposta cheia de desenhos e histórias.',
      sourceNote: 'Conto autoral fictício AlfaMundo.',
    },
    questions: [
      {
        id: 'am5-f10-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual acontecimento dá origem ao enredo (conflito gerador) dessa narrativa? (SAEB D7)',
        spokenPrompt: 'Qual acontecimento dá origem ao enredo dessa narrativa?',
        adaptedHint: 'O que aconteceu logo no início que desencadeou toda a história?',
        options: [
          'Mateus encontrar uma garrafa de vidro com um bilhete dentro na areia da praia.',
          'A turma desenhar mapas no caderno de geografia.',
          'O mar ficar calmo durante o inverno.',
          'Mateus perder o barbante azul em casa.',
        ],
        expectedAnswer:
          'Mateus encontrar uma garrafa de vidro com um bilhete dentro na areia da praia.',
        feedback: 'Perfeito! Você identificou o conflito gerador da narrativa (SAEB D7).',
      },
      {
        id: 'am5-f10-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual foi a CONSEQUÊNCIA de Mateus levar a garrafa e o poema para a sala de aula? (SAEB D8)',
        spokenPrompt: 'Qual foi a consequência de Mateus levar a garrafa para a sala de aula?',
        adaptedHint: 'Releia a última frase do conto.',
        options: [
          'Toda a turma enviou uma carta-resposta com desenhos e histórias para a escola da ilha vizinha.',
          'A professora jogou a garrafa no lixo reciclável sem ler.',
          'Os colegas decidiram nunca mais ir à praia.',
          'Mateus guardou o bilhete em segredo para sempre.',
        ],
        expectedAnswer:
          'Toda a turma enviou uma carta-resposta com desenhos e histórias para a escola da ilha vizinha.',
        feedback: 'Excelente reconhecimento de causa e consequência (SAEB D8)!',
      },
    ],
  },

  {
    missionCode: 'AM-5-F11-M01',
    gradeYear: 5,
    phaseNumber: 11,
    bimester: 4,
    title: 'Oficina de Produção e Revisão Autoral (5º Ano)',
    subtitle: 'Produção em parágrafos coesos com articuladores, revisão gramatical e edição final',
    activityType: 'producao_revisao',
    bnccCodes: ['EF15LP05', 'EF15LP06', 'EF15LP07', 'EF35LP08', 'EF35LP09', 'EF05LP26', 'EF05LP27'],
    saebCodes: ['D2', 'D12', 'D14'],
    estimatedMinutes: 12,
    starsReward: 15,
    questions: [
      {
        id: 'am5-f11-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Antes de escrever, qual opção usa corretamente o ponto e vírgula (;) ou conjunção para dar coesão ao período?',
        spokenPrompt: 'Qual opção apresenta melhor coesão e pontuação?',
        adaptedHint: 'Observe a relação de oposição entre ler pouco e descobrir um bom livro.',
        options: [
          'No começo, Lucas achava que não gostava de ler; contudo, depois de conhecer histórias de mistério, tornou-se um leitor apaixonado.',
          'No começo Lucas achava que não gostava de ler e e e depois conheceu mistério.',
          'No começo, Lucas achava que não gostava de ler porque tornou-se apaixonado.',
          'Lucas achava ler mistério apaixonado contudo.',
        ],
        expectedAnswer:
          'No começo, Lucas achava que não gostava de ler; contudo, depois de conhecer histórias de mistério, tornou-se um leitor apaixonado.',
        feedback: 'Excelente! O uso de "; contudo," conecta a mudança de ideia com elegância e precisão.',
      },
      {
        id: 'am5-f11-m01-q2',
        kind: 'producao_guiada',
        prompt:
          'Escreva um pequeno artigo de opinião (3 parágrafos) respondendo à pergunta: "Por que incentivar a leitura na escola e na família transforma o nosso olhar sobre o mundo?". Apresente sua ideia principal, dois argumentos e uma conclusão!',
        spokenPrompt:
          'Escreva um pequeno artigo de opinião em três parágrafos explicando por que incentivar a leitura na escola e na família transforma o nosso olhar sobre o mundo.',
        adaptedHint:
          'Parágrafo 1: sua opinião inicial. Parágrafo 2: use conectivos como "Além disso", "Porque", "Por exemplo" para defender sua ideia. Parágrafo 3: conclua com "Portanto,".',
        writingChecklist: [
          'Organizei o texto em 3 parágrafos claros (introdução, argumentos e conclusão).',
          'Usei conjunções e articuladores (porque, além disso, contudo, portanto).',
          'Revisei tempos verbais, concordância, ortografia e acentuação gráfica.',
          'Empreguei pontuação variada (vírgula, ponto final, aspas ou dois-pontos) com clareza.',
        ],
        feedback: 'Parabéns, Mestre da Escrita! Seu artigo de opinião foi salvo para leitura e devolutiva da professora!',
      },
    ],
  },

  {
    missionCode: 'AM-5-F12-M01',
    gradeYear: 5,
    phaseNumber: 12,
    bimester: 4,
    title: 'Simulado SAEB 5º Ano – Bloco 1 (Narrativa, Coesão e Humor)',
    subtitle: 'Simulado pedagógico alinhado aos descritores D1, D2, D3, D4, D6, D7, D8, D13 e D14',
    activityType: 'sondagem_formativa',
    bnccCodes: ['EF35LP01', 'EF35LP03', 'EF35LP04', 'EF35LP06', 'EF05LP05', 'EF05LP06', 'EF05LP26'],
    saebCodes: ['D1', 'D2', 'D3', 'D4', 'D6', 'D7', 'D8', 'D13', 'D14'],
    estimatedMinutes: 12,
    starsReward: 18,
    baseText: {
      title: 'Crônica: O Despertador Preguiçoso',
      genre: 'Crônica humorística',
      body:
        'Para não se atrasar no primeiro dia de aula do 5º ano, Henrique ajustou o despertador para as seis horas em ponto e colocou-o bem longe da cama. ' +
        '"Assim, serei obrigado a levantar para desligá-lo!", pensou, muito orgulhoso de sua estratégia infalível.\n' +
        'Na manhã seguinte, o aparelho tocou alto: TRIIIIM! Henrique saltou das cobertas, atravessou o quarto com os olhos semicerrados, desligou o alarme e... voltou correndo para debaixo do edredom só por "cinco minutinhos".\n' +
        'Por sorte, sua mãe bateu à porta minutos depois rindo: "Acorda, campeão! Seu plano genial quase venceu você!"',
      sourceNote: 'Crônica autoral fictícia AlfaMundo (Simulado SAEB 5º ano).',
    },
    questions: [
      {
        id: 'am5-f12-m01-q1',
        kind: 'multipla_escolha',
        prompt: '[SAEB D1] Para qual horário Henrique ajustou o despertador?',
        spokenPrompt: 'Para qual horário Henrique ajustou o despertador?',
        adaptedHint: 'Localize a informação na primeira frase do texto.',
        options: ['Seis horas em ponto', 'Sete horas e meia', 'Cinco horas da manhã', 'Oito horas em ponto'],
        expectedAnswer: 'Seis horas em ponto',
        feedback: 'Acertou! Informação explícita localizada com segurança (SAEB D1).',
      },
      {
        id: 'am5-f12-m01-q2',
        kind: 'multipla_escolha',
        prompt: '[SAEB D2] No trecho "colocou-O bem longe da cama", o pronome "O" substitui qual palavra?',
        spokenPrompt: 'No trecho colocou-o bem longe da cama, o pronome o substitui qual palavra?',
        adaptedHint: 'O que Henrique colocou bem longe da cama?',
        options: ['O despertador', 'O edredom', 'O primeiro dia de aula', 'O quarto'],
        expectedAnswer: 'O despertador',
        feedback: 'Perfeito! Coesão referencial identificada corretamente (SAEB D2).',
      },
      {
        id: 'am5-f12-m01-q3',
        kind: 'multipla_escolha',
        prompt: '[SAEB D3] No texto, a expressão "estratégia INFALÍVEL" significa um plano que:',
        spokenPrompt: 'No texto, a expressão estratégia infalível significa um plano que o quê?',
        adaptedHint: 'Pense no prefixo IN- (não) + falível (falha).',
        options: [
          'Não poderia falhar de jeito nenhum.',
          'Já estava quebrado desde o começo.',
          'Fazia muito barulho na cozinha.',
          'Só funcionava aos domingos.',
        ],
        expectedAnswer: 'Não poderia falhar de jeito nenhum.',
        feedback: 'Muito bem! Você deduziu o significado pelo contexto e pela formação da palavra (SAEB D3).',
      },
      {
        id: 'am5-f12-m01-q4',
        kind: 'multipla_escolha',
        prompt: '[SAEB D13 / D14] Na frase da mãe "Seu plano genial quase venceu você!", há um tom de humor e ironia porque:',
        spokenPrompt: 'Por que a frase da mãe traz um tom de humor e ironia?',
        adaptedHint: 'O plano "infalível" de Henrique realmente o manteve acordado?',
        options: [
          'Mesmo colocando o despertador longe, Henrique voltou para a cama — logo o plano "genial" quase falhou.',
          'O despertador nunca chegou a tocar.',
          'Henrique não tinha aula naquele dia.',
          'A mãe também dormiu até meio-dia.',
        ],
        expectedAnswer:
          'Mesmo colocando o despertador longe, Henrique voltou para a cama — logo o plano "genial" quase falhou.',
        feedback: 'Brilhante! Você interpretou ironia, humor e efeitos de sentido com maestria (SAEB D13/D14).',
      },
    ],
  },

  {
    missionCode: 'AM-5-F12-M02',
    gradeYear: 5,
    phaseNumber: 12,
    bimester: 4,
    title: 'Simulado SAEB 5º Ano – Bloco 2 (Leitura Crítica e Comparação)',
    subtitle: 'Simulado pedagógico alinhado aos descritores D5, D9, D10, D11, D12 e D15',
    activityType: 'sondagem_formativa',
    bnccCodes: ['EF35LP01', 'EF35LP03', 'EF35LP04', 'EF35LP06', 'EF05LP05', 'EF05LP06', 'EF05LP26'],
    saebCodes: ['D5', 'D9', 'D10', 'D11', 'D12', 'D15'],
    estimatedMinutes: 12,
    starsReward: 18,
    baseText: {
      title: 'Campanha da Água: Dois Textos em Diálogo',
      genre: 'Campanha educativa + Depoimento',
      body:
        'TEXTO A (Cartaz Educativo): "FECHE A TORNEIRA AO ESCOVAR OS DENTES! Uma torneira aberta por 5 minutos desperdiça até 12 litros de água potável. Pequenas atitudes preservam o futuro de todos."\n\n' +
        'TEXTO B (Depoimento de Estudante): "Aqui em casa a gente começou a juntar a água da chuva num tambor tampado pra lavar o quintal. Eu acho que se cada família fizer sua parte, nunca vai faltar água limpa no nosso bairro!"',
      sourceNote: 'Textos fictícios pedagógicos AlfaMundo (Simulado SAEB 5º ano).',
    },
    questions: [
      {
        id: 'am5-f12-m02-q1',
        kind: 'multipla_escolha',
        prompt: '[SAEB D9] Qual é a finalidade principal do Texto A (Cartaz Educativo)?',
        spokenPrompt: 'Qual é a finalidade principal do Texto A?',
        adaptedHint: 'Observe o verbo no imperativo "FECHE" e o dado sobre desperdício.',
        options: [
          'Conscientizar o leitor a economizar água potável no dia a dia.',
          'Ensinar a fabricar escovas de dentes ecológicas.',
          'Anunciar a venda de torneiras em uma loja.',
          'Contar a história de um rio antigo.',
        ],
        expectedAnswer: 'Conscientizar o leitor a economizar água potável no dia a dia.',
        feedback: 'Perfeito! Finalidade de campanha educativa identificada (SAEB D9).',
      },
      {
        id: 'am5-f12-m02-q2',
        kind: 'multipla_escolha',
        prompt: '[SAEB D10] No Texto B, as expressões "a gente começou" e "pra lavar" indicam que o falante usa:',
        spokenPrompt: 'No Texto B, as expressões a gente começou e pra lavar indicam qual registro de linguagem?',
        adaptedHint: 'É um depoimento oral espontâneo de um estudante sobre sua casa.',
        options: [
          'Linguagem coloquial/informal, comum na fala cotidiana.',
          'Linguagem técnica de manual de engenharia.',
          'Linguagem poética em versos metrificados.',
          'Linguagem estrangeira traduzida.',
        ],
        expectedAnswer: 'Linguagem coloquial/informal, comum na fala cotidiana.',
        feedback: 'Excelente percepção de variação linguística (SAEB D10)!',
      },
      {
        id: 'am5-f12-m02-q3',
        kind: 'multipla_escolha',
        prompt: '[SAEB D11 / D12] No Texto B, a frase "Eu acho que SE cada família fizer sua parte, nunca vai faltar água limpa" expressa:',
        spokenPrompt: 'O que expressa a frase eu acho que se cada família fizer sua parte, nunca vai faltar água limpa?',
        adaptedHint: '"Eu acho que" indica opinião, e "se" introduz uma condição.',
        options: [
          'Uma opinião acompanhada de uma relação de condição ("se").',
          'Um dado estatístico medido em litros.',
          'Uma ordem proibindo o uso de água da chuva.',
          'Uma relação de oposição entre duas frases.',
        ],
        expectedAnswer: 'Uma opinião acompanhada de uma relação de condição ("se").',
        feedback: 'Show! Você combinou distinção fato/opinião (D11) e valor da conjunção (D12)!',
      },
      {
        id: 'am5-f12-m02-q4',
        kind: 'multipla_escolha',
        prompt: '[SAEB D15] O que o Texto A e o Texto B têm em comum?',
        spokenPrompt: 'O que o Texto A e o Texto B têm em comum?',
        adaptedHint: 'Observe o tema central defendido nos dois textos.',
        options: [
          'Ambos tratam da importância de adotar hábitos práticos para economizar e preservar a água.',
          'Ambos apresentam exatamente os mesmos dados numéricos de litros gastos.',
          'Ambos são escritos em linguagem estritamente científica.',
          'Ambos falam sobre o consumo de energia elétrica.',
        ],
        expectedAnswer:
          'Ambos tratam da importância de adotar hábitos práticos para economizar e preservar a água.',
        feedback: 'Parabéns, Mestre da Leitura! Você completou o Simulado SAEB e a Trilha do 5º Ano!',
      },
    ],
  },
  ...GRADE_5_EXTRA_MISSIONS,
];
