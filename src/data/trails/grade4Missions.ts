import type { MultiYearMission } from '../../types/alfamundo';
import { GRADE_4_EXTRA_MISSIONS } from './grade4ExtraMissions';

/**
 * Banco pedagógico oficial da Trilha do 4º Ano – Exploradores do conhecimento.
 * Autoria pedagógica: Professora Kátia Valeria Rocha.
 * Todos os códigos BNCC seguem estritamente src/data/catalogo_bncc_saeb_alfamundo.json.
 */
export const GRADE_4_MISSIONS: MultiYearMission[] = [
  // =========================================================================
  // BIMESTRE 1 — Fases 1, 2 e 3
  // =========================================================================
  {
    missionCode: 'AM-4-F1-M01',
    gradeYear: 4,
    phaseNumber: 1,
    bimester: 1,
    title: 'Sondagem do Portal da Aprendizagem',
    subtitle: 'Verificação diagnóstica de leitura, ortografia contextual e dígrafos',
    activityType: 'sondagem_formativa',
    bnccCodes: ['EF35LP01', 'EF03LP01', 'EF03LP03', 'EF15LP03'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Bilhete da Expedição Científica',
      genre: 'Aviso escolar',
      body:
        'Atenção, exploradores do 4º ano! Na sexta-feira faremos uma caminhada de observação no bosque ao lado da escola. ' +
        'Levem caderno de anotações, lápis, lupa e garrafa de água. Vamos registrar as folhas, os ninhos e as trilhas das formigas.',
      sourceNote: 'Texto fictício pedagógico AlfaMundo (4º ano).',
    },
    questions: [
      {
        id: 'am4-f1-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Segundo o aviso, quais materiais os estudantes precisam levar para a caminhada?',
        spokenPrompt: 'Segundo o aviso, quais materiais os estudantes precisam levar para a caminhada?',
        adaptedHint: 'Releia a terceira frase do texto.',
        options: [
          'Caderno de anotações, lápis, lupa e garrafa de água',
          'Bola, apito, colete e rede',
          'Tesoura, cola, tinta e cartolina',
          'Binóculo, barraca e lanterna',
        ],
        expectedAnswer: 'Caderno de anotações, lápis, lupa e garrafa de água',
        feedback: 'Muito bem! Você localizou todas as informações explícitas com precisão.',
      },
      {
        id: 'am4-f1-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual sequência apresenta todas as palavras escritas corretamente (regularidades contextuais e dígrafos)?',
        spokenPrompt: 'Qual sequência apresenta todas as palavras escritas corretamente?',
        adaptedHint: 'Observe M antes de P/B, QU/GU e os dígrafos LH, NH, CH.',
        options: [
          'ACAMPAMENTO, BILHETE, CAMINHO, GUERREIRO',
          'ACANPAMENTO, BILIETE, CAMINIO, GEREIRO',
          'ACAMPAMENTO, BILHETE, CAMINHO, GEREIRO',
          'ACANPAMENTO, BILHETE, CAMINHO, GUERREIRO',
        ],
        expectedAnswer: 'ACAMPAMENTO, BILHETE, CAMINHO, GUERREIRO',
        feedback: 'Excelente! Todas as regularidades ortográficas estão corretas.',
      },
      {
        id: 'am4-f1-m01-q3',
        kind: 'ditado',
        prompt: 'Ouça a Lumi e escreva a palavra observando o dígrafo CH e o M antes de P:',
        spokenPrompt: 'Chimpanzé. Escreva a palavra: chimpanzé.',
        adaptedHint: 'Começa com CHIM (M antes de P), depois PAN-ZÉ (com acento agudo no É).',
        options: ['chimpanzé', 'ximpanzé', 'chinpanzé', 'chimpanze'],
        expectedAnswer: 'chimpanzé',
        feedback: 'Ótimo trabalho diagnóstico! Estamos prontos para explorar o 4º ano.',
      },
    ],
  },

  {
    missionCode: 'AM-4-F2-M01',
    gradeYear: 4,
    phaseNumber: 2,
    bimester: 1,
    title: 'O Telescópio do Parque (Vale da Fluência)',
    subtitle: 'Leitura expressiva e compreensiva de narrativa mais extensa com diálogos',
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01', 'EF04LP05', 'EF35LP21', 'EF35LP26'],
    saebCodes: [],
    estimatedMinutes: 9,
    starsReward: 14,
    questions: [
      {
        id: 'am4-f2-m01-q1',
        kind: 'fluencia_leitura',
        prompt:
          'Leia a narrativa abaixo em voz alta com precisão, ritmo equilibrado e expressividade, valorizando as vírgulas de enumeração e o diálogo:',
        spokenPrompt: 'Inicie a leitura de O Telescópio do Parque, respeitando a pontuação e a entonação.',
        adaptedHint: 'Observe as pausas breves nas vírgulas e destaque a fala da astrônoma com entusiasmo.',
        readingPassage:
          'Na noite de sábado, o parque municipal recebeu um encontro especial de astronomia. ' +
          'Famílias inteiras levaram cadeiras, mantas, lanternas e muita curiosidade para observar o céu estrelado.\n' +
          'Perto do gramado central, a astrônoma Dra. Lúcia ajustou um grande telescópio apontado para a Lua e chamou as crianças:\n' +
          '— Venham olhar bem de perto, pessoal! Conseguem enxergar as crateras e as sombras nas montanhas lunares?\n' +
          'Quando chegou a vez de Rafael, ele prendeu a respiração. A superfície prateada parecia tão próxima que ele quase estendeu a mão para tocá-la.',
        feedback: 'Excelente leitura! Agora vamos verificar a compreensão da narrativa e da pontuação.',
      },
      {
        id: 'am4-f2-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Na frase "levaram cadeiras, mantas, lanternas e muita curiosidade", para que serviram as vírgulas?',
        spokenPrompt: 'Na frase levaram cadeiras, mantas, lanternas e muita curiosidade, para que serviram as vírgulas?',
        adaptedHint: 'Observe que há uma lista de itens levados pelas famílias.',
        options: [
          'Separar os itens de uma enumeração.',
          'Indicar o início da fala de um personagem.',
          'Fazer uma pergunta ao leitor.',
          'Encerrar o texto.',
        ],
        expectedAnswer: 'Separar os itens de uma enumeração.',
        feedback: 'Perfeito! A vírgula organiza enumerações e facilita a fluência da leitura.',
      },
      {
        id: 'am4-f2-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Por que Rafael prendeu a respiração e quase estendeu a mão ao olhar pelo telescópio?',
        spokenPrompt: 'Por que Rafael prendeu a respiração ao olhar pelo telescópio?',
        adaptedHint: 'Releia a última frase da narrativa.',
        options: [
          'Porque ficou impressionado com a nitidez e a sensação de proximidade da Lua.',
          'Porque estava sentindo muito frio no gramado.',
          'Porque o telescópio estava desligado e sem lente.',
          'Porque as nuvens cobriram completamente o céu.',
        ],
        expectedAnswer: 'Porque ficou impressionado com a nitidez e a sensação de proximidade da Lua.',
        feedback: 'Ótima interpretação! Você articulou fluência leitora e compreensão profunda.',
      },
    ],
  },

  {
    missionCode: 'AM-4-F3-M01',
    gradeYear: 4,
    phaseNumber: 3,
    bimester: 1,
    title: 'Ditado Mágico: Ditongos e Sufixos',
    subtitle: 'Grafia correta de ditongos AI/EI/OU, derivados com sufixos produtivos e irregulares',
    activityType: 'ditado_magico',
    bnccCodes: ['EF04LP01', 'EF04LP02', 'EF04LP08', 'EF35LP13'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am4-f3-m01-q1',
        kind: 'ditado',
        prompt: 'Ouça a palavra com ditongo EI (mesmo quando na fala parece "e") e escreva:',
        spokenPrompt: 'Cadeira. Escreva a palavra: cadeira.',
        adaptedHint: 'Lembre-se do ditongo EI: CA - DEI - RA.',
        options: ['cadeira', 'cadera', 'cadeila', 'kadeira'],
        expectedAnswer: 'cadeira',
        feedback: 'Muito bem! Na escrita padrão mantemos o ditongo EI em CADEIRA, FEIRA e BANDEIRA.',
      },
      {
        id: 'am4-f3-m01-q2',
        kind: 'ditado',
        prompt: 'Ouça o substantivo derivado de "BELO" (terminado em -EZA com Z) e escreva:',
        spokenPrompt: 'Beleza. Escreva a palavra: beleza.',
        adaptedHint: 'Substantivos derivados de adjetivos (belo → beleza, rico → riqueza) usam Z.',
        options: ['beleza', 'belesa', 'belessa', 'belezsa'],
        expectedAnswer: 'beleza',
        feedback: 'Show! Substantivos abstratos derivados de adjetivos terminam em -EZ / -EZA (com Z).',
      },
      {
        id: 'am4-f3-m01-q3',
        kind: 'ditado',
        prompt: 'Ouça a palavra terminada em -AGEM (sempre com G) e escreva:',
        spokenPrompt: 'Viagem. Escreva a palavra: viagem.',
        adaptedHint: 'Substantivos terminados em -AGEM se escrevem com G: VI - A - GEM.',
        options: ['viagem', 'viajem', 'viagen', 'viajen'],
        expectedAnswer: 'viagem',
        feedback: 'Perfeito! Substantivos como VIAGEM, CORAGEM e PAISAGEM sempre levam G.',
      },
      {
        id: 'am4-f3-m01-q4',
        kind: 'multipla_escolha',
        prompt: 'Qual opção completa corretamente as palavras: "CORAJ___" (adjetivo) e "TRIST___" (substantivo)?',
        spokenPrompt: 'Qual opção completa corretamente corajoso e tristeza?',
        adaptedHint: 'Adjetivos em -OSO/-OSA levam S; substantivos derivados de adjetivos em -EZA levam Z.',
        options: [
          'CORAJOSO (com S) e TRISTEZA (com Z)',
          'CORAJOZO (com Z) e TRISTESA (com S)',
          'CORAJOSO (com S) e TRISTESA (com S)',
          'CORAJOZO (com Z) e TRISTEZA (com Z)',
        ],
        expectedAnswer: 'CORAJOSO (com S) e TRISTEZA (com Z)',
        feedback: 'Brilhante! Regularidades morfológicas ajudam a acertar centenas de palavras!',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 2 — Fases 4, 5 e 6
  // =========================================================================
  {
    missionCode: 'AM-4-F4-M01',
    gradeYear: 4,
    phaseNumber: 4,
    bimester: 2,
    title: 'Laboratório do Dicionário e das Paroxítonas',
    subtitle: 'Escolha de acepções no dicionário e acentuação gráfica de paroxítonas',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF04LP03', 'EF04LP04', 'EF04LP08', 'EF35LP12', 'EF35LP05'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Verbete de Dicionário: PONTO',
      genre: 'Verbete de dicionário',
      body:
        'ponto (substantivo masculino)\n' +
        '1. Sinal gráfico usado no final de frases.\n' +
        '2. Local de parada de ônibus ou transporte público.\n' +
        '3. Unidade de pontuação marcada em um jogo ou esporte.\n' +
        '4. Grau ideal de cozimento de um alimento.',
      sourceNote: 'Verbete didático AlfaMundo.',
    },
    questions: [
      {
        id: 'am4-f4-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Na frase "O bolo de cenoura já chegou ao PONTO certo no forno", qual acepção do verbete acima se aplica?',
        spokenPrompt: 'Na frase o bolo de cenoura já chegou ao ponto certo no forno, qual acepção do verbete se aplica?',
        adaptedHint: 'Leia os 4 significados numerados no verbete acima.',
        options: [
          'Acepção 4 (grau ideal de cozimento de um alimento)',
          'Acepção 1 (sinal gráfico de pontuação)',
          'Acepção 2 (local de parada de ônibus)',
          'Acepção 3 (unidade marcada em um jogo)',
        ],
        expectedAnswer: 'Acepção 4 (grau ideal de cozimento de um alimento)',
        feedback: 'Muito bem! Uma mesma palavra pode ter vários sentidos — o contexto define qual usar.',
      },
      {
        id: 'am4-f4-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual grupo contém apenas palavras PAROXÍTONAS acentuadas corretamente (terminadas em -L, -R, -I(s) ou -ÃO)?',
        spokenPrompt: 'Qual grupo contém apenas paroxítonas acentuadas corretamente?',
        adaptedHint: 'Observe a penúltima sílaba tônica em FÁCIL, AÇÚCAR, TÁXI e ÓRGÃO.',
        options: [
          'FÁCIL, AÇÚCAR, TÁXI e ÓRGÃO',
          'FACIL, ACUCAR, TAXI e ORGAO',
          'FACÍL, AÇUCÁR, TAXÍ e ORGÃO',
          'FÁCIL, AÇÚCAR, TÁXI e CAFÉ',
        ],
        expectedAnswer: 'FÁCIL, AÇÚCAR, TÁXI e ÓRGÃO',
        feedback: 'Perfeito! Paroxítonas terminadas em -L, -R, -I(s) e -ÃO(s) recebem acento gráfico (CAFÉ é oxítona!).',
      },
      {
        id: 'am4-f4-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Na frase "Os cientistas fizeram uma descoberta INÉDITA", o que significa "INÉDITA"?',
        spokenPrompt: 'Na frase os cientistas fizeram uma descoberta inédita, o que significa inédita?',
        adaptedHint: 'Pense em algo que nunca havia sido visto ou publicado antes.',
        options: [
          'Algo novo, nunca antes visto ou registrado.',
          'Algo muito antigo e repetido todos os dias.',
          'Algo feito sem cuidado.',
          'Algo escondido no fundo do mar.',
        ],
        expectedAnswer: 'Algo novo, nunca antes visto ou registrado.',
        feedback: 'Excelente ampliação de vocabulário!',
      },
    ],
  },

  {
    missionCode: 'AM-4-F5-M01',
    gradeYear: 4,
    phaseNumber: 5,
    bimester: 2,
    title: 'Oficina de Concordância e Pontuação',
    subtitle: 'Concordância verbal, concordância nominal e uso da vírgula',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF04LP06', 'EF04LP07', 'EF04LP05', 'EF35LP07'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am4-f5-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Escolha a frase em que a CONCORDÂNCIA VERBAL entre sujeito e verbo está correta:',
        spokenPrompt: 'Escolha a frase em que a concordância verbal está correta.',
        adaptedHint: 'Se o sujeito está no plural ("Os estudantes"), o verbo também precisa ficar no plural.',
        options: [
          'Os estudantes do 4º ano organizaram a feira de ciências.',
          'Os estudantes do 4º ano organizou a feira de ciências.',
          'A professora e os alunos preparou os experimentos.',
          'Nós apresentou o trabalho sobre energia solar.',
        ],
        expectedAnswer: 'Os estudantes do 4º ano organizaram a feira de ciências.',
        feedback: 'Acertou! "Os estudantes" (plural) concorda com "organizaram" (plural).',
      },
      {
        id: 'am4-f5-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Escolha a alternativa com CONCORDÂNCIA NOMINAL adequada entre artigo, substantivo e adjetivo:',
        spokenPrompt: 'Escolha a alternativa com concordância nominal adequada.',
        adaptedHint: 'Artigo, substantivo e adjetivo precisam combinar em gênero (masculino/feminino) e número (singular/plural).',
        options: [
          'As borboletas coloridas pousaram nas flores perfumadas.',
          'As borboletas colorido pousaram nas flores perfumada.',
          'Os borboletas coloridas pousaram nos flores perfumadas.',
          'A borboletas coloridas pousaram na flores perfumadas.',
        ],
        expectedAnswer: 'As borboletas coloridas pousaram nas flores perfumadas.',
        feedback: 'Perfeito! Todos os termos concordam harmoniosamente em feminino plural.',
      },
      {
        id: 'am4-f5-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Em qual frase a vírgula foi usada corretamente para separar um chamamento (vocativo)?',
        spokenPrompt: 'Em qual frase a vírgula foi usada corretamente para separar um chamamento?',
        adaptedHint: 'Quando chamamos alguém pelo nome numa frase, separamos esse nome com vírgula.',
        options: [
          'Mariana, você pode trazer o atlas geográfico?',
          'Mariana você pode, trazer o atlas geográfico?',
          'Mariana você pode trazer o atlas, geográfico?',
          'Mariana você, pode trazer o atlas geográfico?',
        ],
        expectedAnswer: 'Mariana, você pode trazer o atlas geográfico?',
        feedback: 'Excelente! "Mariana," é o vocativo (chamamento) e vem separado por vírgula.',
      },
    ],
  },

  {
    missionCode: 'AM-4-F6-M01',
    gradeYear: 4,
    phaseNumber: 6,
    bimester: 2,
    title: 'O Enigma das Pegadas no Pomar',
    subtitle: 'Informações explícitas e implícitas, causa/consequência e coesão pronominal',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP03', 'EF35LP03', 'EF35LP04', 'EF35LP05', 'EF35LP06', 'EF35LP14'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'O Enigma das Pegadas no Pomar',
      genre: 'Narrativa de investigação',
      body:
        'Durante três manhãs seguidas, dona Rosa percebeu que as goiabas mais maduras do pomar desapareciam antes mesmo do café da manhã. ' +
        'Como choveu fino durante a madrugada de quinta-feira, a terra embaixo da goiabeira ficou macia e revelou pequenas pegadas arredondadas seguindo até a cerca de bambu.\n' +
        'Curioso, seu neto Gabriel montou um ponto de observação perto da janela. Ao amanhecer, viu uma família de saguis descendo silenciosamente pelos galhos. ' +
        'Eles colhiam as frutas com destreza e as dividiam entre os filhotes. Em vez de espantá-los, dona Rosa passou a deixar uma bandeja de frutas na cerca, e o pomar ganhou visitantes encantadores.',
      sourceNote: 'Narrativa autoral fictícia AlfaMundo.',
    },
    questions: [
      {
        id: 'am4-f6-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual foi a CAUSA que permitiu o aparecimento das pegadas embaixo da goiabeira?',
        spokenPrompt: 'Qual foi a causa que permitiu o aparecimento das pegadas embaixo da goiabeira?',
        adaptedHint: 'Procure a frase que começa com "Como choveu fino...".',
        options: [
          'A chuva fina da madrugada deixou a terra macia.',
          'Gabriel espalhou areia branca no pomar.',
          'Dona Rosa lavou o chão com mangueira.',
          'O vento forte derrubou todas as folhas.',
        ],
        expectedAnswer: 'A chuva fina da madrugada deixou a terra macia.',
        feedback: 'Muito bem! Você identificou com clareza a relação de causa e consequência.',
      },
      {
        id: 'am4-f6-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'No trecho "Eles colhiam as frutas com destreza e AS dividiam entre os filhotes", o pronome "AS" retoma:',
        spokenPrompt: 'No trecho eles colhiam as frutas com destreza e as dividiam entre os filhotes, o pronome as retoma o quê?',
        adaptedHint: 'O que os saguis estavam dividindo entre os filhotes?',
        options: ['As frutas (goiabas)', 'As pegadas', 'As manhãs', 'As cercas de bambu'],
        expectedAnswer: 'As frutas (goiabas)',
        feedback: 'Perfeito! O pronome "as" substitui "as frutas" sem repetir a palavra.',
      },
      {
        id: 'am4-f6-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'No texto, a palavra "DESTREZA" significa que os saguis colhiam as frutas com:',
        spokenPrompt: 'No texto, a palavra destreza significa que os saguis colhiam as frutas com o quê?',
        adaptedHint: 'Pense em como os saguis se movem nos galhos das árvores.',
        options: ['Agilidade e habilidade', 'Lentidão e dificuldade', 'Barulho e susto', 'Tristeza e sono'],
        expectedAnswer: 'Agilidade e habilidade',
        feedback: 'Excelente inferência lexical pelo contexto!',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 3 — Fases 7, 8 e 9
  // =========================================================================
  {
    missionCode: 'AM-4-F7-M01',
    gradeYear: 4,
    phaseNumber: 7,
    bimester: 3,
    title: 'Redação das Notícias: Fato ou Opinião?',
    subtitle: 'Elementos centrais da notícia e distinção entre fatos relatados e opiniões',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF04LP14', 'EF04LP15', 'EF15LP01', 'EF35LP15'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Escola municipal inaugura horta suspensa feita com garrafas recicladas',
      genre: 'Notícia',
      body:
        'Na manhã de terça-feira (18), estudantes do 4º ano da Escola Parque das Árvores inauguraram uma horta suspensa no corredor central da unidade. ' +
        'Ao todo, foram reutilizadas 120 garrafas plásticas recolhidas pelas famílias ao longo de dois meses para o plantio de temperos como manjericão, salsinha e hortelã.\n' +
        'Segundo a diretora Clara Mendes, o projeto reduziu o descarte de plástico na comunidade. ' +
        '"Essa é a iniciativa mais criativa e emocionante que nossa escola já realizou", afirmou o estudante Thiago, de 9 anos.',
      sourceNote: 'Notícia fictícia pedagógica AlfaMundo.',
    },
    questions: [
      {
        id: 'am4-f7-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual trecho abaixo expressa uma OPINIÃO (e não um fato objetivo)?',
        spokenPrompt: 'Qual trecho abaixo expressa uma opinião e não um fato objetivo?',
        adaptedHint: 'Opiniões trazem julgamentos pessoais como "mais criativa e emocionante".',
        options: [
          '"Essa é a iniciativa mais criativa e emocionante que nossa escola já realizou."',
          'Foram reutilizadas 120 garrafas plásticas recolhidas pelas famílias.',
          'A horta suspensa foi inaugurada na manhã de terça-feira (18).',
          'Foram plantados temperos como manjericão, salsinha e hortelã.',
        ],
        expectedAnswer: '"Essa é a iniciativa mais criativa e emocionante que nossa escola já realizou."',
        feedback: 'Acertou! Fatos podem ser comprovados (120 garrafas, terça-feira); opiniões expressam pontos de vista.',
      },
      {
        id: 'am4-f7-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Quais elementos clássicos da notícia aparecem logo no primeiro parágrafo (lide)?',
        spokenPrompt: 'Quais elementos clássicos da notícia aparecem logo no primeiro parágrafo?',
        adaptedHint: 'Verifique: QUEM fez, O QUÊ fez, ONDE e QUANDO.',
        options: [
          'Quem (alunos do 4º ano), o quê (inauguraram horta suspensa), onde (corredor central) e quando (terça-feira).',
          'Apenas uma lista de ingredientes e o modo de preparo.',
          'Um diálogo entre animais falantes na floresta.',
          'Versos com rimas e refrão musical.',
        ],
        expectedAnswer:
          'Quem (alunos do 4º ano), o quê (inauguraram horta suspensa), onde (corredor central) e quando (terça-feira).',
        feedback: 'Perfeito! O primeiro parágrafo da notícia (lide) resume os dados essenciais do acontecimento.',
      },
      {
        id: 'am4-f7-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual foi o benefício ambiental mencionado pela diretora Clara Mendes?',
        spokenPrompt: 'Qual foi o benefício ambiental mencionado pela diretora Clara Mendes?',
        adaptedHint: 'Releia a primeira frase do segundo parágrafo.',
        options: [
          'Reduziu o descarte de plástico na comunidade.',
          'Aumentou o consumo de energia elétrica.',
          'Substituiu todos os livros da biblioteca.',
          'Diminuiu o tempo do recreio escolar.',
        ],
        expectedAnswer: 'Reduziu o descarte de plástico na comunidade.',
        feedback: 'Excelente leitura crítica e atenta aos detalhes!',
      },
    ],
  },

  {
    missionCode: 'AM-4-F8-M01',
    gradeYear: 4,
    phaseNumber: 8,
    bimester: 3,
    title: 'Estação da Ciência: As Cores das Folhas e os Dados',
    subtitle: 'Leitura de texto de divulgação científica infantil integrado a tabela de dados',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF04LP19', 'EF04LP20', 'EF15LP02', 'EF15LP04', 'EF15LP18'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Por que as plantas são verdes? + Tabela de Observação',
      genre: 'Divulgação científica com tabela',
      body:
        'A cor verde da maioria das folhas vem de uma substância chamada clorofila. ' +
        'Ela funciona como um painel solar natural: absorve a luz do Sol e ajuda a planta a produzir seu próprio alimento, num processo chamado fotossíntese.\n\n' +
        'Tabela — Registro de crescimento de mudas de feijão em 14 dias (Experimento da Turma):\n' +
        '• Vaso A (luz solar direta + água): 18 cm de altura | folhas verde-escuras\n' +
        '• Vaso B (sombra parcial + água): 11 cm de altura | folhas verde-claras\n' +
        '• Vaso C (armário escuro + água): 5 cm de altura | folhas amareladas',
      sourceNote: 'Texto e dados fictícios pedagógicos AlfaMundo.',
    },
    questions: [
      {
        id: 'am4-f8-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'De acordo com o texto de divulgação científica, qual é a função da clorofila?',
        spokenPrompt: 'De acordo com o texto, qual é a função da clorofila?',
        adaptedHint: 'Releia a segunda frase do primeiro parágrafo.',
        options: [
          'Absorver a luz do Sol e ajudar a planta a produzir seu próprio alimento.',
          'Fazer as sementes voarem com o vento.',
          'Proteger o vaso contra a chuva forte.',
          'Deixar as folhas sempre secas no escuro.',
        ],
        expectedAnswer: 'Absorver a luz do Sol e ajudar a planta a produzir seu próprio alimento.',
        feedback: 'Muito bem! Você compreendeu o conceito científico explicado no texto.',
      },
      {
        id: 'am4-f8-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Comparando o texto com a Tabela de Observação, por que as folhas do Vaso C ficaram amareladas?',
        spokenPrompt: 'Comparando o texto com a tabela, por que as folhas do vaso C ficaram amareladas?',
        adaptedHint: 'Veja onde o Vaso C ficou guardado e o que a clorofila precisa para atuar.',
        options: [
          'Porque a muda ficou no armário escuro, sem luz solar para ativar bem a clorofila.',
          'Porque ninguém colocou água no Vaso C.',
          'Porque o feijão nunca cresce com luz solar.',
          'Porque o Vaso C cresceu 18 cm rápido demais.',
        ],
        expectedAnswer: 'Porque a muda ficou no armário escuro, sem luz solar para ativar bem a clorofila.',
        feedback: 'Brilhante! Você articulou o texto verbal aos dados da tabela (leitura multissemiótica).',
      },
      {
        id: 'am4-f8-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Para que serve a tabela incluída abaixo do texto?',
        spokenPrompt: 'Para que serve a tabela incluída abaixo do texto?',
        adaptedHint: 'Observe como os resultados dos três vasos estão organizados.',
        options: [
          'Organizar e comparar de forma clara os resultados do experimento entre os três vasos.',
          'Contar uma piada sobre plantas.',
          'Substituir a necessidade de ler o título.',
          'Mostrar o preço dos vasos na loja.',
        ],
        expectedAnswer: 'Organizar e comparar de forma clara os resultados do experimento entre os três vasos.',
        feedback: 'Excelente! Gráficos e tabelas tornam comparações científicas muito mais rápidas de ler.',
      },
    ],
  },

  {
    missionCode: 'AM-4-F9-M01',
    gradeYear: 4,
    phaseNumber: 9,
    bimester: 3,
    title: 'Universo dos Textos: Carta e Variedades Linguísticas',
    subtitle: 'Leitura de carta de reclamação, respeito às variedades linguísticas e foco narrativo',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF04LP10', 'EF15LP14', 'EF15LP15', 'EF35LP11', 'EF35LP29', 'EF35LP31'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Carta à Associação de Moradores',
      genre: 'Carta de reclamação / solicitação',
      body:
        'Belo Horizonte, 10 de setembro.\n\n' +
        'Prezados representantes da Associação do Bairro Primavera,\n\n' +
        'Nós, estudantes do 4º ano, escrevemos esta carta para solicitar o conserto do bebedouro da pracinha onde brincamos após a escola. ' +
        'Há duas semanas a torneira está vazando, o que desperdiça água limpa e impede as crianças de beberem com conforto.\n' +
        'Agradecemos desde já a atenção e aguardamos uma resposta breve.\n\n' +
        'Atenciosamente,\n' +
        'Turma do 4º ano B',
      sourceNote: 'Carta fictícia pedagógica AlfaMundo.',
    },
    questions: [
      {
        id: 'am4-f9-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Por que a turma usou expressões como "Prezados representantes" e "Atenciosamente" nessa carta?',
        spokenPrompt: 'Por que a turma usou expressões como prezados representantes e atenciosamente nessa carta?',
        adaptedHint: 'Pense em quem vai receber a carta: é um amigo íntimo ou uma instituição do bairro?',
        options: [
          'Porque a situação exige uma linguagem mais formal e respeitosa voltada a uma associação.',
          'Porque não existem outras palavras em Português.',
          'Porque cartas nunca podem ser educadas.',
          'Porque a carta foi escrita como uma cantiga de roda.',
        ],
        expectedAnswer:
          'Porque a situação exige uma linguagem mais formal e respeitosa voltada a uma associação.',
        feedback: 'Perfeito! Adequamos o registro da linguagem (mais formal ou mais informal) conforme o interlocutor.',
      },
      {
        id: 'am4-f9-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'No Brasil, uma mesma raiz pode ser chamada de "mandioca", "aipim" ou "macaxeira" dependendo da região. O que isso demonstra?',
        spokenPrompt: 'Mandioca, aipim e macaxeira nomeiam o mesmo alimento em regiões diferentes. O que isso demonstra?',
        adaptedHint: 'Pense na riqueza cultural das diferentes regiões brasileiras.',
        options: [
          'A riqueza das variedades linguísticas regionais do Brasil, todas igualmente legítimas.',
          'Que apenas uma região do país fala Português corretamente.',
          'Que são três alimentos completamente diferentes.',
          'Que não devemos usar palavras regionais em nenhuma conversa.',
        ],
        expectedAnswer: 'A riqueza das variedades linguísticas regionais do Brasil, todas igualmente legítimas.',
        feedback: 'Maravilha! Valorizar a diversidade linguística é respeitar a cultura de cada região.',
      },
      {
        id: 'am4-f9-m01-q3',
        kind: 'multipla_escolha',
        prompt: 'Qual problema motivou os alunos a escreverem a carta à Associação de Moradores?',
        spokenPrompt: 'Qual problema motivou os alunos a escreverem a carta?',
        adaptedHint: 'Releia o corpo da carta.',
        options: [
          'O vazamento na torneira do bebedouro da pracinha, causando desperdício de água.',
          'A falta de árvores no pátio interno da escola.',
          'O horário de abertura da biblioteca municipal.',
          'A pintura dos bancos da quadra esportiva.',
        ],
        expectedAnswer: 'O vazamento na torneira do bebedouro da pracinha, causando desperdício de água.',
        feedback: 'Excelente! A escrita também é ferramenta de cidadania.',
      },
    ],
  },

  // =========================================================================
  // BIMESTRE 4 — Fases 10, 11 e 12
  // =========================================================================
  {
    missionCode: 'AM-4-F10-M01',
    gradeYear: 4,
    phaseNumber: 10,
    bimester: 4,
    title: 'Ponte da Coesão e dos Conectivos',
    subtitle: 'Substituições lexicais, pronomes e conectivos para fluidez do texto',
    activityType: 'jogo_interativo',
    bnccCodes: ['EF35LP06', 'EF35LP08', 'EF35LP09', 'EF35LP14'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    questions: [
      {
        id: 'am4-f10-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Leia: "O tucano pousou na árvore. O tucano abriu o bico colorido. O tucano voou para longe." Qual versão melhora a coesão evitando repetições desnecessárias?',
        spokenPrompt: 'Qual versão melhora a coesão evitando repetir a palavra tucano três vezes?',
        adaptedHint: 'Procure a opção que usa substituição lexical ("a ave") ou pronome ("ele").',
        options: [
          'O tucano pousou na árvore, abriu o bico colorido e, em seguida, a ave voou para longe.',
          'O tucano pousou na árvore e o tucano abriu o bico do tucano.',
          'Pousou, abriu, voou, tucano, tucano.',
          'A árvore voou para longe com o bico colorido.',
        ],
        expectedAnswer:
          'O tucano pousou na árvore, abriu o bico colorido e, em seguida, a ave voou para longe.',
        feedback: 'Show! Substituir "o tucano" por "a ave" e usar conectivos deixa o texto muito mais elegante.',
      },
      {
        id: 'am4-f10-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Qual conectivo expressa CONCLUSÃO na frase: "A equipe pesquisou bastante e testou o protótipo; ___, a apresentação foi um sucesso."',
        spokenPrompt: 'Qual conectivo expressa conclusão na frase?',
        adaptedHint: 'Pense em uma palavra que significa "por isso" / "em consequência".',
        options: ['portanto', 'entretanto', 'embora', 'senão'],
        expectedAnswer: 'portanto',
        feedback: 'Acertou! "Portanto" introduz uma conclusão lógica do que foi dito antes.',
      },
      {
        id: 'am4-f10-m01-q3',
        kind: 'ordenacao',
        prompt: 'Ordene os trechos para formar um parágrafo informativo claro e coeso:',
        spokenPrompt: 'Ordene os trechos para formar um parágrafo informativo claro e coeso.',
        adaptedHint: 'Comece por "As árvores urbanas" e termine por "mais frescas.".',
        orderTokens: [
          'tornam as cidades',
          'além de oferecerem sombra,',
          'As árvores urbanas',
          'e, por isso,',
          'filtram o ar',
          'mais frescas.',
        ],
        expectedAnswer: 'As árvores urbanas além de oferecerem sombra, filtram o ar e, por isso, tornam as cidades mais frescas.',
        feedback: 'Excelente construção de parágrafo com conectivos de adição e conclusão!',
      },
    ],
  },

  {
    missionCode: 'AM-4-F11-M01',
    gradeYear: 4,
    phaseNumber: 11,
    bimester: 4,
    title: 'Arena dos Argumentos e Revisão',
    subtitle: 'Posicionamento fundamentado e revisão de concordância, ortografia e pontuação',
    activityType: 'compreensao_texto',
    bnccCodes: ['EF15LP10', 'EF35LP15', 'EF15LP06', 'EF04LP06', 'EF04LP07', 'EF35LP07'],
    saebCodes: [],
    estimatedMinutes: 8,
    starsReward: 12,
    baseText: {
      title: 'Debate na Sala: Recreio com Jogos de Tabuleiro?',
      genre: 'Opinião escolar',
      body:
        'Durante a assembleia do 4º ano, a turma discutiu se deveria montar uma mesa de jogos de tabuleiro no pátio durante o recreio.\n' +
        'Sofia defendeu a ideia: "Os jogos de xadrez, dama e trilha ajudam a exercitar o raciocínio e permitem que quem prefere atividades mais calmas também se divirta com os colegas."',
      sourceNote: 'Texto fictício pedagógico AlfaMundo.',
    },
    questions: [
      {
        id: 'am4-f11-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Qual argumento Sofia utilizou para defender a mesa de jogos de tabuleiro no recreio?',
        spokenPrompt: 'Qual argumento Sofia utilizou para defender a mesa de jogos de tabuleiro no recreio?',
        adaptedHint: 'Releia a fala de Sofia entre aspas.',
        options: [
          'Os jogos exercitam o raciocínio e incluem colegas que preferem atividades mais calmas.',
          'Os jogos vão proibir todas as outras brincadeiras do pátio.',
          'Os tabuleiros são mais caros que as bolas de futebol.',
          'Ninguém gosta de conversar durante o recreio.',
        ],
        expectedAnswer:
          'Os jogos exercitam o raciocínio e incluem colegas que preferem atividades mais calmas.',
        feedback: 'Muito bem! Bons argumentos explicam o PORQUÊ de uma opinião com razões concretas.',
      },
      {
        id: 'am4-f11-m01-q2',
        kind: 'multipla_escolha',
        prompt: 'Revise a frase escrita no rascunho de um colega: "Os jogos de tabuleiro ajuda os aluno a pensar melhor". Qual é a revisão correta?',
        spokenPrompt: 'Qual é a revisão correta para a frase: os jogos de tabuleiro ajuda os aluno a pensar melhor?',
        adaptedHint: 'Verifique a concordância verbal ("ajuda" → "ajudam") e nominal ("os aluno" → "os alunos").',
        options: [
          'Os jogos de tabuleiro ajudam os alunos a pensar melhor.',
          'O jogos de tabuleiro ajuda os alunos a pensar melhor.',
          'Os jogos de tabuleiro ajudam o alunos a pensar melhor.',
          'Os jogo de tabuleiro ajudam os aluno a pensar melhor.',
        ],
        expectedAnswer: 'Os jogos de tabuleiro ajudam os alunos a pensar melhor.',
        feedback: 'Perfeito! A revisão garante concordância verbal, nominal e pontuação final.',
      },
    ],
  },

  {
    missionCode: 'AM-4-F12-M01',
    gradeYear: 4,
    phaseNumber: 12,
    bimester: 4,
    title: 'Castelo dos Autores – Reportagem ou Narrativa',
    subtitle: 'Planejamento, produção coesa em parágrafos, revisão e edição final',
    activityType: 'producao_revisao',
    bnccCodes: ['EF15LP05', 'EF15LP06', 'EF15LP07', 'EF35LP07', 'EF35LP08', 'EF35LP09', 'EF35LP25'],
    saebCodes: [],
    estimatedMinutes: 12,
    starsReward: 15,
    questions: [
      {
        id: 'am4-f12-m01-q1',
        kind: 'multipla_escolha',
        prompt: 'Antes de começar a escrever no Castelo dos Autores, qual é a ordem recomendada das etapas da produção textual?',
        spokenPrompt: 'Qual é a ordem recomendada das etapas da produção textual?',
        adaptedHint: 'Primeiro pensamos no que escrever, depois escrevemos, revisamos e editamos.',
        options: [
          'Planejar → Escrever a 1ª versão → Reler e revisar → Editar a versão final',
          'Editar a versão final → Planejar → Apagar tudo',
          'Escrever sem parar → Nunca reler o que escreveu',
          'Escolher apenas o título e deixar o resto em branco',
        ],
        expectedAnswer: 'Planejar → Escrever a 1ª versão → Reler e revisar → Editar a versão final',
        feedback: 'Isso mesmo! Todo grande autor planeja, escreve, revisa e edita seu texto.',
      },
      {
        id: 'am4-f12-m01-q2',
        kind: 'producao_guiada',
        prompt:
          'Escreva um texto de 2 a 3 parágrafos relatando uma descoberta científica curiosa ou uma aventura de exploração vivida por um personagem criado por você. Use conectivos, concordância adequada e boa pontuação!',
        spokenPrompt:
          'Escreva um texto de dois a três parágrafos relatando uma descoberta científica curiosa ou uma aventura de exploração. Revise a concordância e a pontuação antes de finalizar.',
        adaptedHint:
          'Parágrafo 1: apresente quem, onde e o que despertou a curiosidade. Parágrafo 2: conte a investigação ou descoberta. Parágrafo 3: conclua com o que aprenderam.',
        writingChecklist: [
          'Organizei o texto em 2 ou mais parágrafos com início, desenvolvimento e conclusão.',
          'Evitei repetições excessivas usando pronomes e sinônimos.',
          'Revisei concordância verbal/nominal, acentuação e uso de vírgulas/pontos.',
          'Dei clareza e capricho para que qualquer leitor compreenda minha história.',
        ],
        feedback: 'Parabéns, Autor do 4º Ano! Sua produção foi registrada no portfólio digital da turma!',
      },
    ],
  },

  {
    missionCode: 'AM-4-F12-M02',
    gradeYear: 4,
    phaseNumber: 12,
    bimester: 4,
    title: 'A Expedição do Rio Claro (Fluência Final)',
    subtitle: 'Sustentação da fluência e compreensão em texto informativo-narrativo mais extenso',
    activityType: 'fluencia_multifatorial',
    bnccCodes: ['EF35LP01', 'EF04LP19', 'EF35LP03'],
    saebCodes: [],
    estimatedMinutes: 9,
    starsReward: 15,
    questions: [
      {
        id: 'am4-f12-m02-q1',
        kind: 'fluencia_leitura',
        prompt:
          'Leia o texto abaixo em voz alta mantendo ritmo constante, precisão nas palavras mais longas e expressividade:',
        spokenPrompt: 'Inicie a leitura de A Expedição do Rio Claro com calma, clareza e atenção ao sentido.',
        adaptedHint: 'Divida a leitura por frases completas, respirando nos pontos finais e vírgulas.',
        readingPassage:
          'O Rio Claro nasce no alto de uma serra coberta por mata nativa e percorre quilômetros até abastecer várias cidades da região. ' +
          'Em uma aula de campo, os alunos do 4º ano observaram como as raízes das árvores na margem — conhecidas como mata ciliar — seguram a terra e evitam que a areia assoreie o leito do rio.\n' +
          'Além disso, a bióloga que acompanhava o grupo mostrou pequenos peixes transparentes nadando perto das pedras. ' +
          'Ela explicou que a presença daqueles peixes é um ótimo sinal: significa que a água continua oxigenada e saudável graças ao cuidado da comunidade.',
        feedback: 'Leitura excelente! Responda à questão final para completar sua jornada do 4º ano.',
      },
      {
        id: 'am4-f12-m02-q2',
        kind: 'multipla_escolha',
        prompt: 'Segundo o texto, qual é o papel da mata ciliar nas margens do Rio Claro?',
        spokenPrompt: 'Segundo o texto, qual é o papel da mata ciliar nas margens do Rio Claro?',
        adaptedHint: 'Releia a segunda frase do primeiro parágrafo.',
        options: [
          'Segurar a terra com suas raízes e evitar que a areia assoreie o leito do rio.',
          'Impedir que a luz do Sol chegue até as cidades.',
          'Servir de ponte de concreto para carros e caminhões.',
          'Secar a água do rio durante o verão.',
        ],
        expectedAnswer: 'Segurar a terra com suas raízes e evitar que a areia assoreie o leito do rio.',
        feedback: 'Parabéns, Explorador do Conhecimento! Você concluiu a Trilha do 4º Ano!',
      },
    ],
  },
  ...GRADE_4_EXTRA_MISSIONS,
];
