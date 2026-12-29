import type { MultiYearMission } from '../../types/alfamundo';
import { GRADE_3_EXTRA_MISSIONS } from './grade3ExtraMissions';

/**
 * Banco pedagógico oficial da Trilha do 3º Ano – Aventura da fluência.
 * Autoria pedagógica: Professora Kátia Valeria Rocha.
 * Todos os códigos BNCC seguem estritamente src/data/catalogo_bncc_saeb_alfamundo.json.
 */
export const GRADE_3_MISSIONS: MultiYearMission[] = [
  // =========================================================================
  // BIMESTRE 1 — Fases 1, 2 e 3
  // =========================================================================
  {
    missionCode: 'AM-3-F1-M01',
    gradeYear: 3,
    phaseNumber: 1,
    bimester: 1,
    title: 'Sondagem do Portal da Recomposição',
    subtitle: 'Diagnóstico acolhedor de decodificação, sílabas complexas e segmentação',
    activityType: 'sondagem_formativa',
    bnccCodes: ['EF12LP01', 'EF02LP03', 'EF02LP04', 'EF02LP08'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am3-f1-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual palavra está escrita corretamente com sílabas complexas (encontro consonantal)?',
        spokenPrompt: 'Qual palavra está escrita corretamente com encontro consonantal?',
        adaptedHint: 'Leia em voz alta cada opção devagar: PR-A-T-E-L-E-I-R-A.',
        options: ['PRATELEIRA', 'PATELEIRA', 'PRATELERA', 'PARTELEIRA'],
        expectedAnswer: 'PRATELEIRA',
        feedback: 'Muito bem! PRATELEIRA mantém o encontro consonantal PR e o ditongo EI.',
      },
      {
        id: 'am3-f1-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Escolha a frase com segmentação convencional correta entre todas as palavras:',
        spokenPrompt: 'Escolha a frase com segmentação convencional correta entre todas as palavras.',
        adaptedHint: 'Observe se nenhuma palavra ficou grudada ou cortada ao meio.',
        options: [
          'Os exploradores encontraram um mapa antigo.',
          'Osexploradores encontraram um mapa antigo.',
          'Os exploradores encontra ram um mapa antigo.',
          'Os exploradores encontraram ummapa antigo.',
        ],
        expectedAnswer: 'Os exploradores encontraram um mapa antigo.',
        feedback: 'Excelente! Todas as 6 palavras estão separadas corretamente.',
      },
      {
        id: 'am3-f1-m01-q3',
        kind: 'ditado',
        prompt: 'Ouça a Lumi e escreva a palavra com atenção aos sons de F/V e nasalização:',
        spokenPrompt: 'Aventura. Escreva a palavra: aventura.',
        adaptedHint: 'Separe em sílabas: A - VEN - TU - RA.',
        options: ['aventura', 'afentura', 'avetura', 'avemttura'],
        expectedAnswer: 'aventura',
        feedback: 'Ótimo começo no 3º ano! AVENTURA se escreve com V e N antes do T.',
      },
      {
        id: 'am3-f1-m01-q4',
        kind: 'ordenacao',
        prompt: 'Ordene as palavras para reconstruir a mensagem de boas-vindas do portal:',
        spokenPrompt: 'Ordene as palavras para reconstruir a mensagem de boas-vindas do portal.',
        adaptedHint: 'Comece por "Cada" e termine com "caminhos.".',
        orderTokens: ['novos', 'Cada', 'abre', 'livro', 'caminhos.'],
        expectedAnswer: 'Cada livro abre novos caminhos.',
        feedback: 'Lindo! "Cada livro abre novos caminhos." — estamos prontos para a jornada!',
      },
    ],
  },

  {
    missionCode: 'AM-3-F2-M01',
    gradeYear: 3,
    phaseNumber: 2,
    bimester: 1,
    title: 'Ditado Mágico do Reino da Ortografia',
    subtitle: 'Regularidades contextuais (C/QU, G/GU, R/RR, S/SS) e dígrafos LH, NH e CH',
    activityType: 'ditado_magico',
    bnccCodes: ['EF03LP01', 'EF03LP02', 'EF03LP03', 'EF35LP13'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am3-f2-m01-q1',
        kind: 'ditado',
        prompt: 'Ouça a palavra com R forte entre vogais (RR) e escreva:',
        spokenPrompt: 'Cachorro. Escreva a palavra: cachorro.',
        adaptedHint: 'Tem CH no meio e dois Rs (RR) no final.',
        options: ['cachorro', 'cachoro', 'caxorro', 'caxoro'],
        expectedAnswer: 'cachorro',
        feedback: 'Acertou! Entre vogais, o som forte do R precisa de RR: CACHORRO.',
      },
      {
        id: 'am3-f2-m01-q2',
        kind: 'ditado',
        prompt: 'Ouça a palavra com o dígrafo LH e escreva:',
        spokenPrompt: 'Coelho. Escreva a palavra: coelho.',
        adaptedHint: 'Termina com LHO: CO - E - LHO.',
        options: ['coelho', 'coelio', 'coeho', 'cuelho'],
        expectedAnswer: 'coelho',
        feedback: 'Perfeito! O dígrafo LH representa um único som em COELHO.',
      },
      {
        id: 'am3-f2-m01-q3',
        kind: 'ditado',
        prompt: 'Ouça a palavra com QU antes da vogal E e escreva:',
        spokenPrompt: 'Pequeno. Escreva a palavra: pequeno.',
        adaptedHint: 'Usamos QU antes de E e I: PE - QUE - NO.',
        options: ['pequeno', 'pekeno', 'peceno', 'peqeno'],
        expectedAnswer: 'pequeno',
        feedback: 'Muito bem! Antes de E e I, o som /k/ é escrito com QU: PEQUENO.',
      },
      {
        id: 'am3-f2-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Qual dupla de palavras usa corretamente o dígrafo NH e o SS entre vogais?',
        spokenPrompt: 'Qual dupla de palavras usa corretamente o dígrafo N H e o S S entre vogais?',
        adaptedHint: 'Lembre que S sozinho entre vogais tem som de Z (como em casa).',
        options: [
          'PASSARINHO e PÊSSEGO',
          'PASARINHO e PÊSEGO',
          'PASSARINIO e PÊSSEGO',
          'PAÇARINHO e PÊSSEGO',
        ],
        expectedAnswer: 'PASSARINHO e PÊSSEGO',
        feedback: 'Brilhante! SS entre vogais garante o som de /s/, e NH completa PASSARINHO.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F3-M01',
    gradeYear: 3,
    phaseNumber: 3,
    bimester: 1,
    title: 'Torre das Sílabas, Tonicidade e Acentos',
    subtitle: 'Classificação silábica, sílaba tônica, acentuação de oxítonas e uso do dicionário',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF03LP04', 'EF03LP05', 'EF03LP06', 'EF03LP10', 'EF35LP12'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am3-f3-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Quantas sílabas tem a palavra "BIBLIOTECA" e qual é sua classificação?',
        spokenPrompt: 'Quantas sílabas tem a palavra biblioteca e qual é sua classificação?',
        adaptedHint: 'Conte as sílabas: BI - BLI - O - TE - CA (5 sílabas).',
        options: [
          'Polissílaba (4 ou mais sílabas)',
          'Trissílaba (3 sílabas)',
          'Dissílaba (2 sílabas)',
          'Monossílaba (1 sílaba)',
        ],
        expectedAnswer: 'Polissílaba (4 ou mais sílabas)',
        feedback: 'Isso mesmo! Palavras com 4 ou mais sílabas são polissílabas.',
      },
      {
        id: 'am3-f3-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual é a sílaba tônica (a mais forte) da palavra "CADERNO"?',
        spokenPrompt: 'Qual é a sílaba tônica da palavra caderno?',
        adaptedHint: 'Chame a palavra bem alto: ca-DER-no!',
        options: ['DER', 'CA', 'NO', 'DE'],
        expectedAnswer: 'DER',
        feedback: 'Muito bem! DER é a sílaba pronunciada com mais força em CADERNO.',
      },
      {
        id: 'am3-f3-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual grupo traz apenas monossílabos tônicos e oxítonas acentuados corretamente?',
        spokenPrompt: 'Qual grupo traz apenas monossílabos tônicos e oxítonas acentuados corretamente?',
        adaptedHint: 'Verifique os acentos agudo (´) e circunflexo (^) em palavras como café, pé e você.',
        options: [
          'PÉ, CAFÉ, VOCÊ e SOFÁ',
          'PE, CAFE, VOCE e SOFA',
          'PÊ, CAFÊ, VOCÉ e SOFÂ',
          'PÉ, CÁFE, VÔCE e SÓFA',
        ],
        expectedAnswer: 'PÉ, CAFÉ, VOCÊ e SOFÁ',
        feedback: 'Acertou! O acento agudo marca som aberto (PÉ, CAFÉ, SOFÁ) e o circunflexo marca som fechado (VOCÊ).',
      },
      {
        id: 'am3-f3-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Em um dicionário organizado em ordem alfabética, qual palavra aparece PRIMEIRO?',
        spokenPrompt: 'Em um dicionário organizado em ordem alfabética, qual palavra aparece primeiro?',
        adaptedHint: 'Todas começam com C e A — compare a TERCEIRA letra!',
        options: ['CABANA', 'CADERNO', 'CANETA', 'CASA'],
        expectedAnswer: 'CABANA',
        feedback: 'Perfeito! Como todas começam com CA, olhamos a 3ª letra: B vem antes de D, N e S.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 2 — Fases 4, 5 e 6
  // =========================================================================
  {
    missionCode: 'AM-3-F4-M01',
    gradeYear: 3,
    phaseNumber: 4,
    bimester: 2,
    title: 'Diálogos na Ponte da Fluência',
    subtitle: 'Leitura expressiva com respeito à pontuação de diálogos e compreensão global',
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01', 'EF03LP07', 'EF15LP09', 'EF15LP16'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 14,
    questions: [
      {
        id: 'am3-f4-m01-q1',
        kind: 'fluencia_leitura',
        prompt:
          'Leia o diálogo abaixo em voz alta, mudando a entonação nas falas das personagens (observe os dois-pontos, o travessão, a pergunta e a exclamação):',
        spokenPrompt:
          'Clique em iniciar leitura e dê vida ao diálogo, respeitando as pausas e a entonação de cada personagem.',
        adaptedHint: 'Faça uma pequena pausa nos dois-pontos (:) e mude a voz quando aparecer o travessão (—).',
        readingPassage:
          'Na beira da ponte de madeira, Lucas olhou para o rio brilhante e perguntou:\n' +
          '— Helena, você está ouvindo esse som perto das pedras?\n' +
          'Helena encostou a mão no ouvido, sorriu e respondeu baixinho:\n' +
          '— Claro que sim! É uma família de bem-te-vis cantando nos galhos!\n' +
          'Os dois amigos ficaram em silêncio por um instante. Que música maravilhosa a natureza oferecia naquela manhã!',
        feedback: 'Excelente leitura expressiva! Agora responda às questões sobre o texto e sua pontuação.',
      },
      {
        id: 'am3-f4-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'No texto lido, para que serve o travessão (—) no início de algumas linhas?',
        spokenPrompt: 'No texto lido, para que serve o travessão no início de algumas linhas?',
        adaptedHint: 'Observe o que vem logo depois do travessão.',
        options: [
          'Indicar o início da fala de um personagem no diálogo.',
          'Separar sílabas de uma palavra grande.',
          'Mostrar que o texto acabou.',
          'Substituir o título da história.',
        ],
        expectedAnswer: 'Indicar o início da fala de um personagem no diálogo.',
        feedback: 'Muito bem! Dois-pontos anunciam a fala e o travessão marca quando o personagem começa a falar.',
      },
      {
        id: 'am3-f4-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'O que Lucas e Helena ouviram perto das pedras do rio?',
        spokenPrompt: 'O que Lucas e Helena ouviram perto das pedras do rio?',
        adaptedHint: 'Lembre-se da resposta de Helena.',
        options: [
          'Uma família de bem-te-vis cantando nos galhos',
          'Um barco a motor passando na ponte',
          'O apito de um trem distante',
          'A chuva caindo sobre a madeira',
        ],
        expectedAnswer: 'Uma família de bem-te-vis cantando nos galhos',
        feedback: 'Parabéns! Você leu com expressividade e compreendeu toda a cena.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F5-M01',
    gradeYear: 3,
    phaseNumber: 5,
    bimester: 2,
    title: 'A Bússola do Avô Bento',
    subtitle: 'Informações explícitas, inferências, sentido contextual e ideia central',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP03', 'EF35LP03', 'EF35LP04', 'EF35LP05'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'A Bússola do Avô Bento',
      genre: 'Conto curto',
      body:
        'Todo domingo, o avô Bento mostrava a Davi uma pequena bússola de metal que guardava numa caixa de madeira. ' +
        'A agulha brilhante tremia um pouco, mas sempre voltava a apontar para o norte.\n' +
        '— Com ela, eu nunca perdia o rumo nas trilhas da serra — contava o avô com orgulho.\n' +
        'Um dia, Davi perguntou se a bússola também funcionava na cidade. O avô riu e explicou que a agulha não depende das árvores nem das ruas, mas da força magnética da própria Terra. ' +
        'Naquela tarde, Davi desenhou um mapa do bairro inteiro usando a bússola para marcar onde o sol nascia.',
      sourceNote: 'Conto autoral fictício AlfaMundo (3º ano).',
    },
    questions: [
      {
        id: 'am3-f5-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual é a ideia central dessa história?',
        spokenPrompt: 'Qual é a ideia central dessa história?',
        adaptedHint: 'Pense no objeto que une o avô e o neto durante todo o texto.',
        options: [
          'A descoberta de Davi sobre como funciona a bússola do avô Bento e como usá-la para se orientar.',
          'A compra de uma caixa de madeira nova na loja do bairro.',
          'Uma viagem de avião que Davi fez sozinho.',
          'O dia em que o avô Bento perdeu sua bússola na serra.',
        ],
        expectedAnswer:
          'A descoberta de Davi sobre como funciona a bússola do avô Bento e como usá-la para se orientar.',
        feedback: 'Perfeito! Você captou a ideia global do conto.',
      },
      {
        id: 'am3-f5-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Na frase "eu nunca perdia o RUMO nas trilhas da serra", a palavra RUMO significa:',
        spokenPrompt: 'Na frase eu nunca perdia o rumo nas trilhas da serra, o que significa a palavra rumo?',
        adaptedHint: 'Troque "rumo" pelas opções e veja qual mantém o mesmo sentido.',
        options: ['Direção / caminho certo', 'Mochila pesada', 'Chapéu de palha', 'Horário do almoço'],
        expectedAnswer: 'Direção / caminho certo',
        feedback: 'Excelente! Você deduziu o significado da palavra pelo contexto.',
      },
      {
        id: 'am3-f5-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Ao desenhar o mapa do bairro inteiro naquela tarde, percebemos que Davi ficou:',
        spokenPrompt: 'Ao desenhar o mapa do bairro inteiro naquela tarde, o que percebemos sobre Davi?',
        adaptedHint: 'Essa informação é implícita: observe a atitude entusiasmada de Davi.',
        options: [
          'Curioso e empolgado em colocar em prática o que aprendeu com o avô.',
          'Triste porque a bússola não funcionava na cidade.',
          'Com medo de sair de casa no domingo.',
          'Entediado com as histórias do avô Bento.',
        ],
        expectedAnswer: 'Curioso e empolgado em colocar em prática o que aprendeu com o avô.',
        feedback: 'Ótima inferência! A atitude de Davi revela entusiasmo e curiosidade científica.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F6-M01',
    gradeYear: 3,
    phaseNumber: 6,
    bimester: 2,
    title: 'Laboratório das Classes de Palavras',
    subtitle: 'Substantivos, verbos, adjetivos, sufixos e retomada por pronomes',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF03LP07', 'EF03LP08', 'EF03LP09', 'EF03LP10', 'EF35LP14'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am3-f6-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Na frase "O cachorro VELOZ correu pelo parque", qual é a função da palavra "VELOZ"?',
        spokenPrompt: 'Na frase o cachorro veloz correu pelo parque, qual é a função da palavra veloz?',
        adaptedHint: 'A palavra "veloz" dá uma característica ao cachorro.',
        options: [
          'Adjetivo (caracteriza o substantivo cachorro)',
          'Verbo (indica uma ação)',
          'Substantivo (dá nome a um lugar)',
          'Pronome (substitui um nome)',
        ],
        expectedAnswer: 'Adjetivo (caracteriza o substantivo cachorro)',
        feedback: 'Muito bem! Adjetivos atribuem qualidades ou características aos substantivos.',
      },
      {
        id: 'am3-f6-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual palavra da frase "As crianças ESCREVERAM cartas coloridas" é o VERBO (indica a ação)?',
        spokenPrompt: 'Qual palavra da frase as crianças escreveram cartas coloridas é o verbo?',
        adaptedHint: 'Pergunte: o que as crianças fizeram?',
        options: ['ESCREVERAM', 'CRIANÇAS', 'CARTAS', 'COLORIDAS'],
        expectedAnswer: 'ESCREVERAM',
        feedback: 'Acertou! ESCREVERAM indica a ação realizada pelas crianças.',
      },
      {
        id: 'am3-f6-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Leia: "Marina emprestou o caderno para Pedro. ELA pediu que ELE cuidasse bem das páginas." A quem se refere "ELE"?',
        spokenPrompt: 'Marina emprestou o caderno para Pedro. Ela pediu que ele cuidasse bem das páginas. A quem se refere ele?',
        adaptedHint: 'Quem recebeu o caderno emprestado?',
        options: ['Pedro', 'Marina', 'O caderno', 'As páginas'],
        expectedAnswer: 'Pedro',
        feedback: 'Perfeito! Os pronomes ELA (Marina) e ELE (Pedro) evitam repetições e conectam as frases.',
      },
      {
        id: 'am3-f6-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Qual palavra deriva de "FLOR" usando um sufixo produtivo para nomear o lugar onde se vendem flores?',
        spokenPrompt: 'Qual palavra deriva de flor para nomear o lugar onde se vendem flores?',
        adaptedHint: 'Pense em pão → padaria, livro → livraria, flor → ...',
        options: ['FLORICULTURA', 'FLORESTA', 'FLORIDO', 'FLORESCER'],
        expectedAnswer: 'FLORICULTURA',
        feedback: 'Show! Conhecer famílias de palavras amplia nosso vocabulário e ajuda na ortografia.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 3 — Fases 7, 8 e 9
  // =========================================================================
  {
    missionCode: 'AM-3-F7-M01',
    gradeYear: 3,
    phaseNumber: 7,
    bimester: 3,
    title: 'Regras da Amarelinha das Palavras',
    subtitle: 'Leitura autônoma e estrutura de textos instrucionais (regras de jogos)',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF03LP11', 'EF15LP01', 'EF15LP02', 'EF15LP03'],
    saebCodes: [],
    estimatedMinutes: 7,
    starsReward: 10,
    baseText: {
      title: 'Regra do Jogo: Amarelinha das Palavras',
      genre: 'Texto instrucional (Regra de jogo)',
      body:
        'Materiais necessários:\n' +
        '- Giz colorido para riscar o chão do pátio;\n' +
        '- Uma pedrinha lisa para cada jogador.\n\n' +
        'Como jogar:\n' +
        '1. Desenhe 10 casas numeradas no chão e escreva uma letra do alfabeto em cada casa.\n' +
        '2. Jogue a pedrinha na casa número 1 sem pisar na linha.\n' +
        '3. Pule com um pé só nas casas individuais e com os dois pés nas casas duplas, pulando a casa onde está a pedrinha.\n' +
        '4. Ao chegar ao "Céu", diga em voz alta uma palavra que comece com a letra da casa da pedrinha antes de voltar!',
      sourceNote: 'Regra de jogo autoral AlfaMundo.',
    },
    questions: [
      {
        id: 'am3-f7-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Para que serve esse texto instrucional?',
        spokenPrompt: 'Para que serve esse texto instrucional?',
        adaptedHint: 'Veja as duas partes: "Materiais necessários" e "Como jogar".',
        options: [
          'Ensinar passo a passo como preparar e brincar de Amarelinha das Palavras.',
          'Noticiar um campeonato internacional de amarelinha.',
          'Contar a história de quem inventou o giz colorido.',
          'Vender pedrinhas lisas na papelaria.',
        ],
        expectedAnswer: 'Ensinar passo a passo como preparar e brincar de Amarelinha das Palavras.',
        feedback: 'Muito bem! Textos instrucionais orientam o leitor a realizar uma tarefa ou jogo.',
      },
      {
        id: 'am3-f7-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'De acordo com o passo 4, o que o jogador deve fazer ao chegar ao "Céu"?',
        spokenPrompt: 'De acordo com o passo quatro, o que o jogador deve fazer ao chegar ao Céu?',
        adaptedHint: 'Releia o item número 4.',
        options: [
          'Dizer em voz alta uma palavra que comece com a letra da casa onde está a pedrinha.',
          'Apagar o desenho do chão com água.',
          'Jogar a pedrinha para fora do pátio.',
          'Desenhar mais 20 casas no chão.',
        ],
        expectedAnswer:
          'Dizer em voz alta uma palavra que comece com a letra da casa onde está a pedrinha.',
        feedback: 'Acertou! Seguir a ordem dos passos é essencial nos textos instrucionais.',
      },
      {
        id: 'am3-f7-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Por que os passos em "Como jogar" começam com verbos como "Desenhe", "Jogue" e "Pule"?',
        spokenPrompt: 'Por que os passos começam com verbos como desenhe, jogue e pule?',
        adaptedHint: 'Esses verbos dão uma instrução direta a quem vai jogar.',
        options: [
          'Para dar orientações claras e diretas sobre o que o jogador deve fazer.',
          'Para deixar o texto mais longo e difícil.',
          'Porque todo poema precisa começar com verbos.',
          'Para mostrar que o jogo já aconteceu no passado.',
        ],
        expectedAnswer: 'Para dar orientações claras e diretas sobre o que o jogador deve fazer.',
        feedback: 'Excelente observação! Verbos no imperativo são marca registrada de receitas e regras.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F8-M01',
    gradeYear: 3,
    phaseNumber: 8,
    bimester: 3,
    title: 'Jornalzinho da Praça',
    subtitle: 'Leitura de notícias infantis, recursos persuasivos e posicionamento crítico',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF03LP18', 'EF03LP19', 'EF15LP01', 'EF35LP03', 'EF35LP15'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Estudantes criam "Geladeira Literária" na praça do bairro',
      genre: 'Notícia infantil',
      body:
        'Na última quarta-feira, alunos do 3º ano da Escola Horizonte inauguraram uma "Geladeira Literária" na praça central do bairro. ' +
        'Uma geladeira antiga, que não funcionava mais, foi limpa, pintada com desenhos coloridos e transformada em uma estante protegida da chuva.\n' +
        'Qualquer morador pode pegar um livro emprestado gratuitamente e doar outros livros que já leu. ' +
        '"Queremos que todo mundo descubra o prazer de ler ao ar livre", explicou a aluna Beatriz, de 8 anos.',
      sourceNote: 'Notícia fictícia pedagógica AlfaMundo.',
    },
    questions: [
      {
        id: 'am3-f8-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual é o fato principal noticiado nesse texto?',
        spokenPrompt: 'Qual é o fato principal noticiado nesse texto?',
        adaptedHint: 'O título (manchete) da notícia resume o acontecimento principal.',
        options: [
          'Alunos do 3º ano transformaram uma geladeira antiga em biblioteca gratuita na praça.',
          'Uma loja do bairro começou a vender geladeiras coloridas.',
          'A chuva estragou os bancos da praça central.',
          'Beatriz ganhou um concurso de desenho na escola.',
        ],
        expectedAnswer:
          'Alunos do 3º ano transformaram uma geladeira antiga em biblioteca gratuita na praça.',
        feedback: 'Perfeito! Você identificou o fato central da notícia.',
      },
      {
        id: 'am3-f8-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Por que escolheram justamente uma geladeira antiga para guardar os livros na praça?',
        spokenPrompt: 'Por que escolheram uma geladeira antiga para guardar os livros na praça?',
        adaptedHint: 'Veja o final do primeiro parágrafo.',
        options: [
          'Porque ela foi reaproveitada e protege os livros da chuva.',
          'Porque os livros precisam ficar congelados.',
          'Porque não havia mais espaço nas casas dos alunos.',
          'Porque a geladeira ainda estava ligada na tomada.',
        ],
        expectedAnswer: 'Porque ela foi reaproveitada e protege os livros da chuva.',
        feedback: 'Muito bem! Além de incentivar a leitura, a ideia promoveu a reutilização sustentável.',
      },
      {
        id: 'am3-f8-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Para que servem as aspas ("...") na última frase da notícia?',
        spokenPrompt: 'Para que servem as aspas na última frase da notícia?',
        adaptedHint: 'Leia quem falou aquela frase.',
        options: [
          'Destacar a fala exata da entrevistada (a aluna Beatriz).',
          'Indicar uma palavra de outro idioma.',
          'Mostrar que a notícia é inventada.',
          'Substituir o ponto final.',
        ],
        expectedAnswer: 'Destacar a fala exata da entrevistada (a aluna Beatriz).',
        feedback: 'Excelente! Nas notícias, as aspas marcam o depoimento direto de quem foi entrevistado.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F9-M01',
    gradeYear: 3,
    phaseNumber: 9,
    bimester: 3,
    title: 'Ilha da Poesia e das Metáforas',
    subtitle: 'Apreciação literária, ritmo, linguagem figurada e articulação texto-imagem',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP14', 'EF15LP15', 'EF15LP18', 'EF35LP21', 'EF35LP31'],
    saebCodes: [],
    estimatedMinutes: 7,
    starsReward: 12,
    baseText: {
      title: 'Barquinho de Papel',
      genre: 'Poema',
      body:
        'Meu barquinho de papel\n' +
        'é um pássaro sem asa,\n' +
        'navega o rio da calçada\n' +
        'depois da chuva em casa.\n\n' +
        'Leva sonhos de pirata,\n' +
        'mapas feitos de imaginação,\n' +
        'e a enxurrada vira oceano\n' +
        'na palma do meu coração.',
      sourceNote: 'Poema autoral AlfaMundo (3º ano).',
    },
    questions: [
      {
        id: 'am3-f9-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Quando o poema diz que "a enxurrada vira oceano", o que o autor quer expressar?',
        spokenPrompt: 'Quando o poema diz que a enxurrada vira oceano, o que o autor quer expressar?',
        adaptedHint: 'Pense na imaginação da criança brincando com o barquinho de papel.',
        options: [
          'Que, na imaginação da criança, a água da chuva parece um mar imenso para o barquinho.',
          'Que a calçada da casa fica dentro do mar de verdade.',
          'Que o barquinho de papel é maior do que um navio.',
          'Que nunca chove perto do oceano.',
        ],
        expectedAnswer:
          'Que, na imaginação da criança, a água da chuva parece um mar imenso para o barquinho.',
        feedback: 'Lindo! Isso é uma metáfora: o texto poético cria imagens criativas pela comparação.',
      },
      {
        id: 'am3-f9-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Quantas estrofes e quantos versos ao todo possui o poema "Barquinho de Papel"?',
        spokenPrompt: 'Quantas estrofes e quantos versos possui o poema Barquinho de Papel?',
        adaptedHint: 'Cada linha é um verso, e cada bloco separado é uma estrofe.',
        options: [
          '2 estrofes e 8 versos',
          '4 estrofes e 4 versos',
          '1 estrofe e 6 versos',
          '3 estrofes e 9 versos',
        ],
        expectedAnswer: '2 estrofes e 8 versos',
        feedback: 'Perfeito! São 2 estrofes com 4 versos cada uma, somando 8 versos.',
      },
      {
        id: 'am3-f9-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual ilustração combinaria melhor com o sentido do poema?',
        spokenPrompt: 'Qual ilustração combinaria melhor com o sentido do poema?',
        adaptedHint: 'Releia a primeira estrofe para visualizar a cena.',
        options: [
          'Uma criança sorrindo ao soltar um barquinho de papel na água da calçada após a chuva.',
          'Um avião voando acima das nuvens secas.',
          'Um deserto sem nenhuma gota de água.',
          'Um carro estacionado numa garagem fechada.',
        ],
        expectedAnswer:
          'Uma criança sorrindo ao soltar um barquinho de papel na água da calçada após a chuva.',
        feedback: 'Muito bem! Texto verbal e ilustração trabalham juntos para enriquecer a leitura.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 4 — Fases 10, 11 e 12
  // =========================================================================
  {
    missionCode: 'AM-3-F10-M01',
    gradeYear: 3,
    phaseNumber: 10,
    bimester: 4,
    title: 'Segredos do Vale das Narrativas',
    subtitle: 'Elementos da narrativa, foco narrativo (1ª ou 3ª pessoa) e coesão textual',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF35LP25', 'EF35LP26', 'EF35LP29', 'EF35LP06', 'EF35LP14'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'A Chave do Sótão',
      genre: 'Narrativa ficcional',
      body:
        'Eu nunca tinha subido sozinho até o sótão da casa da minha tia Clara. ' +
        'Naquela tarde chuvosa, encontrei uma chave dourada em cima da cômoda e decidi investigar.\n' +
        'Quando abri a portinha de madeira, não havia monstros nem poeira assustadora: havia um baú cheio de gibis antigos que minha tia colecionava quando tinha a minha idade! ' +
        'Ela apareceu logo atrás, sorrindo, e nós passamos o resto da tarde lendo juntos no tapete.',
      sourceNote: 'Narrativa autoral fictícia AlfaMundo.',
    },
    questions: [
      {
        id: 'am3-f10-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Quem conta essa história? (Foco narrativo)',
        spokenPrompt: 'Quem conta essa história?',
        adaptedHint: 'Observe as palavras "Eu", "minha" e "nós" no texto.',
        options: [
          'Um narrador-personagem em 1ª pessoa (que participa da história).',
          'Um narrador em 3ª pessoa (que apenas observa de fora).',
          'A chave dourada do sótão.',
          'Os personagens dos gibis antigos.',
        ],
        expectedAnswer: 'Um narrador-personagem em 1ª pessoa (que participa da história).',
        feedback: 'Excelente! O uso de "Eu", "encontrei" e "minha" mostra que o narrador participa da cena (1ª pessoa).',
      },
      {
        id: 'am3-f10-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Na última frase ("ELA apareceu logo atrás..."), a palavra "ELA" substitui quem?',
        spokenPrompt: 'Na última frase, a palavra ela substitui quem?',
        adaptedHint: 'Quem era a dona da casa e dos gibis antigos?',
        options: ['Tia Clara', 'A chave dourada', 'A portinha de madeira', 'A tarde chuvosa'],
        expectedAnswer: 'Tia Clara',
        feedback: 'Acertou! O pronome ELA retoma "tia Clara" mantendo a coesão do texto.',
      },
      {
        id: 'am3-f10-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual foi o espaço (lugar) principal onde ocorreu a descoberta do baú?',
        spokenPrompt: 'Qual foi o lugar principal onde ocorreu a descoberta do baú?',
        adaptedHint: 'Releia a primeira frase do texto.',
        options: [
          'O sótão da casa da tia Clara',
          'O quintal da escola',
          'Uma biblioteca pública',
          'A varanda do prédio',
        ],
        expectedAnswer: 'O sótão da casa da tia Clara',
        feedback: 'Muito bem! Você identificou o espaço, o tempo ("tarde chuvosa") e os personagens da narrativa.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F11-M01',
    gradeYear: 3,
    phaseNumber: 11,
    bimester: 4,
    title: 'Oficina de Parágrafos e Conectivos',
    subtitle: 'Organização de parágrafos, uso de conectivos e coesão na escrita',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF35LP07', 'EF35LP08', 'EF35LP09', 'EF03LP01'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am3-f11-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Complete com o conectivo mais adequado: "Pedro queria brincar no quintal, ___ começou a chover forte."',
        spokenPrompt: 'Complete a frase: Pedro queria brincar no quintal, espaço, começou a chover forte.',
        adaptedHint: 'A segunda ideia traz um obstáculo ou oposição à primeira.',
        options: ['mas', 'porque', 'portanto', 'ou'],
        expectedAnswer: 'mas',
        feedback: 'Perfeito! O conectivo "mas" expressa oposição entre querer brincar fora e começar a chover.',
      },
      {
        id: 'am3-f11-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Complete com o conectivo de explicação/causa: "A turma comemorou muito ___ conseguiu montar o mural de poesias."',
        spokenPrompt: 'Complete a frase: A turma comemorou muito, espaço, conseguiu montar o mural de poesias.',
        adaptedHint: 'Qual palavra explica o motivo da comemoração?',
        options: ['porque', 'porém', 'embora', 'senão'],
        expectedAnswer: 'porque',
        feedback: 'Acertou! "Porque" apresenta o motivo pelo qual a turma comemorou.',
      },
      {
        id: 'am3-f11-m01-q3',
        kind: 'ordenacao',
        prompt: 'Ordene as partes para montar um parágrafo bem conectado:',
        spokenPrompt: 'Ordene as partes para montar um parágrafo bem conectado.',
        adaptedHint: 'Comece com "Primeiro," e termine com "o texto final.".',
        orderTokens: [
          'revisamos a ortografia',
          'Primeiro,',
          'planejamos a história,',
          'depois',
          'e editamos',
          'o texto final.',
        ],
        expectedAnswer: 'Primeiro, planejamos a história, depois revisamos a ortografia e editamos o texto final.',
        feedback: 'Excelente! Conectivos temporais como "Primeiro" e "depois" organizam muito bem o parágrafo.',
      },
    ],
  },

  {
    missionCode: 'AM-3-F12-M01',
    gradeYear: 3,
    phaseNumber: 12,
    bimester: 4,
    title: 'Castelo dos Escritores – Minha Mini-História',
    subtitle: 'Planejamento, produção em parágrafos, revisão e edição final',
    activityType: 'producao_revisao',
    bnccCodes: ['EF15LP05', 'EF15LP06', 'EF15LP07', 'EF03LP08', 'EF03LP09', 'EF35LP07', 'EF35LP09', 'EF35LP25'],
    saebCodes: [],
    estimatedMinutes: 12,
    starsReward: 15,
    questions: [
      {
        id: 'am3-f12-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Antes de produzir sua narrativa, revise este trecho: "o gato pulou no muro e viu um passarinho azul" — o que está faltando para a edição final?',
        spokenPrompt: 'O que está faltando na frase: o gato pulou no muro e viu um passarinho azul?',
        adaptedHint: 'Olhe o começo e o final da frase.',
        options: [
          'Letra maiúscula no início ("O") e ponto final no encerramento.',
          'Trocar "gato" por "cachorro".',
          'Retirar todos os espaços entre as palavras.',
          'Colocar um ponto de interrogação no meio da frase.',
        ],
        expectedAnswer: 'Letra maiúscula no início ("O") e ponto final no encerramento.',
        feedback: 'Ótima revisão! Agora você está pronto para escrever sua própria mini-história.',
      },
      {
        id: 'am3-f12-m01-q2',
        kind: 'producao_guiada',
        prompt:
          'Imagine que você encontrou um livro mágico que brilha na estante da escola. Escreva uma pequena história (com início, meio e fim) contando o que aconteceu quando você o abriu!',
        spokenPrompt:
          'Imagine que você encontrou um livro mágico na escola. Escreva uma pequena história com início, meio e fim contando o que aconteceu quando você o abriu.',
        adaptedHint:
          'Organize em 2 ou 3 parágrafos: 1) Onde encontrou o livro; 2) Que surpresa apareceu; 3) Como a aventura terminou.',
        writingChecklist: [
          'Criei início, meio e fim organizados em parágrafos.',
          'Usei substantivos, verbos e adjetivos para dar vida aos personagens e lugares.',
          'Revisei a ortografia (M antes de P/B, R/RR, S/SS, dígrafos) e a pontuação.',
          'Usei conectivos (então, mas, porque, depois) para ligar as ideias.',
        ],
        feedback: 'Incrível, escritor do 3º ano! Sua história foi salva no sistema para a professora ler e celebrar!',
      },
    ],
  },

  {
    missionCode: 'AM-3-F12-M02',
    gradeYear: 3,
    phaseNumber: 12,
    bimester: 4,
    title: 'O Mistério do Farol Antigo (Fluência Final)',
    subtitle: 'Leitura autônoma, precisa, expressiva e compreensiva de encerramento do 3º ano',
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01', 'EF35LP03', 'EF35LP21'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 15,
    questions: [
      {
        id: 'am3-f12-m02-q1',
        kind: 'fluencia_leitura',
        prompt:
          'Leia o texto abaixo em voz alta com precisão, ritmo natural e expressividade, respeitando vírgulas, pontos e exclamações:',
        spokenPrompt: 'Inicie a leitura do Mistério do Farol Antigo e leia com segurança e expressividade.',
        adaptedHint: 'Leia em blocos de sentido, sem pressa, destacando a emoção do final.',
        readingPassage:
          'No alto da colina perto do mar, erguia-se um farol listrado de branco e azul. ' +
          'Durante muitos anos, sua luz guiou barcos pesqueiros nas noites de neblina. ' +
          'Na excursão da escola, o faroleiro seu Antônio abriu a porta em espiral e convidou a turma para subir os degraus com cuidado. ' +
          'Lá de cima, o vento balançava os cabelos das crianças enquanto o oceano inteiro cintilava ao sol. ' +
          '— Nunca vou esquecer esta vista! — disse Camila, anotando tudo em seu caderno de exploradora.',
        feedback: 'Parabéns pela leitura! Vamos concluir com a questão de compreensão global.',
      },
      {
        id: 'am3-f12-m02-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual era a principal função do farol descrito no texto?',
        spokenPrompt: 'Qual era a principal função do farol descrito no texto?',
        adaptedHint: 'Releia a segunda frase do texto.',
        options: [
          'Guiar barcos pesqueiros com sua luz nas noites de neblina.',
          'Servir de escola para as crianças do bairro.',
          'Guardar livros de poesia da cidade.',
          'Medir a temperatura da água do mar.',
        ],
        expectedAnswer: 'Guiar barcos pesqueiros com sua luz nas noites de neblina.',
        feedback: 'Brilhante! Você concluiu a Trilha do 3º Ano – Aventura da Fluência com maestria!',
      },
    ],
  },
  ...GRADE_3_EXTRA_MISSIONS,
];
