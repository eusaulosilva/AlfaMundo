import type { MultiYearMission } from '../../types/alfamundo';
import { GRADE_2_EXTRA_MISSIONS } from './grade2ExtraMissions';

/**
 * Banco pedagógico oficial da Trilha do 2º Ano – Consolidando a alfabetização.
 * Autoria pedagógica: Professora Kátia Valeria Rocha.
 * Todos os códigos BNCC, SAEB e CNCA seguem estritamente src/data/catalogo_bncc_saeb_alfamundo.json.
 */
export const GRADE_2_MISSIONS: MultiYearMission[] = [
  // =========================================================================
  // BIMESTRE 1 — Fases 1, 2 e 3
  // =========================================================================
  {
    missionCode: 'AM-2-F1-M01',
    gradeYear: 2,
    phaseNumber: 1,
    bimester: 1,
    title: 'Caça às Sílabas na Floresta',
    subtitle: 'Retomada das relações entre letras, sons e manipulação silábica',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF12LP01', 'EF02LP02', 'EF02LP06', 'EF01LP08'],
    saebCodes: ['D01', 'D02'],
    cncaCodes: ['1EF05_P', '1EF07_P', '1EF08_P'],
    estimatedMinutes: 6,
    starsReward: 10,
    questions: [
      {
        id: 'am2-f1-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual palavra nasce quando trocamos a primeira sílaba de "BOLA" por "CO"?',
        spokenPrompt: 'Qual palavra nasce quando trocamos a primeira sílaba de bola por co?',
        adaptedHint: 'Separe BO-LA, tire BO e coloque CO no lugar.',
        options: ['COLA', 'BOCA', 'MOLA', 'SOLA'],
        expectedAnswer: 'COLA',
        feedback: 'Muito bem! Trocando BO por CO em BO-LA, formamos CO-LA.',
      },
      {
        id: 'am2-f1-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'A palavra "MACACO" tem 3 sílabas: MA - CA - CO. Se retirarmos a primeira sílaba (MA), qual palavra aparece?',
        spokenPrompt: 'A palavra macaco tem três sílabas. Se retirarmos a primeira sílaba ma, qual palavra aparece?',
        adaptedHint: 'Leia apenas as duas últimas sílabas juntas: CA + CO.',
        options: ['CACO', 'MATO', 'CAMO', 'PATO'],
        expectedAnswer: 'CACO',
        feedback: 'Isso mesmo! Sem o MA, sobra CA-CO: CACO!',
      },
      {
        id: 'am2-f1-m01-q3',
        kind: 'ordenacao',
        prompt: 'Ordene as sílabas para formar o nome de um animal que vive na floresta:',
        spokenPrompt: 'Ordene as sílabas para formar o nome de um animal que vive na floresta.',
        adaptedHint: 'Começa com a sílaba TU e termina com NO.',
        orderTokens: ['CA', 'NO', 'TU'],
        expectedAnswer: 'TU CA NO',
        feedback: 'Excelente! TU-CA-NO forma TUCANO.',
      },
      {
        id: 'am2-f1-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Em qual dupla as duas palavras começam com o mesmo som inicial (princípio acrofônico)?',
        spokenPrompt: 'Em qual dupla as duas palavras começam com o mesmo som inicial?',
        adaptedHint: 'Ouça o primeiro som de cada palavra com atenção.',
        options: ['FADA e FOLHA', 'BOLA e VELA', 'GATO e PATO', 'DADO e TETO'],
        expectedAnswer: 'FADA e FOLHA',
        feedback: 'Brilhante! FADA e FOLHA começam com o som da letra F.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F2-M01',
    gradeYear: 2,
    phaseNumber: 2,
    bimester: 1,
    title: 'Explorando Sílabas Complexas',
    subtitle: 'Leitura e montagem de palavras com sílabas CVC e CCV',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF02LP04', 'EF02LP02', 'EF12LP01'],
    saebCodes: ['D01', 'D02'],
    cncaCodes: ['1EF08_P', '1EF09_P'],
    estimatedMinutes: 7,
    starsReward: 10,
    questions: [
      {
        id: 'am2-f2-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual palavra abaixo possui um encontro consonantal na mesma sílaba (estrutura CCV, como em PRATO)?',
        spokenPrompt: 'Qual palavra abaixo possui um encontro consonantal na mesma sílaba, como em prato?',
        adaptedHint: 'Procure duas consoantes juntinhas antes da vogal na primeira sílaba.',
        options: ['BRINCO', 'BOLA', 'SAPO', 'MALA'],
        expectedAnswer: 'BRINCO',
        feedback: 'Acertou! Em BRIN-CO, as letras B e R ficam juntinhas na primeira sílaba.',
      },
      {
        id: 'am2-f2-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual opção mostra a separação correta de sílabas da palavra "CASTELO"?',
        spokenPrompt: 'Qual opção mostra a separação correta de sílabas da palavra castelo?',
        adaptedHint: 'Bata palmas enquanto fala devagar: CAS - TE - LO.',
        options: ['CAS - TE - LO', 'CA - STE - LO', 'CAST - E - LO', 'CA - S - TE - LO'],
        expectedAnswer: 'CAS - TE - LO',
        feedback: 'Perfeito! A primeira sílaba é CAS (CVC), seguida de TE e LO.',
      },
      {
        id: 'am2-f2-m01-q3',
        kind: 'ordenacao',
        prompt: 'Monte a palavra com encontro consonantal usando as sílabas embaralhadas:',
        spokenPrompt: 'Monte a palavra com encontro consonantal usando as sílabas embaralhadas.',
        adaptedHint: 'É o nome de um planeta onde vivemos ou um meio de transporte... começa com ES!',
        orderTokens: ['LA', 'ES', 'TRE'],
        expectedAnswer: 'ES TRE LA',
        feedback: 'Muito bem! ES-TRE-LA combina sílaba VC (ES), CCV (TRE) e CV (LA).',
      },
      {
        id: 'am2-f2-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Toda sílaba em Português precisa de uma vogal como núcleo. Qual é a sílaba que tem 3 letras (CVC) em "PORTA"?',
        spokenPrompt: 'Qual é a sílaba que tem três letras em porta?',
        adaptedHint: 'Separe POR - TA e conte as letras da primeira sílaba.',
        options: ['POR', 'TA', 'PO', 'RTA'],
        expectedAnswer: 'POR',
        feedback: 'Isso mesmo! POR tem consoante + vogal + consoante (CVC).',
      },
    ],
  },

  {
    missionCode: 'AM-2-F3-M01',
    gradeYear: 2,
    phaseNumber: 3,
    bimester: 1,
    title: 'Ditado Mágico da Montanha',
    subtitle: 'Pares sonoros (F/V, P/B, T/D), nasalização (til, M e N) e antônimos',
    activityType: 'ditado_magico',
    bnccCodes: ['EF02LP03', 'EF02LP05', 'EF02LP10'],
    saebCodes: ['D01', 'D02', 'AMREF-SAEB2-ESCRITA_PALAVRAS'],
    cncaCodes: ['1EF08_P', '1EF09_P'],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am2-f3-m01-q1',
        kind: 'ditado',
        prompt: 'Ouça a Lumi e escreva o nome do animal que gosta de voar no jardim:',
        spokenPrompt: 'Borboleta. Escreva a palavra: borboleta.',
        adaptedHint: 'Começa com BOR, depois BO, LE, TA.',
        options: ['borboleta', 'porboleta', 'borpoleta', 'porpoleta'],
        expectedAnswer: 'borboleta',
        feedback: 'Ótimo ouvido! BORBOLETA se escreve com B duas vezes.',
      },
      {
        id: 'am2-f3-m01-q2',
        kind: 'ditado',
        prompt: 'Ouça com atenção a palavra com som nasal (til) e escreva:',
        spokenPrompt: 'Coração. Escreva a palavra: coração.',
        adaptedHint: 'Termina com ÇÃO (com cedilha e til no A).',
        options: ['coração', 'coracao', 'corasão', 'corassão'],
        expectedAnswer: 'coração',
        feedback: 'Parabéns! O til em CORAÇÃO marca o som nasal de ÃO.',
      },
      {
        id: 'am2-f3-m01-q3',
        kind: 'ditado',
        prompt: 'Ouça a palavra e lembre-se da regra do M antes de P e B:',
        spokenPrompt: 'Tambor. Escreva a palavra: tambor.',
        adaptedHint: 'Antes da letra B, usamos M: TAM-BOR.',
        options: ['tambor', 'tanbor', 'dambor', 'tampor'],
        expectedAnswer: 'tambor',
        feedback: 'Show! Em TAMBOR usamos M antes do B.',
      },
      {
        id: 'am2-f3-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Qual é o antônimo (sentido contrário) de "FELIZ" formado com o prefixo IN-?',
        spokenPrompt: 'Qual é o antônimo de feliz formado com o prefixo in?',
        adaptedHint: 'Junte IN + FELIZ.',
        options: ['INFELIZ', 'DESFELIZ', 'IMFELIZ', 'SUPERFELIZ'],
        expectedAnswer: 'INFELIZ',
        feedback: 'Perfeito! O prefixo IN- transforma FELIZ em INFELIZ.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 2 — Fases 4, 5 e 6
  // =========================================================================
  {
    missionCode: 'AM-2-F4-M01',
    gradeYear: 2,
    phaseNumber: 4,
    bimester: 2,
    title: 'Construindo a Ponte das Frases',
    subtitle: 'Segmentação convencional, maiúscula inicial e sinais de pontuação',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF02LP01', 'EF02LP08', 'EF02LP09', 'EF15LP06'],
    saebCodes: ['D03'],
    cncaCodes: ['2EF06_P'],
    estimatedMinutes: 7,
    starsReward: 10,
    questions: [
      {
        id: 'am2-f4-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'A frase abaixo ficou toda grudada: "OMENINOLÊUMLIVRO". Qual opção separa corretamente todas as palavras?',
        spokenPrompt: 'Qual opção separa corretamente a frase o menino lê um livro?',
        adaptedHint: 'Conte 5 palavras separadas por espaços.',
        options: [
          'O menino lê um livro.',
          'Omenino lê um livro.',
          'O menino lêum livro.',
          'O me nino lê um livro.',
        ],
        expectedAnswer: 'O menino lê um livro.',
        feedback: 'Muito bem! Cada palavra precisa de espaço em branco para a leitura ficar clara.',
      },
      {
        id: 'am2-f4-m01-q2',
        kind: 'ordenacao',
        prompt: 'Coloque as palavras em ordem para formar uma frase com sentido:',
        spokenPrompt: 'Coloque as palavras em ordem para formar uma frase com sentido.',
        adaptedHint: 'Comece com "A", que tem letra maiúscula, e termine com "jardim.".',
        orderTokens: ['jardim.', 'A', 'regou', 'menina', 'as', 'do', 'flores'],
        expectedAnswer: 'A menina regou as flores do jardim.',
        feedback: 'Perfeito! "A menina regou as flores do jardim." tem sentido completo, espaços corretos e ponto final.',
      },
      {
        id: 'am2-f4-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual sinal de pontuação devemos usar no final da pergunta: "Você já leu o livro da biblioteca___"',
        spokenPrompt: 'Qual sinal de pontuação devemos usar no final da pergunta: Você já leu o livro da biblioteca?',
        adaptedHint: 'Quando fazemos uma pergunta, usamos o ponto de interrogação.',
        options: ['? (ponto de interrogação)', '! (ponto de exclamação)', '. (ponto final)', ', (vírgula)'],
        expectedAnswer: '? (ponto de interrogação)',
        feedback: 'Isso mesmo! O ponto de interrogação (?) mostra que a frase é uma pergunta.',
      },
      {
        id: 'am2-f4-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Qual frase expressa surpresa ou alegria usando o ponto de exclamação?',
        spokenPrompt: 'Qual frase expressa surpresa ou alegria usando o ponto de exclamação?',
        adaptedHint: 'Procure a frase que termina com !.',
        options: [
          'Que história incrível!',
          'A história terminou.',
          'Quem escreveu a história?',
          'O livro está na mesa.',
        ],
        expectedAnswer: 'Que história incrível!',
        feedback: 'Acertou! O ponto de exclamação (!) destaca admiração e emoção.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F5-M01',
    gradeYear: 2,
    phaseNumber: 5,
    bimester: 2,
    title: 'Rimas e Ritmos do Jardim',
    subtitle: 'Apreciação de poemas e cantigas com foco em rimas e sonoridades',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF12LP18', 'EF12LP19', 'EF02LP12', 'EF12LP05'],
    saebCodes: ['D03', 'D06'],
    cncaCodes: ['1EF06_P', '1EF12_P'],
    baseText: {
      title: 'O Grilo Violinista',
      genre: 'Poema',
      body:
        'Na folha verde do quintal,\n' +
        'o grilo toca sem parar.\n' +
        'Seu violino é musical,\n' +
        'faz toda a noite despertar.\n\n' +
        'A lua brilha lá no céu,\n' +
        'o vento sopra bem baixinho,\n' +
        'e a borboleta de chapéu\n' +
        'dança feliz pelo caminho.',
      sourceNote: 'Texto autoral AlfaMundo (2º ano).',
    },
    estimatedMinutes: 7,
    starsReward: 10,
    questions: [
      {
        id: 'am2-f5-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Na primeira estrofe do poema, qual palavra rima com "QUINTAL"?',
        spokenPrompt: 'Na primeira estrofe do poema, qual palavra rima com quintal?',
        adaptedHint: 'Procure uma palavra que também termina com o som AL.',
        options: ['MUSICAL', 'NOITE', 'GRILO', 'FOLHA'],
        expectedAnswer: 'MUSICAL',
        feedback: 'Muito bem! QUINTAL e MUSICAL terminam com o mesmo som: -AL.',
      },
      {
        id: 'am2-f5-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Na segunda estrofe, "BAIXINHO" rima com qual palavra?',
        spokenPrompt: 'Na segunda estrofe, baixinho rima com qual palavra?',
        adaptedHint: 'Leia o último verso do poema.',
        options: ['CAMINHO', 'CHAPÉU', 'CÉU', 'VENTO'],
        expectedAnswer: 'CAMINHO',
        feedback: 'Acertou! BAIXINHO rima com CAMINHO.',
      },
      {
        id: 'am2-f5-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Sobre o que fala principalmente esse poema?',
        spokenPrompt: 'Sobre o que fala principalmente esse poema?',
        adaptedHint: 'Observe o título e os personagens das duas estrofes.',
        options: [
          'Uma noite musical no quintal com um grilo tocando violino.',
          'Uma receita de bolo feita pela borboleta.',
          'Um dia de chuva forte na cidade.',
          'Um grilo que perdeu seu chapéu na escola.',
        ],
        expectedAnswer: 'Uma noite musical no quintal com um grilo tocando violino.',
        feedback: 'Excelente leitura! O poema cria uma cena musical e poética no quintal à noite.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F6-M01',
    gradeYear: 2,
    phaseNumber: 6,
    bimester: 2,
    title: 'Mensagens da Vila dos Textos',
    subtitle: 'Forma composicional e finalidade de bilhetes e avisos do cotidiano',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF12LP04', 'EF02LP16', 'EF02LP17', 'EF02LP13'],
    saebCodes: ['D05', 'D06'],
    cncaCodes: ['1EF14_P', '1EF15_P'],
    baseText: {
      title: 'Bilhete da Biblioteca',
      genre: 'Bilhete',
      body:
        'Olá, turma do 2º ano!\n\n' +
        'Amanhã teremos nossa Roda de Leitura no pátio, logo após o recreio.\n' +
        'Não se esqueçam de trazer o livro preferido de vocês!\n\n' +
        'Um abraço,\n' +
        'Professora Marina\n' +
        '14 de maio',
      sourceNote: 'Texto fictício pedagógico AlfaMundo.',
    },
    estimatedMinutes: 7,
    starsReward: 10,
    questions: [
      {
        id: 'am2-f6-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual é a finalidade (para que serve) esse bilhete?',
        spokenPrompt: 'Qual é a finalidade desse bilhete?',
        adaptedHint: 'Pense no motivo pelo qual a professora escreveu essa mensagem.',
        options: [
          'Avisar e lembrar a turma de trazer o livro para a Roda de Leitura.',
          'Ensinar passo a passo como dobrar um avião de papel.',
          'Contar uma fábula sobre animais da floresta.',
          'Listar compras de supermercado.',
        ],
        expectedAnswer: 'Avisar e lembrar a turma de trazer o livro para a Roda de Leitura.',
        feedback: 'Perfeito! Bilhetes servem para enviar recados rápidos e claros.',
      },
      {
        id: 'am2-f6-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Quem é o destinatário (para quem o bilhete foi escrito)?',
        spokenPrompt: 'Quem é o destinatário do bilhete?',
        adaptedHint: 'Olhe a primeira linha do bilhete.',
        options: [
          'A turma do 2º ano',
          'A Professora Marina',
          'O motorista do ônibus',
          'A bibliotecária do bairro',
        ],
        expectedAnswer: 'A turma do 2º ano',
        feedback: 'Isso mesmo! O destinatário aparece logo na saudação inicial.',
      },
      {
        id: 'am2-f6-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual expressão do bilhete marca QUANDO a atividade vai acontecer?',
        spokenPrompt: 'Qual expressão do bilhete marca quando a atividade vai acontecer?',
        adaptedHint: 'Procure palavras que indicam tempo.',
        options: [
          'Amanhã, logo após o recreio',
          'Um abraço',
          'No pátio',
          'Livro preferido',
        ],
        expectedAnswer: 'Amanhã, logo após o recreio',
        feedback: 'Muito bem! "Amanhã" e "logo após o recreio" são marcadores de tempo.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 3 — Fases 7, 8 e 9
  // =========================================================================
  {
    missionCode: 'AM-2-F7-M01',
    gradeYear: 2,
    phaseNumber: 7,
    bimester: 3,
    title: 'Mistérios das Tirinhas',
    subtitle: 'Articulação entre falas, balões, expressões e imagens',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP04', 'EF15LP14', 'EF15LP18', 'EF15LP02'],
    saebCodes: ['D04', 'D08'],
    cncaCodes: ['1EF13_P', '2EF07_P'],
    baseText: {
      title: 'Tirinha: O Guarda-Chuva de Léo',
      genre: 'Tirinha (descrição verbal e visual)',
      body:
        '[Quadro 1] Léo sai de casa de botas e capa amarela sob um sol brilhante. Balão de fala da irmã Bia: "— Léo, não tem nenhuma nuvem no céu!"\n' +
        '[Quadro 2] Léo sorri confiante, apontando para o cachorro Pipoca dentro da banheira cheia de espuma no quintal. Balão de pensamento de Léo: "(Hoje é dia de banho do Pipoca!)"\n' +
        '[Quadro 3] Pipoca se sacode com força e joga água para todos os lados — SPLASH! Léo está sequinho com a capa; Bia fica toda molhada e arregala os olhos.',
      sourceNote: 'Tirinha autoral fictícia AlfaMundo.',
    },
    estimatedMinutes: 7,
    starsReward: 12,
    questions: [
      {
        id: 'am2-f7-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Por que Léo colocou capa de chuva e botas mesmo fazendo sol?',
        spokenPrompt: 'Por que Léo colocou capa de chuva e botas mesmo fazendo sol?',
        adaptedHint: 'Veja o que Léo pensou no Quadro 2 e o que aconteceu no Quadro 3.',
        options: [
          'Porque ele sabia que o cachorro Pipoca ia se sacudir e molhar tudo no banho.',
          'Porque estava nevando no quintal.',
          'Porque ele gostava de usar botas para dormir.',
          'Porque a irmã Bia mandou ele vestir a capa.',
        ],
        expectedAnswer: 'Porque ele sabia que o cachorro Pipoca ia se sacudir e molhar tudo no banho.',
        feedback: 'Brilhante! Você combinou a pista do pensamento de Léo com a cena do banho.',
      },
      {
        id: 'am2-f7-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Na tirinha, para que serve a palavra em destaque "SPLASH!" no Quadro 3?',
        spokenPrompt: 'Para que serve a palavra splash no terceiro quadro?',
        adaptedHint: 'Pense no som que a água faz quando respinga.',
        options: [
          'Representar o som da água espirrando quando o cachorro se sacode.',
          'Mostrar o nome do cachorro.',
          'Indicar que o sol desapareceu.',
          'Avisar que a história ainda não começou.',
        ],
        expectedAnswer: 'Representar o som da água espirrando quando o cachorro se sacode.',
        feedback: 'Isso mesmo! "SPLASH!" é uma onomatopeia que dá som e movimento à tirinha.',
      },
      {
        id: 'am2-f7-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'O que a expressão de "olhos arregalados" de Bia no último quadro demonstra?',
        spokenPrompt: 'O que a expressão de olhos arregalados de Bia no último quadro demonstra?',
        adaptedHint: 'Como você ficaria se levasse um banho surpresa de água?',
        options: [
          'Surpresa por ter ficado toda molhada.',
          'Sono depois do almoço.',
          'Vontade de cantar uma música.',
          'Medo do sol brilhante.',
        ],
        expectedAnswer: 'Surpresa por ter ficado toda molhada.',
        feedback: 'Perfeito! Nas tirinhas, as expressões do rosto também contam a história.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F8-M01',
    gradeYear: 2,
    phaseNumber: 8,
    bimester: 3,
    title: 'Detetives do Vale da Compreensão',
    subtitle: 'Informações explícitas, sequência de fatos e inferências iniciais',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP01', 'EF15LP02', 'EF15LP03', 'EF02LP28'],
    saebCodes: ['D04', 'D05', 'D07', 'D08'],
    cncaCodes: ['1EF15_P', '2EF07_P', '2EF08_P', '2EF13_P'],
    baseText: {
      title: 'A Horta da Escola',
      genre: 'Narrativa curta',
      body:
        'Na segunda-feira, a turma do 2º ano plantou sementes de alface e cenoura nos canteiros da escola. ' +
        'Todos os dias, Sofia e Caio regavam a terra com cuidado antes da aula começar.\n' +
        'Duas semanas depois, os primeiros brotinhos verdes apareceram! Mas, numa manhã, as crianças notaram que algumas folhas estavam mordiscadas. ' +
        'Seguindo uma trilha brilhante na terra úmida, descobriram um pequeno caracol escondido atrás de uma pedra. ' +
        'Com carinho, colocaram o caracol no jardim de flores longe da horta, e as hortaliças cresceram saudáveis.',
      sourceNote: 'Texto autoral fictício AlfaMundo.',
    },
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am2-f8-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'O que a turma do 2º ano plantou nos canteiros da escola?',
        spokenPrompt: 'O que a turma do segundo ano plantou nos canteiros da escola?',
        adaptedHint: 'Releia a primeira frase do texto.',
        options: [
          'Sementes de alface e cenoura',
          'Morangos e abacaxis',
          'Girassóis e margaridas',
          'Feijão e milho',
        ],
        expectedAnswer: 'Sementes de alface e cenoura',
        feedback: 'Acertou! Essa informação está escrita diretamente no começo do texto (explícita).',
      },
      {
        id: 'am2-f8-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual foi o problema (conflito) que aconteceu na horta?',
        spokenPrompt: 'Qual foi o problema que aconteceu na horta?',
        adaptedHint: 'Procure a palavra "Mas" no segundo parágrafo.',
        options: [
          'Algumas folhas dos brotinhos apareceram mordiscadas.',
          'Ninguém lembrou de regar as sementes.',
          'As sementes não brotaram na terra.',
          'A pedra quebrou o regador.',
        ],
        expectedAnswer: 'Algumas folhas dos brotinhos apareceram mordiscadas.',
        feedback: 'Muito bem! Você localizou o conflito que movimentou a investigação das crianças.',
      },
      {
        id: 'am2-f8-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Pela pista da "trilha brilhante na terra úmida", podemos concluir que:',
        spokenPrompt: 'Pela pista da trilha brilhante na terra úmida, o que podemos concluir?',
        adaptedHint: 'Quem deixou a trilha brilhante e estava comendo as folhas?',
        options: [
          'Foi o caracol quem comeu as folhinhas da horta.',
          'Alguém derrubou tinta prateada no canteiro.',
          'Choveu muito durante a noite.',
          'Os pássaros levaram todas as sementes.',
        ],
        expectedAnswer: 'Foi o caracol quem comeu as folhinhas da horta.',
        feedback: 'Excelente inferência! Você usou as pistas do texto para descobrir a causa.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F9-M01',
    gradeYear: 2,
    phaseNumber: 9,
    bimester: 3,
    title: 'Curiosidades das Abelhas',
    subtitle: 'Leitura de texto informativo infantil, tema e vocabulário',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF12LP17', 'EF15LP03', 'EF02LP10', 'EF15LP01'],
    saebCodes: ['D04', 'D06', 'D07'],
    cncaCodes: ['2EF07_P', '2EF10_P', '2EF11_P'],
    baseText: {
      title: 'Você sabia? As abelhas dançam para conversar!',
      genre: 'Texto informativo infantil',
      body:
        'As abelhas vivem em grupos muito organizados chamados colmeias. ' +
        'Quando uma abelha operária encontra um campo cheio de flores com néctar doce, ela volta para a colmeia e faz uma dança especial no ar.\n' +
        'Com os movimentos da dança, ela indica às outras abelhas a direção e a distância das flores. ' +
        'Além de produzirem mel, as abelhas ajudam muitas plantas a darem frutos e sementes, levando pólen de uma flor para outra.',
      sourceNote: 'Texto informativo autoral AlfaMundo.',
    },
    estimatedMinutes: 7,
    starsReward: 10,
    questions: [
      {
        id: 'am2-f9-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual é o assunto principal deste texto informativo?',
        spokenPrompt: 'Qual é o assunto principal deste texto informativo?',
        adaptedHint: 'Leia o título e observe sobre qual inseto todo o texto fala.',
        options: [
          'Como as abelhas vivem, se comunicam dançando e ajudam a natureza.',
          'Como fazer um bolo de mel em casa.',
          'A história de uma abelha que queria ser borboleta.',
          'Os nomes de todas as flores do Brasil.',
        ],
        expectedAnswer: 'Como as abelhas vivem, se comunicam dançando e ajudam a natureza.',
        feedback: 'Perfeito! Você identificou o tema central do texto informativo.',
      },
      {
        id: 'am2-f9-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Segundo o texto, o que a abelha indica às colegas quando faz a dança especial?',
        spokenPrompt: 'Segundo o texto, o que a abelha indica às colegas quando faz a dança especial?',
        adaptedHint: 'Veja a primeira frase do segundo parágrafo.',
        options: [
          'A direção e a distância das flores.',
          'O horário de dormir na colmeia.',
          'Qual flor tem a cor mais bonita.',
          'Quantas árvores existem na floresta.',
        ],
        expectedAnswer: 'A direção e a distância das flores.',
        feedback: 'Muito bem! Você localizou com precisão a informação no texto.',
      },
      {
        id: 'am2-f9-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'No texto, a palavra "ORGANIZADOS" tem sentido parecido (sinônimo) com:',
        spokenPrompt: 'No texto, a palavra organizados tem sentido parecido com qual opção?',
        adaptedHint: 'Pense em um grupo onde cada um sabe bem o que fazer.',
        options: ['ARRUMADOS / ORDENADOS', 'BAGUNÇADOS', 'DISTANTES', 'SILENCIOSOS'],
        expectedAnswer: 'ARRUMADOS / ORDENADOS',
        feedback: 'Isso mesmo! Sinônimos são palavras com significados parecidos.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 4 — Fases 10, 11 e 12
  // =========================================================================
  {
    missionCode: 'AM-2-F10-M01',
    gradeYear: 2,
    phaseNumber: 10,
    bimester: 4,
    title: 'O Jabuti e a Ponte de Folhas',
    subtitle: 'Compreensão de narrativas: personagens, conflito e desfecho',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF02LP26', 'EF02LP28', 'EF15LP15', 'EF15LP16'],
    saebCodes: ['D06', 'D07'],
    cncaCodes: ['1EF12_P', '2EF08_P', '2EF13_P'],
    baseText: {
      title: 'O Jabuti e a Ponte de Folhas',
      genre: 'Fábula infantil',
      body:
        'Depois de uma chuva de verão, formou-se uma poça bem funda no meio da trilha do bosque. ' +
        'As formiguinhas carregavam sementes para o formigueiro e pararam preocupadas, pois não conseguiam atravessar a água.\n' +
        'O jabuti Tito, que passava devagar por ali, teve uma grande ideia. Ele empurrou com paciência um galho largo e algumas folhas secas até formar uma ponte segura de um lado ao outro.\n' +
        'As formiguinhas atravessaram cantando e, em agradecimento, colheram as frutas mais maduras caídas no chão para dividir com o novo amigo.',
      sourceNote: 'Fábula autoral AlfaMundo.',
    },
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am2-f10-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Quem são os personagens principais dessa história?',
        spokenPrompt: 'Quem são os personagens principais dessa história?',
        adaptedHint: 'Observe quem precisava atravessar e quem ajudou.',
        options: [
          'As formiguinhas e o jabuti Tito',
          'O grilo e a borboleta',
          'Um coelho e uma raposa',
          'Dois pássaros e um sapo',
        ],
        expectedAnswer: 'As formiguinhas e o jabuti Tito',
        feedback: 'Acertou! As formiguinhas e o jabuti Tito conduzem toda a narrativa.',
      },
      {
        id: 'am2-f10-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Como o problema da poça d’água foi resolvido (desfecho)?',
        spokenPrompt: 'Como o problema da poça de água foi resolvido?',
        adaptedHint: 'Releia o segundo parágrafo da história.',
        options: [
          'O jabuti Tito montou uma ponte com um galho largo e folhas secas.',
          'O sol secou toda a poça em um segundo.',
          'As formiguinhas voltaram para casa sem as sementes.',
          'Um vento forte soprou as formigas para o outro lado.',
        ],
        expectedAnswer: 'O jabuti Tito montou uma ponte com um galho largo e folhas secas.',
        feedback: 'Muito bem! A solução criativa e solidária de Tito resolveu o conflito.',
      },
      {
        id: 'am2-f10-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Que ensinamento essa fábula transmite ao leitor?',
        spokenPrompt: 'Que ensinamento essa fábula transmite ao leitor?',
        adaptedHint: 'Pense na atitude de Tito e na resposta das formiguinhas.',
        options: [
          'Ajudar os outros com gentileza fortalece a amizade.',
          'Nunca devemos sair de casa depois da chuva.',
          'Quem anda devagar nunca consegue ajudar ninguém.',
          'Folhas secas não servem para nada no bosque.',
        ],
        expectedAnswer: 'Ajudar os outros com gentileza fortalece a amizade.',
        feedback: 'Excelente interpretação! A colaboração e a gratidão são o coração da fábula.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F11-M01',
    gradeYear: 2,
    phaseNumber: 11,
    bimester: 4,
    title: 'Oficina de Bilhetes e Relatos',
    subtitle: 'Planejamento, escrita e revisão com pontuação e legibilidade',
    activityType: 'producao_revisao',
    bnccCodes: ['EF15LP05', 'EF15LP06', 'EF15LP07', 'EF02LP01', 'EF02LP09', 'EF02LP17'],
    saebCodes: ['AMREF-SAEB2-ESCRITA_PALAVRAS', 'AMREF-SAEB2-PRODUCAO_TEXTO'],
    cncaCodes: ['2EF06_P', '1EF14_P'],
    estimatedMinutes: 10,
    starsReward: 14,
    questions: [
      {
        id: 'am2-f11-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Antes de escrever, vamos revisar! Qual frase está escrita e pontuada corretamente?',
        spokenPrompt: 'Qual frase está escrita e pontuada corretamente?',
        adaptedHint: 'Confira letra maiúscula no começo, espaços entre palavras e ponto no final.',
        options: [
          'Ontem eu li uma história divertida com minha família.',
          'ontem eu li uma história divertida com minha família',
          'Ontem euli uma história divertida com minha família.',
          'Ontem eu li uma históriadivertida com minha família!',
        ],
        expectedAnswer: 'Ontem eu li uma história divertida com minha família.',
        feedback: 'Muito bem! Letra maiúscula inicial, espaços corretos e ponto final deixam o texto claro.',
      },
      {
        id: 'am2-f11-m01-q2',
        kind: 'producao_guiada',
        prompt:
          'Escreva um pequeno bilhete para um amigo ou familiar convidando para ler um livro com você. Lembre-se de colocar para quem é, o recado e sua assinatura!',
        spokenPrompt:
          'Escreva um pequeno bilhete para um amigo ou familiar convidando para ler um livro com você. Coloque para quem é, o recado e a sua assinatura.',
        adaptedHint: 'Exemplo de começo: "Olá, vovó! Vamos ler um livro hoje depois do lanche? Um abraço, [seu nome]."',
        writingChecklist: [
          'Comecei com letra maiúscula e deixei espaços entre as palavras.',
          'Escrevi para quem é o bilhete (destinatário).',
          'Coloquei o recado principal de forma clara.',
          'Usei ponto final, interrogação ou exclamação e assinei meu nome.',
        ],
        feedback: 'Parabéns, pequeno autor! Seu bilhete foi salvo para a professora acompanhar sua evolução.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F12-M01',
    gradeYear: 2,
    phaseNumber: 12,
    bimester: 4,
    title: 'Fluência no Castelo dos Leitores',
    subtitle: 'Leitura em voz alta avaliando precisão, expressividade, compreensão e ritmo',
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF12LP01', 'EF02LP26', 'EF02LP04'],
    saebCodes: ['D01', 'D02', 'D03', 'D04'],
    cncaCodes: ['1EF08_P', '1EF09_P', '2EF08_P'],
    estimatedMinutes: 8,
    starsReward: 14,
    questions: [
      {
        id: 'am2-f12-m01-q1',
        kind: 'fluencia_leitura',
        prompt: 'Leia o texto abaixo em voz alta, respeitando as pausas dos pontos e dando vida à história:',
        spokenPrompt: 'Clique em iniciar leitura e leia o texto com calma, atenção às palavras e expressividade.',
        adaptedHint: 'Não precisa correr! Leia cada frase com clareza, respeitando as vírgulas e os pontos.',
        readingPassage:
          'No sábado de manhã, Clara foi até a pequena biblioteca da praça. ' +
          'As estantes coloridas estavam cheias de livros de aventuras, poemas e animais. ' +
          'Clara escolheu um livro sobre estrelas e sentou-se debaixo da árvore frondosa. ' +
          'A cada página virada, ela sorria encantada! Que descoberta maravilhosa!',
        feedback: 'Leitura concluída! Agora vamos responder a uma pergunta sobre o texto que você leu.',
      },
      {
        id: 'am2-f12-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Onde Clara sentou para ler o livro sobre estrelas?',
        spokenPrompt: 'Onde Clara sentou para ler o livro sobre estrelas?',
        adaptedHint: 'Lembre-se do final do texto que você acabou de ler.',
        options: [
          'Debaixo da árvore frondosa',
          'Dentro do ônibus escolar',
          'Na cozinha de casa',
          'Perto do parquinho de areia',
        ],
        expectedAnswer: 'Debaixo da árvore frondosa',
        feedback: 'Excelente! Ler com fluência é unir precisão, expressividade e compreensão.',
      },
    ],
  },

  {
    missionCode: 'AM-2-F12-M02',
    gradeYear: 2,
    phaseNumber: 12,
    bimester: 4,
    title: 'Desafio SAEB – Pequenos Leitores',
    subtitle: 'Avaliação formativa integradora alinhada à matriz SAEB/CNCA do 2º ano',
    activityType: 'sondagem_formativa',
    bnccCodes: ['EF12LP01', 'EF12LP17', 'EF02LP26', 'EF02LP01', 'EF02LP04'],
    saebCodes: ['D01', 'D02', 'D03', 'D04', 'D05', 'D06', 'D07', 'D08', 'AMREF-SAEB2-ESCRITA_PALAVRAS'],
    cncaCodes: ['1EF08_P', '1EF09_P', '2EF06_P', '2EF08_P', '2EF10_P', '2EF11_P', '2EF13_P'],
    baseText: {
      title: 'Cartaz: Feira de Troca de Livros',
      genre: 'Cartaz informativo',
      body:
        'FEIRA DE TROCA DE LIVROS DA ESCOLA SOL NASCENTE\n' +
        'Data: Sexta-feira, 20 de novembro\n' +
        'Horário: das 9h às 11h, na quadra coberta\n' +
        'Traga um livro em bom estado que você já leu e troque por uma nova aventura!',
      sourceNote: 'Cartaz fictício pedagógico AlfaMundo.',
    },
    estimatedMinutes: 10,
    starsReward: 15,
    questions: [
      {
        id: 'am2-f12-m02-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual é a finalidade desse cartaz?',
        spokenPrompt: 'Qual é a finalidade desse cartaz?',
        adaptedHint: 'Observe o título em destaque no topo do cartaz.',
        options: [
          'Convidar e informar sobre a Feira de Troca de Livros da escola.',
          'Vender ingressos para um jogo de futebol.',
          'Ensinar a construir uma estante de madeira.',
          'Contar a biografia de um escritor famoso.',
        ],
        expectedAnswer: 'Convidar e informar sobre a Feira de Troca de Livros da escola.',
        feedback: 'Acertou! Você reconheceu a função social e a finalidade do cartaz (SAEB D05).',
      },
      {
        id: 'am2-f12-m02-q2',
        kind: 'multipla_escolha',
        prompt: 'Em qual local da escola acontecerá a feira?',
        spokenPrompt: 'Em qual local da escola acontecerá a feira?',
        adaptedHint: 'Olhe a linha que começa com "Horário:".',
        options: ['Na quadra coberta', 'Na secretaria', 'No refeitório', 'Na sala de música'],
        expectedAnswer: 'Na quadra coberta',
        feedback: 'Muito bem! Localização de informação explícita dominada (SAEB D04).',
      },
      {
        id: 'am2-f12-m02-q3',
        kind: 'multipla_escolha',
        prompt: 'No cartaz, o que significa a expressão "troque por uma nova aventura"?',
        spokenPrompt: 'No cartaz, o que significa a expressão troque por uma nova aventura?',
        adaptedHint: 'O que o aluno vai levar para casa ao participar da feira?',
        options: [
          'Levar para casa um livro diferente que ele ainda não leu.',
          'Viajar de avião para outro país.',
          'Fazer uma corrida na quadra.',
          'Ganhar uma mochila nova.',
        ],
        expectedAnswer: 'Levar para casa um livro diferente que ele ainda não leu.',
        feedback: 'Excelente inferência! "Nova aventura" se refere a uma nova história em outro livro (SAEB D07/D08).',
      },
      {
        id: 'am2-f12-m02-q4',
        kind: 'ditado',
        prompt: 'Para fechar o desafio de escrita do 2º ano, ouça a Lumi e escreva a palavra:',
        spokenPrompt: 'Biblioteca. Escreva a palavra: biblioteca.',
        adaptedHint: 'Separe mentalmente: BI - BLI - O - TE - CA.',
        options: ['biblioteca', 'bibioteca', 'bliblioteca', 'biblioteka'],
        expectedAnswer: 'biblioteca',
        feedback: 'Parabéns, Pequeno Leitor! Você concluiu o Desafio SAEB do 2º ano!',
      },
    ],
  },
  ...GRADE_2_EXTRA_MISSIONS,
];
