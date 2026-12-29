import type { BimesterCoursePlan } from './curriculum';
import { COURSE_PLAN_1ANO, PHONEME_CARDS, READING_NOTEBOOK_DAYS } from './curriculum';
import {
  DIAGNOSTIC_DICTATION_DECKS,
  type DiagnosticDictationDeck,
} from '../lib/psychogenesisClassifier';
import type {
  GradeYear,
  PhonemeCard,
  ReadingBank,
  ReadingNotebookDay,
} from '../types/alfamundo';

export interface MultiYearTracingItem {
  id: string;
  label: string;
  displayText: string;
  lowerText: string;
  emoji: string;
  focusTag: string;
  strokeHint: string;
  spokenPrompt: string;
  promptKey: string;
}

const MULTI_YEAR_SEED_TS = '2026-12-29T12:00:00.000Z';

// ============================================================================
// 1. CADERNO DE LEITURA MULTI-ANO (2º ao 5º ano — 4 bimestres × 10 itens/ano)
// ============================================================================
export const MULTI_YEAR_NOTEBOOK_DAYS: Record<Exclude<GradeYear, 1>, ReadingNotebookDay[]> = {
  2: [
    {
      id: 'caderno-2ano-bim1',
      bimester: 1,
      cncaCycle: '2º Ano • 1º Bimestre (BNCC EF02LP02 / EF02LP04)',
      title: '1º Bim — Sílabas Complexas (CCV e CVC)',
      subtitle: '10 palavras com encontros consonantais e sílabas travadas para consolidar a decodificação.',
      phonicFocus: 'BR, PR, TR, CR, FL, PL e travas com R/S/L/N',
      words: [
        { word: 'PRATO', syllables: ['PRA', 'TO'], emoji: '🍽️', tip: 'Encontro PR na primeira sílaba.', promptKey: 'nb2_b1_prato' },
        { word: 'BRINCO', syllables: ['BRIN', 'CO'], emoji: '💎', tip: 'Sílaba BRIN com encontro BR + N nasal.', promptKey: 'nb2_b1_brinco' },
        { word: 'ESTRELA', syllables: ['ES', 'TRE', 'LA'], emoji: '⭐', tip: 'Combina VC (ES), CCV (TRE) e CV (LA).', promptKey: 'nb2_b1_estrela' },
        { word: 'FLORESTA', syllables: ['FLO', 'RES', 'TA'], emoji: '🌳', tip: 'Encontro FL e sílaba travada RES.', promptKey: 'nb2_b1_floresta' },
        { word: 'CASTELO', syllables: ['CAS', 'TE', 'LO'], emoji: '🏰', tip: 'Sílaba inicial travada com S (CAS).', promptKey: 'nb2_b1_castelo' },
        { word: 'PLANETA', syllables: ['PLA', 'NE', 'TA'], emoji: '🪐', tip: 'Encontro PL no início da palavra.', promptKey: 'nb2_b1_planeta' },
        { word: 'CRIANÇA', syllables: ['CRI', 'AN', 'ÇA'], emoji: '👧', tip: 'Encontro CR e uso de Ç antes de A.', promptKey: 'nb2_b1_crianca' },
        { word: 'TRATOR', syllables: ['TRA', 'TOR'], emoji: '🚜', tip: 'Encontro TR e final travado com R.', promptKey: 'nb2_b1_trator' },
        { word: 'PORTA', syllables: ['POR', 'TA'], emoji: '🚪', tip: 'Sílaba POR travada com R.', promptKey: 'nb2_b1_porta' },
        { word: 'CADERNO', syllables: ['CA', 'DER', 'NO'], emoji: '📓', tip: 'Sílaba medial travada DER.', promptKey: 'nb2_b1_caderno' },
      ],
    },
    {
      id: 'caderno-2ano-bim2',
      bimester: 2,
      cncaCycle: '2º Ano • 2º Bimestre (BNCC EF02LP03 / EF02LP05)',
      title: '2º Bim — Ortografia: M/N, R/RR e Nasalidade',
      subtitle: '10 palavras para fixar M antes de P/B, til (~), NH, LH e R/RR.',
      phonicFocus: 'M antes de P/B, til, dígrafos CH/LH/NH e R/RR',
      words: [
        { word: 'TAMBOR', syllables: ['TAM', 'BOR'], emoji: '🥁', tip: 'Sempre M antes da letra B.', promptKey: 'nb2_b2_tambor' },
        { word: 'CAMPO', syllables: ['CAM', 'PO'], emoji: '🌾', tip: 'Sempre M antes da letra P.', promptKey: 'nb2_b2_campo' },
        { word: 'CORAÇÃO', syllables: ['CO', 'RA', 'ÇÃO'], emoji: '❤️', tip: 'Som nasal marcado pelo til em ÃO.', promptKey: 'nb2_b2_coracao' },
        { word: 'PASSARINHO', syllables: ['PAS', 'SA', 'RI', 'NHO'], emoji: '🐦', tip: 'SS se separa na sílaba e NH fica junto.', promptKey: 'nb2_b2_passarinho' },
        { word: 'CARROÇA', syllables: ['CAR', 'RO', 'ÇA'], emoji: '🐴', tip: 'RR forte entre vogais e Ç antes de A.', promptKey: 'nb2_b2_carroca' },
        { word: 'CHUVA', syllables: ['CHU', 'VA'], emoji: '🌧️', tip: 'Dígrafo CH com som de X.', promptKey: 'nb2_b2_chuva' },
        { word: 'COELHO', syllables: ['CO', 'E', 'LHO'], emoji: '🐇', tip: 'Dígrafo LH na última sílaba.', promptKey: 'nb2_b2_coelho' },
        { word: 'BALÃO', syllables: ['BA', 'LÃO'], emoji: '🎈', tip: 'Final nasal ÃO com til sobre o A.', promptKey: 'nb2_b2_balao' },
        { word: 'LIMPEZA', syllables: ['LIM', 'PE', 'ZA'], emoji: '✨', tip: 'M antes de P na primeira sílaba.', promptKey: 'nb2_b2_limpeza' },
        { word: 'GUITARRA', syllables: ['GUI', 'TAR', 'RA'], emoji: '🎸', tip: 'Dígrafos GU e RR na mesma palavra.', promptKey: 'nb2_b2_guitarra' },
      ],
    },
    {
      id: 'caderno-2ano-bim3',
      bimester: 3,
      cncaCycle: '2º Ano • 3º Bimestre (BNCC EF02LP08 / EF02LP10)',
      title: '3º Bim — Sinônimos, Antônimos e Pontuação',
      subtitle: '10 palavras frequentes em bilhetes, tirinhas e textos informativos curtos.',
      phonicFocus: 'Vocabulário cotidiano, prefixo IN-/IM- e leitura expressiva',
      words: [
        { word: 'BILHETE', syllables: ['BI', 'LHE', 'TE'], emoji: '📝', tip: 'Gênero curto para dar um recado.', promptKey: 'nb2_b3_bilhete' },
        { word: 'CONVITE', syllables: ['CON', 'VI', 'TE'], emoji: '💌', tip: 'Sempre informa data, hora e local.', promptKey: 'nb2_b3_convite' },
        { word: 'ALEGRIA', syllables: ['A', 'LE', 'GRI', 'A'], emoji: '😄', tip: 'Encontro consonantal GR no meio.', promptKey: 'nb2_b3_alegria' },
        { word: 'INFELIZ', syllables: ['IN', 'FE', 'LIZ'], emoji: '😕', tip: 'Prefixo IN- forma o antônimo de feliz.', promptKey: 'nb2_b3_infeliz' },
        { word: 'AMIZADE', syllables: ['A', 'MI', 'ZA', 'DE'], emoji: '🤝', tip: 'Letra Z entre vogais.', promptKey: 'nb2_b3_amizade' },
        { word: 'PERGUNTA', syllables: ['PER', 'GUN', 'TA'], emoji: '❓', tip: 'Termina com ponto de interrogação.', promptKey: 'nb2_b3_pergunta' },
        { word: 'SURPRESA', syllables: ['SUR', 'PRE', 'SA'], emoji: '🎉', tip: 'S com som de Z entre vogais.', promptKey: 'nb2_b3_surpresa' },
        { word: 'HISTÓRIA', syllables: ['HIS', 'TÓ', 'RI', 'A'], emoji: '📖', tip: 'H inicial mudo e acento agudo no Ó.', promptKey: 'nb2_b3_historia' },
        { word: 'DESENHO', syllables: ['DE', 'SE', 'NHO'], emoji: '🎨', tip: 'S entre vogais e dígrafo NH.', promptKey: 'nb2_b3_desenho' },
        { word: 'CURIOSO', syllables: ['CU', 'RI', 'O', 'SO'], emoji: '🔎', tip: 'Adjetivo terminado em -OSO.', promptKey: 'nb2_b3_curioso' },
      ],
    },
    {
      id: 'caderno-2ano-bim4',
      bimester: 4,
      cncaCycle: '2º Ano • 4º Bimestre (BNCC EF02LP26 / SAEB D01–D08)',
      title: '4º Bim — Leitura Autônoma e Pequenas Narrativas',
      subtitle: '10 palavras essenciais para compreensão de fábulas, poemas e relatos.',
      phonicFocus: 'Leitura autônoma, compreensão global e fluência expressiva',
      words: [
        { word: 'AVENTURA', syllables: ['A', 'VEN', 'TU', 'RA'], emoji: '🧭', tip: 'N antes de T na sílaba VEN.', promptKey: 'nb2_b4_aventura' },
        { word: 'BIBLIOTECA', syllables: ['BI', 'BLI', 'O', 'TE', 'CA'], emoji: '📚', tip: 'Encontro BL na segunda sílaba.', promptKey: 'nb2_b4_biblioteca' },
        { word: 'PERSONAGEM', syllables: ['PER', 'SO', 'NA', 'GEM'], emoji: '🦊', tip: 'Quem participa das ações da narrativa.', promptKey: 'nb2_b4_personagem' },
        { word: 'NATUREZA', syllables: ['NA', 'TU', 'RE', 'ZA'], emoji: '🌿', tip: 'Final -EZA escrito com Z.', promptKey: 'nb2_b4_natureza' },
        { word: 'DESCOBERTA', syllables: ['DES', 'CO', 'BER', 'TA'], emoji: '💡', tip: 'Duas sílabas travadas: DES e BER.', promptKey: 'nb2_b4_descoberta' },
        { word: 'BORBOLETA', syllables: ['BOR', 'BO', 'LE', 'TA'], emoji: '🦋', tip: 'Sílaba inicial BOR com R.', promptKey: 'nb2_b4_borboleta' },
        { word: 'CAMINHADA', syllables: ['CA', 'MI', 'NHA', 'DA'], emoji: '🥾', tip: 'Dígrafo NH na terceira sílaba.', promptKey: 'nb2_b4_caminhada' },
        { word: 'COMPANHEIRO', syllables: ['COM', 'PA', 'NHEI', 'RO'], emoji: '🤗', tip: 'M antes de P e dígrafo NH.', promptKey: 'nb2_b4_companheiro' },
        { word: 'IMAGINAÇÃO', syllables: ['I', 'MA', 'GI', 'NA', 'ÇÃO'], emoji: '🌈', tip: 'G antes de I e terminação -ÇÃO.', promptKey: 'nb2_b4_imaginacao' },
        { word: 'ESCRITOR', syllables: ['ES', 'CRI', 'TOR'], emoji: '✍️', tip: 'Encontro CR e final travado em R.', promptKey: 'nb2_b4_escritor' },
      ],
    },
  ],

  3: [
    {
      id: 'caderno-3ano-bim1',
      bimester: 1,
      cncaCycle: '3º Ano • 1º Bimestre (BNCC EF03LP01 / EF03LP02)',
      title: '1º Bim — Ortografia Contextual (G/GU, C/QU, S/SS)',
      subtitle: '10 palavras para dominar regularidades contextuais do 3º ano.',
      phonicFocus: 'G/GU, C/QU, R/RR, S/SS e nasalização',
      words: [
        { word: 'FOGUETE', syllables: ['FO', 'GUE', 'TE'], emoji: '🚀', tip: 'GU mantém o som forte antes de E.', promptKey: 'nb3_b1_foguete' },
        { word: 'AQUECIMENTO', syllables: ['A', 'QUE', 'CI', 'MEN', 'TO'], emoji: '☀️', tip: 'QU antes de E e C suave antes de I.', promptKey: 'nb3_b1_aquecimento' },
        { word: 'GIRASSOL', syllables: ['GI', 'RAS', 'SOL'], emoji: '🌻', tip: 'G antes de I e SS entre vogais.', promptKey: 'nb3_b1_girassol' },
        { word: 'CARROSSEL', syllables: ['CAR', 'ROS', 'SEL'], emoji: '🎠', tip: 'Combina RR e SS na mesma palavra!', promptKey: 'nb3_b1_carrossel' },
        { word: 'BRINQUEDO', syllables: ['BRIN', 'QUE', 'DO'], emoji: '🧸', tip: 'Encontro BR e dígrafo QU.', promptKey: 'nb3_b1_brinquedo' },
        { word: 'PINGUIM', syllables: ['PIN', 'GUIM'], emoji: '🐧', tip: 'O U é pronunciado em GUIM.', promptKey: 'nb3_b1_pinguim' },
        { word: 'BÚSSOLA', syllables: ['BÚS', 'SO', 'LA'], emoji: '🧭', tip: 'Proparoxítona: sempre acentuada!', promptKey: 'nb3_b1_bussola' },
        { word: 'GUERREIRO', syllables: ['GUER', 'REI', 'RO'], emoji: '🛡️', tip: 'GU antes de E e RR entre vogais.', promptKey: 'nb3_b1_guerreiro' },
        { word: 'PRESENTE', syllables: ['PRE', 'SEN', 'TE'], emoji: '🎁', tip: 'S entre vogais tem som de Z.', promptKey: 'nb3_b1_presente' },
        { word: 'CHOCOLATE', syllables: ['CHO', 'CO', 'LA', 'TE'], emoji: '🍫', tip: 'Dígrafo CH inicial.', promptKey: 'nb3_b1_chocolate' },
      ],
    },
    {
      id: 'caderno-3ano-bim2',
      bimester: 2,
      cncaCycle: '3º Ano • 2º Bimestre (BNCC EF03LP04 / EF03LP06)',
      title: '2º Bim — Sílaba Tônica e Acentuação Gráfica',
      subtitle: '10 palavras oxítonas, paroxítonas e proparoxítonas para leitura com ritmo.',
      phonicFocus: 'Sílaba tônica, acento agudo e circunflexo',
      words: [
        { word: 'LÂMPADA', syllables: ['LÂM', 'PA', 'DA'], emoji: '💡', tip: 'Proparoxítona com acento circunflexo.', promptKey: 'nb3_b2_lampada' },
        { word: 'PÁSSARO', syllables: ['PÁS', 'SA', 'RO'], emoji: '🐦', tip: 'Proparoxítona com SS e acento agudo.', promptKey: 'nb3_b2_passaro' },
        { word: 'CAFÉ', syllables: ['CA', 'FÉ'], emoji: '☕', tip: 'Oxítona terminada em E acentuada.', promptKey: 'nb3_b2_cafe' },
        { word: 'VOCÊ', syllables: ['VO', 'CÊ'], emoji: '🫵', tip: 'Oxítona com som fechado (acento circunflexo).', promptKey: 'nb3_b2_voce' },
        { word: 'ÁRVORE', syllables: ['ÁR', 'VO', 'RE'], emoji: '🌲', tip: 'Antepenúltima sílaba forte: proparoxítona.', promptKey: 'nb3_b2_arvore' },
        { word: 'FÁBULA', syllables: ['FÁ', 'BU', 'LA'], emoji: '🐢', tip: 'Narrativa curta com ensinamento moral.', promptKey: 'nb3_b2_fabula' },
        { word: 'RELÓGIO', syllables: ['RE', 'LÓ', 'GIO'], emoji: '⏰', tip: 'Paroxítona terminada em ditongo.', promptKey: 'nb3_b2_relogio' },
        { word: 'MÚSICA', syllables: ['MÚ', 'SI', 'CA'], emoji: '🎵', tip: 'Proparoxítona com S com som de Z.', promptKey: 'nb3_b2_musica' },
        { word: 'SOFÁ', syllables: ['SO', 'FÁ'], emoji: '🛋️', tip: 'Oxítona terminada em A.', promptKey: 'nb3_b2_sofa' },
        { word: 'CADÁVER', syllables: ['CA', 'DÁ', 'VER'], emoji: '📜', tip: 'Paroxítona terminada em R (como AÇÚCAR).', promptKey: 'nb3_b2_cadaver' },
      ],
    },
    {
      id: 'caderno-3ano-bim3',
      bimester: 3,
      cncaCycle: '3º Ano • 3º Bimestre (BNCC EF03LP08 / EF03LP11)',
      title: '3º Bim — Verbos, Adjetivos e Textos Instrucionais',
      subtitle: '10 palavras de receitas, regras de jogo e notícias infantis.',
      phonicFocus: 'Substantivos, verbos de ação e adjetivos descritivos',
      words: [
        { word: 'MISTURAR', syllables: ['MIS', 'TU', 'RAR'], emoji: '🥣', tip: 'Verbo de ação muito usado em receitas.', promptKey: 'nb3_b3_misturar' },
        { word: 'INGREDIENTE', syllables: ['IN', 'GRE', 'DI', 'EN', 'TE'], emoji: '🥕', tip: 'Substantivo comum em textos instrucionais.', promptKey: 'nb3_b3_ingrediente' },
        { word: 'CRIATIVO', syllables: ['CRI', 'A', 'TI', 'VO'], emoji: '🎨', tip: 'Adjetivo que dá característica.', promptKey: 'nb3_b3_criativo' },
        { word: 'MANCHETE', syllables: ['MAN', 'CHE', 'TE'], emoji: '📰', tip: 'Título principal de uma notícia.', promptKey: 'nb3_b3_manchete' },
        { word: 'ENTREVISTA', syllables: ['EN', 'TRE', 'VIS', 'TA'], emoji: '🎤', tip: 'Diálogo com perguntas e respostas.', promptKey: 'nb3_b3_entrevista' },
        { word: 'RECICLAGEM', syllables: ['RE', 'CI', 'CLA', 'GEM'], emoji: '♻️', tip: 'Encontro CL e final -GEM com G.', promptKey: 'nb3_b3_reciclagem' },
        { word: 'PARTICIPAR', syllables: ['PAR', 'TI', 'CI', 'PAR'], emoji: '🙋', tip: 'Verbo no infinitivo terminado em -AR.', promptKey: 'nb3_b3_participar' },
        { word: 'CUIDADOSO', syllables: ['CUI', 'DA', 'DO', 'SO'], emoji: '🧤', tip: 'Adjetivo derivado de cuidado (-OSO).', promptKey: 'nb3_b3_cuidadoso' },
        { word: 'INSTRUÇÃO', syllables: ['INS', 'TRU', 'ÇÃO'], emoji: '📋', tip: 'Sílaba INS e encontro TR.', promptKey: 'nb3_b3_instrucao' },
        { word: 'COMUNIDADE', syllables: ['CO', 'MU', 'NI', 'DA', 'DE'], emoji: '🏘️', tip: 'Grupo de pessoas que convivem juntas.', promptKey: 'nb3_b3_comunidade' },
      ],
    },
    {
      id: 'caderno-3ano-bim4',
      bimester: 4,
      cncaCycle: '3º Ano • 4º Bimestre (BNCC EF35LP07 / EF35LP25)',
      title: '4º Bim — Coesão, Diálogos e Produção de Histórias',
      subtitle: '10 palavras para estruturar parágrafos, diálogos e desfechos narrativos.',
      phonicFocus: 'Conectivos, pontuação de diálogo e revisão ortográfica',
      words: [
        { word: 'TRAVESSÃO', syllables: ['TRA', 'VES', 'SÃO'], emoji: '💬', tip: 'Sinal que marca a fala dos personagens.', promptKey: 'nb3_b4_travessao' },
        { word: 'PARÁGRAFO', syllables: ['PA', 'RÁ', 'GRA', 'FO'], emoji: '¶', tip: 'Organiza cada ideia do texto.', promptKey: 'nb3_b4_paragrafo' },
        { word: 'ENQUANTO', syllables: ['EN', 'QUAN', 'TO'], emoji: '⏳', tip: 'Conectivo de tempo simultâneo.', promptKey: 'nb3_b4_enquanto' },
        { word: 'ENTRETANTO', syllables: ['EN', 'TRE', 'TAN', 'TO'], emoji: '🔀', tip: 'Conectivo que introduz uma mudança.', promptKey: 'nb3_b4_entretanto' },
        { word: 'NARRADOR', syllables: ['NAR', 'RA', 'DOR'], emoji: '📖', tip: 'Quem conta a história ao leitor.', promptKey: 'nb3_b4_narrador' },
        { word: 'MISTÉRIO', syllables: ['MIS', 'TÉ', 'RIO'], emoji: '🕵️', tip: 'Elemento que desperta curiosidade.', promptKey: 'nb3_b4_misterio' },
        { word: 'DESFECHO', syllables: ['DES', 'FE', 'CHO'], emoji: '🏁', tip: 'Como a história se resolve no final.', promptKey: 'nb3_b4_desfecho' },
        { word: 'REVISÃO', syllables: ['RE', 'VI', 'SÃO'], emoji: '🔍', tip: 'Reler o texto para deixá-lo ainda melhor.', promptKey: 'nb3_b4_revisao' },
        { word: 'EXPRESSÃO', syllables: ['EX', 'PRES', 'SÃO'], emoji: '🎭', tip: 'Dar entonação viva na leitura em voz alta.', promptKey: 'nb3_b4_expressao' },
        { word: 'CONQUISTA', syllables: ['CON', 'QUIS', 'TA'], emoji: '🏆', tip: 'Resultado do esforço contínuo na leitura.', promptKey: 'nb3_b4_conquista' },
      ],
    },
  ],

  4: [
    {
      id: 'caderno-4ano-bim1',
      bimester: 1,
      cncaCycle: '4º Ano • 1º Bimestre (BNCC EF04LP01 / EF04LP02)',
      title: '1º Bim — Derivação, Prefixos e Sufixos',
      subtitle: '10 palavras para investigar famílias de palavras e ortografia morfológica.',
      phonicFocus: 'Sufixos -EZA/-ESA, -OSO/-OSA, L/U final e X/CH',
      words: [
        { word: 'GENTILEZA', syllables: ['GEN', 'TI', 'LE', 'ZA'], emoji: '🌷', tip: 'Substantivo derivado de gentil usa -EZA com Z.', promptKey: 'nb4_b1_gentileza' },
        { word: 'CORAJOSO', syllables: ['CO', 'RA', 'JO', 'SO'], emoji: '🦁', tip: 'Adjetivo terminado em -OSO sempre com S.', promptKey: 'nb4_b1_corajoso' },
        { word: 'BRASILEIRO', syllables: ['BRA', 'SI', 'LEI', 'RO'], emoji: '🇧🇷', tip: 'Derivado de Brasil mantém a letra S.', promptKey: 'nb4_b1_brasileiro' },
        { word: 'EXEMPLO', syllables: ['E', 'XEM', 'PLO'], emoji: '📌', tip: 'X com som de Z + M antes de P.', promptKey: 'nb4_b1_exemplo' },
        { word: 'ANIMAL', syllables: ['A', 'NI', 'MAL'], emoji: '🐆', tip: 'Terminação em L (plural: animais).', promptKey: 'nb4_b1_animal' },
        { word: 'CANTOR', syllables: ['CAN', 'TOR'], emoji: '🎶', tip: 'Substantivo derivado do verbo cantar.', promptKey: 'nb4_b1_cantor' },
        { word: 'DESCONHECIDO', syllables: ['DES', 'CO', 'NHE', 'CI', 'DO'], emoji: '❓', tip: 'Prefixo DES- indica sentido contrário.', promptKey: 'nb4_b1_desconhecido' },
        { word: 'PUREZA', syllables: ['PU', 'RE', 'ZA'], emoji: '💧', tip: 'Derivado de puro → pureza (com Z).', promptKey: 'nb4_b1_pureza' },
        { word: 'FRANCESA', syllables: ['FRAN', 'CE', 'SA'], emoji: '🗺️', tip: 'Origem/nacionalidade usa -ESA com S.', promptKey: 'nb4_b1_francesa' },
        { word: 'ESCRITÓRIO', syllables: ['ES', 'CRI', 'TÓ', 'RIO'], emoji: '💼', tip: 'Família de escrever + paroxítona em ditongo.', promptKey: 'nb4_b1_escritorio' },
      ],
    },
    {
      id: 'caderno-4ano-bim2',
      bimester: 2,
      cncaCycle: '4º Ano • 2º Bimestre (BNCC EF04LP04 / EF04LP06)',
      title: '2º Bim — Concordância, Dicionário e Polissemia',
      subtitle: '10 palavras para treinar verbos, pronomes e múltiplos sentidos.',
      phonicFocus: 'Concordância verbal/nominal e consulta ao dicionário',
      words: [
        { word: 'DICIONÁRIO', syllables: ['DI', 'CI', 'O', 'NÁ', 'RIO'], emoji: '📕', tip: 'Mostra verbetes em ordem alfabética.', promptKey: 'nb4_b2_dicionario' },
        { word: 'VERBETE', syllables: ['VER', 'BE', 'TE'], emoji: '🏷️', tip: 'Cada entrada explicada no dicionário.', promptKey: 'nb4_b2_verbete' },
        { word: 'CONCORDÂNCIA', syllables: ['CON', 'COR', 'DÂN', 'CIA'], emoji: '⚖️', tip: 'Harmonia entre sujeito, verbo e adjetivos.', promptKey: 'nb4_b2_concordancia' },
        { word: 'OBSERVARAM', syllables: ['OB', 'SER', 'VA', 'RAM'], emoji: '👀', tip: 'Final -AM indica tempo passado (ontem).', promptKey: 'nb4_b2_observaram' },
        { word: 'EXPLORARÃO', syllables: ['EX', 'PLO', 'RA', 'RÃO'], emoji: '🔭', tip: 'Final -ÃO indica tempo futuro (amanhã).', promptKey: 'nb4_b2_explorarao' },
        { word: 'PRONOMES', syllables: ['PRO', 'NO', 'MES'], emoji: '🔄', tip: 'Substituem nomes evitando repetições.', promptKey: 'nb4_b2_pronomes' },
        { word: 'SINÔNIMO', syllables: ['SI', 'NÔ', 'NI', 'MO'], emoji: '🟰', tip: 'Palavras com sentido semelhante.', promptKey: 'nb4_b2_sinonimo' },
        { word: 'CONTEXTO', syllables: ['CON', 'TEX', 'TO'], emoji: '🧩', tip: 'Pistas do texto que esclarecem o sentido.', promptKey: 'nb4_b2_contexto' },
        { word: 'SIGNIFICADO', syllables: ['SIG', 'NI', 'FI', 'CA', 'DO'], emoji: '💬', tip: 'Aquilo que a palavra quer expressar.', promptKey: 'nb4_b2_significado' },
        { word: 'INFERÊNCIA', syllables: ['IN', 'FE', 'RÊN', 'CIA'], emoji: '🕵️', tip: 'Descobrir o que está implícito nas entrelinhas.', promptKey: 'nb4_b2_inferencia' },
      ],
    },
    {
      id: 'caderno-4ano-bim3',
      bimester: 3,
      cncaCycle: '4º Ano • 3º Bimestre (BNCC EF04LP14 / EF04LP19)',
      title: '3º Bim — Notícias, Fato × Opinião e Ciência',
      subtitle: '10 termos-chave de reportagens, gráficos e textos de divulgação científica.',
      phonicFocus: 'Vocabulário informativo, científico e jornalístico',
      words: [
        { word: 'REPORTAGEM', syllables: ['RE', 'POR', 'TA', 'GEM'], emoji: '📰', tip: 'Aprofunda um assunto com dados e entrevistas.', promptKey: 'nb4_b3_reportagem' },
        { word: 'EVIDÊNCIA', syllables: ['E', 'VI', 'DÊN', 'CIA'], emoji: '🔬', tip: 'Prova concreta que sustenta um fato.', promptKey: 'nb4_b3_evidencia' },
        { word: 'OPINIÃO', syllables: ['O', 'PI', 'NI', 'ÃO'], emoji: '💭', tip: 'Ponto de vista pessoal sobre um assunto.', promptKey: 'nb4_b3_opiniao' },
        { word: 'GRÁFICO', syllables: ['GRÁ', 'FI', 'CO'], emoji: '📊', tip: 'Representa dados visuais para comparar valores.', promptKey: 'nb4_b3_grafico' },
        { word: 'PESQUISA', syllables: ['PES', 'QUI', 'SA'], emoji: '🧪', tip: 'Investigação organizada para descobrir respostas.', promptKey: 'nb4_b3_pesquisa' },
        { word: 'ECOSSISTEMA', syllables: ['E', 'COS', 'SIS', 'TE', 'MA'], emoji: '🌎', tip: 'SS no encontro eco + sistema.', promptKey: 'nb4_b3_ecossistema' },
        { word: 'FENÔMENO', syllables: ['FE', 'NÔ', 'ME', 'NO'], emoji: '🌩️', tip: 'Proparoxítona com acento circunflexo.', promptKey: 'nb4_b3_fenomeno' },
        { word: 'LEGENDA', syllables: ['LE', 'GEN', 'DA'], emoji: '🖼️', tip: 'Texto curto que explica uma imagem ou tabela.', promptKey: 'nb4_b3_legenda' },
        { word: 'DIVULGAÇÃO', syllables: ['DI', 'VUL', 'GA', 'ÇÃO'], emoji: '📡', tip: 'Compartilhar ciência em linguagem acessível.', promptKey: 'nb4_b3_divulgacao' },
        { word: 'ATMOSFERA', syllables: ['AT', 'MOS', 'FE', 'RA'], emoji: '☁️', tip: 'Camada de gases que protege o planeta.', promptKey: 'nb4_b3_atmosfera' },
      ],
    },
    {
      id: 'caderno-4ano-bim4',
      bimester: 4,
      cncaCycle: '4º Ano • 4º Bimestre (BNCC EF35LP08 / EF35LP15)',
      title: '4º Bim — Coesão, Argumentação e Autoria',
      subtitle: '10 palavras para articular argumentos e revisar produções autorais.',
      phonicFocus: 'Conectivos argumentativos, coesão e revisão textual',
      words: [
        { word: 'ARGUMENTO', syllables: ['AR', 'GU', 'MEN', 'TO'], emoji: '🗣️', tip: 'Razão apresentada para defender uma ideia.', promptKey: 'nb4_b4_argumento' },
        { word: 'PORTANTO', syllables: ['POR', 'TAN', 'TO'], emoji: '➡️', tip: 'Conectivo que introduz uma conclusão.', promptKey: 'nb4_b4_portanto' },
        { word: 'CONTUDO', syllables: ['CON', 'TU', 'DO'], emoji: '↔️', tip: 'Conectivo de oposição (sinônimo de porém).', promptKey: 'nb4_b4_contudo' },
        { word: 'COERÊNCIA', syllables: ['CO', 'E', 'RÊN', 'CIA'], emoji: '🧠', tip: 'Sentido lógico entre as partes do texto.', promptKey: 'nb4_b4_coerencia' },
        { word: 'CONCLUSÃO', syllables: ['CON', 'CLU', 'SÃO'], emoji: '✅', tip: 'Fechamento que retoma a ideia principal.', promptKey: 'nb4_b4_conclusao' },
        { word: 'JUSTIFICATIVA', syllables: ['JUS', 'TI', 'FI', 'CA', 'TI', 'VA'], emoji: '📝', tip: 'Explicação do porquê de uma escolha.', promptKey: 'nb4_b4_justificativa' },
        { word: 'PERSPECTIVA', syllables: ['PERS', 'PEC', 'TI', 'VA'], emoji: '👁️', tip: 'Modo de observar um acontecimento.', promptKey: 'nb4_b4_perspectiva' },
        { word: 'AUTORIA', syllables: ['AU', 'TO', 'RI', 'A'], emoji: '✍️', tip: 'Escrever com voz própria e responsabilidade.', promptKey: 'nb4_b4_autoria' },
        { word: 'REFERÊNCIA', syllables: ['RE', 'FE', 'RÊN', 'CIA'], emoji: '🔗', tip: 'Retomar um termo sem repetir a mesma palavra.', promptKey: 'nb4_b4_referencia' },
        { word: 'REESCRITA', syllables: ['RE', 'ES', 'CRI', 'TA'], emoji: '🔁', tip: 'Aprimorar o rascunho após revisar.', promptKey: 'nb4_b4_reescrita' },
      ],
    },
  ],

  5: [
    {
      id: 'caderno-5ano-bim1',
      bimester: 1,
      cncaCycle: '5º Ano • 1º Bimestre (BNCC EF05LP01 / EF05LP05 / SAEB D1–D6)',
      title: '1º Bim — Precisão Ortográfica, Verbos e Tempos',
      subtitle: '10 termos fundamentais para domínio verbal, pontuação e acentuação no 5º ano.',
      phonicFocus: 'Tempos verbais, acentuação e precisão léxico-ortográfica',
      words: [
        { word: 'CONJUGAÇÃO', syllables: ['CON', 'JU', 'GA', 'ÇÃO'], emoji: '⚙️', tip: 'Flexão do verbo em pessoa, número e tempo.', promptKey: 'nb5_b1_conjugacao' },
        { word: 'PRETÉRITO', syllables: ['PRE', 'TÉ', 'RI', 'TO'], emoji: '⏪', tip: 'Tempo verbal que expressa ações passadas.', promptKey: 'nb5_b1_preterito' },
        { word: 'CONSTRUÍRAM', syllables: ['CONS', 'TRU', 'Í', 'RAM'], emoji: '🏗️', tip: 'Hiato Í acentuado + -AM de passado.', promptKey: 'nb5_b1_construiram' },
        { word: 'DECIDIRÃO', syllables: ['DE', 'CI', 'DI', 'RÃO'], emoji: '⏩', tip: 'Terminação -ÃO marca futuro do presente.', promptKey: 'nb5_b1_decidirao' },
        { word: 'ACENTUAÇÃO', syllables: ['A', 'CEN', 'TU', 'A', 'ÇÃO'], emoji: '´', tip: 'Sinal gráfico que orienta a pronúncia e o sentido.', promptKey: 'nb5_b1_acentuacao' },
        { word: 'EXCEÇÃO', syllables: ['EX', 'CE', 'ÇÃO'], emoji: '⭐', tip: 'Dígrafo XC antes de E + Ç antes de ÃO.', promptKey: 'nb5_b1_excecao' },
        { word: 'ESSENCIAL', syllables: ['ES', 'SEN', 'CI', 'AL'], emoji: '💎', tip: 'SS entre vogais e C suave antes de I.', promptKey: 'nb5_b1_essencial' },
        { word: 'PROTAGONISTA', syllables: ['PRO', 'TA', 'GO', 'NIS', 'TA'], emoji: '🌟', tip: 'Personagem central de uma narrativa.', promptKey: 'nb5_b1_protagonista' },
        { word: 'CONFLITO', syllables: ['CON', 'FLI', 'TO'], emoji: '⚡', tip: 'Problema que movimenta o enredo (SAEB D7).', promptKey: 'nb5_b1_conflito' },
        { word: 'TEMÁTICA', syllables: ['TE', 'MÁ', 'TI', 'CA'], emoji: '🎯', tip: 'Assunto principal tratado no texto (SAEB D6).', promptKey: 'nb5_b1_tematica' },
      ],
    },
    {
      id: 'caderno-5ano-bim2',
      bimester: 2,
      cncaCycle: '5º Ano • 2º Bimestre (BNCC EF05LP07 / EF05LP04 / SAEB D2, D8, D12)',
      title: '2º Bim — Conjunções, Causa/Consequência e Humor',
      subtitle: '10 palavras estratégicas para interpretar relações lógicas e efeitos de sentido.',
      phonicFocus: 'Conjunções, relações lógico-discursivas e ironia/humor',
      words: [
        { word: 'CONJUNÇÃO', syllables: ['CON', 'JUN', 'ÇÃO'], emoji: '🌉', tip: 'Liga orações indicando causa, tempo ou oposição.', promptKey: 'nb5_b2_conjuncao' },
        { word: 'CONSEQUÊNCIA', syllables: ['CON', 'SE', 'QUÊN', 'CIA'], emoji: '🎯', tip: 'Resultado provocado por uma causa (SAEB D8).', promptKey: 'nb5_b2_consequencia' },
        { word: 'TODAVIA', syllables: ['TO', 'DA', 'VI', 'A'], emoji: '🔀', tip: 'Conjunção adversativa que indica contraste.', promptKey: 'nb5_b2_todavia' },
        { word: 'EMBORA', syllables: ['EM', 'BO', 'RA'], emoji: '⚖️', tip: 'Conjunção concessiva + M antes de B.', promptKey: 'nb5_b2_embora' },
        { word: 'IRONIA', syllables: ['I', 'RO', 'NI', 'A'], emoji: '😏', tip: 'Dizer algo sugerindo o contrário com humor (SAEB D13).', promptKey: 'nb5_b2_ironia' },
        { word: 'METÁFORA', syllables: ['ME', 'TÁ', 'FO', 'RA'], emoji: '✨', tip: 'Comparação implícita que cria sentido figurado.', promptKey: 'nb5_b2_metafora' },
        { word: 'RETICÊNCIAS', syllables: ['RE', 'TI', 'CÊN', 'CIAS'], emoji: '…', tip: 'Sugerem suspense, pausa ou pensamento aberto (D14).', promptKey: 'nb5_b2_reticencias' },
        { word: 'SUBSTITUIÇÃO', syllables: ['SUBS', 'TI', 'TUI', 'ÇÃO'], emoji: '🔁', tip: 'Trocar palavra repetida por pronome ou sinônimo (D2).', promptKey: 'nb5_b2_substituicao' },
        { word: 'FINALIDADE', syllables: ['FI', 'NA', 'LI', 'DA', 'DE'], emoji: '🧭', tip: 'Objetivo comunicativo de um gênero textual (SAEB D9).', promptKey: 'nb5_b2_finalidade' },
        { word: 'AMBIGUIDADE', syllables: ['AM', 'BI', 'GUI', 'DA', 'DE'], emoji: '🎭', tip: 'Quando uma expressão permite dois sentidos (humor).', promptKey: 'nb5_b2_ambiguidade' },
      ],
    },
    {
      id: 'caderno-5ano-bim3',
      bimester: 3,
      cncaCycle: '5º Ano • 3º Bimestre (BNCC EF05LP15 / EF05LP23 / SAEB D5, D11, D15)',
      title: '3º Bim — Infográficos, Fontes e Leitura Crítica',
      subtitle: '10 termos para ler gráficos, checar fontes e comparar pontos de vista.',
      phonicFocus: 'Leitura multissemiótica, checagem de fatos e comparação textual',
      words: [
        { word: 'INFOGRÁFICO', syllables: ['IN', 'FO', 'GRÁ', 'FI', 'CO'], emoji: '📈', tip: 'Combina textos curtos, números e ilustrações (SAEB D5).', promptKey: 'nb5_b3_infografico' },
        { word: 'CREDIBILIDADE', syllables: ['CRE', 'DI', 'BI', 'LI', 'DA', 'DE'], emoji: '🛡️', tip: 'Confiança construída por fontes verificáveis.', promptKey: 'nb5_b3_credibilidade' },
        { word: 'COMPARAÇÃO', syllables: ['COM', 'PA', 'RA', 'ÇÃO'], emoji: '⚖️', tip: 'Identificar semelhanças e diferenças entre textos (D15).', promptKey: 'nb5_b3_comparacao' },
        { word: 'ESTATÍSTICA', syllables: ['ES', 'TA', 'TÍS', 'TI', 'CA'], emoji: '📊', tip: 'Dados numéricos coletados em pesquisas.', promptKey: 'nb5_b3_estatistica' },
        { word: 'VERIFICAÇÃO', syllables: ['VE', 'RI', 'FI', 'CA', 'ÇÃO'], emoji: '🔎', tip: 'Conferir se uma notícia é verdadeira antes de compartilhar.', promptKey: 'nb5_b3_verificacao' },
        { word: 'IMPARCIAL', syllables: ['IM', 'PAR', 'CI', 'AL'], emoji: '⚖️', tip: 'Apresenta os fatos sem tomar partido precipitado.', promptKey: 'nb5_b3_imparcial' },
        { word: 'TENDÊNCIA', syllables: ['TEN', 'DÊN', 'CIA'], emoji: '📉', tip: 'Direção de aumento ou queda observada em gráficos.', promptKey: 'nb5_b3_tendencia' },
        { word: 'VARIEDADE', syllables: ['VA', 'RI', 'E', 'DA', 'DE'], emoji: '🗣️', tip: 'Formas regionais e sociais de falar o Português (D10).', promptKey: 'nb5_b3_variedade' },
        { word: 'INTERLOCUTOR', syllables: ['IN', 'TER', 'LO', 'CU', 'TOR'], emoji: '👥', tip: 'Pessoa a quem o texto ou a fala se dirige.', promptKey: 'nb5_b3_interlocutor' },
        { word: 'ARGUMENTAÇÃO', syllables: ['AR', 'GU', 'MEN', 'TA', 'ÇÃO'], emoji: '🏛️', tip: 'Defesa fundamentada de um ponto de vista.', promptKey: 'nb5_b3_argumentacao' },
      ],
    },
    {
      id: 'caderno-5ano-bim4',
      bimester: 4,
      cncaCycle: '5º Ano • 4º Bimestre (BNCC EF05LP26 / EF35LP29 / SAEB D1–D15)',
      title: '4º Bim — Mestres da Leitura e Revisão Autoral',
      subtitle: '10 termos-chave de consolidação do Ensino Fundamental I (Anos Iniciais).',
      phonicFocus: 'Síntese SAEB D1–D15, estética literária e autonomia escritora',
      words: [
        { word: 'ESTÉTICA', syllables: ['ES', 'TÉ', 'TI', 'CA'], emoji: '🎨', tip: 'Cuidado artístico com palavras, sons e imagens.', promptKey: 'nb5_b4_estetica' },
        { word: 'SÍNTESE', syllables: ['SÍN', 'TE', 'SE'], emoji: '💎', tip: 'Reunir as ideias essenciais com clareza.', promptKey: 'nb5_b4_sintese' },
        { word: 'AUTONOMIA', syllables: ['AU', 'TO', 'NO', 'MI', 'A'], emoji: '🚀', tip: 'Ler, compreender e escrever com independência.', promptKey: 'nb5_b4_autonomia' },
        { word: 'INTERTEXTO', syllables: ['IN', 'TER', 'TEX', 'TO'], emoji: '📚', tip: 'Diálogo entre um texto e outra obra conhecida.', promptKey: 'nb5_b4_intertexto' },
        { word: 'CRÔNICA', syllables: ['CRÔ', 'NI', 'CA'], emoji: '☕', tip: 'Texto curto que transforma o cotidiano em literatura.', promptKey: 'nb5_b4_cronica' },
        { word: 'ENREDO', syllables: ['EN', 'RE', 'DO'], emoji: '🧵', tip: 'Sequência de fatos que compõe a narrativa.', promptKey: 'nb5_b4_enredo' },
        { word: 'CLÍMAX', syllables: ['CLÍ', 'MAX'], emoji: '⛰️', tip: 'Momento de maior tensão da história.', promptKey: 'nb5_b4_climax' },
        { word: 'COESÃO', syllables: ['CO', 'E', 'SÃO'], emoji: '🔗', tip: 'Costura harmoniosa entre frases e parágrafos.', promptKey: 'nb5_b4_coesao' },
        { word: 'PROSÓDIA', syllables: ['PRO', 'SÓ', 'DI', 'A'], emoji: '🎵', tip: 'Ritmo, pausas e entonação na leitura fluente.', promptKey: 'nb5_b4_prosodia' },
        { word: 'PROTAGONISMO', syllables: ['PRO', 'TA', 'GO', 'NIS', 'MO'], emoji: '🎓', tip: 'Atuar com voz própria na escola e na comunidade.', promptKey: 'nb5_b4_protagonismo' },
      ],
    },
  ],
};

export function getReadingNotebookDaysForGrade(gradeYear: GradeYear): ReadingNotebookDay[] {
  if (gradeYear === 1) return READING_NOTEBOOK_DAYS;
  return MULTI_YEAR_NOTEBOOK_DAYS[gradeYear];
}

// ============================================================================
// 2. QUADRO DE SONS, ORTOGRAFIA E LINGUAGEM (2º ao 5º ano — 4 bimestres × 6 cartões/ano)
// ============================================================================
export const MULTI_YEAR_COURSE_PLANS: Record<Exclude<GradeYear, 1>, BimesterCoursePlan[]> = {
  2: [
    {
      bimester: 1,
      label: '1º Bimestre',
      cncaCycle: '2º Ano • Consolidação',
      title: 'Sílabas Complexas (CCV, CVC) e Dígrafos',
      phonicSequence: 'BR/CR/DR/FR/GR/PR/TR + BL/CL/FL/GL/PL + travas em R, S, L, N',
      bnccCodes: ['EF12LP01', 'EF02LP02', 'EF02LP04', 'EF02LP06'],
      saebDescriptors: ['D01', 'D02', 'AMREF-SAEB2-ESCRITA_PALAVRAS'],
      goal: 'Ler e escrever palavras com sílabas não canônicas com segurança e consciência fonológica.',
    },
    {
      bimester: 2,
      label: '2º Bimestre',
      cncaCycle: '2º Ano • Ortografia',
      title: 'Regularidades Ortográficas e Pontuação',
      phonicSequence: 'M antes de P/B, til (~), C/Ç, R/RR, S/SS e sinais (. ? !)',
      bnccCodes: ['EF02LP01', 'EF02LP03', 'EF02LP05', 'EF02LP09'],
      saebDescriptors: ['D03', 'D05', 'D06'],
      goal: 'Aplicar regularidades diretas/contextuais e pontuar frases com clareza.',
    },
    {
      bimester: 3,
      label: '3º Bimestre',
      cncaCycle: '2º Ano • Compreensão',
      title: 'Gêneros Cotidianos, Tirinhas e Vocabulário',
      phonicSequence: 'Sinônimos, antônimos (IN-/IM-), balões de fala e texto + imagem',
      bnccCodes: ['EF02LP10', 'EF15LP03', 'EF15LP14', 'EF15LP18'],
      saebDescriptors: ['D04', 'D07', 'D08'],
      goal: 'Localizar informações, relacionar texto e imagem e ampliar vocabulário.',
    },
    {
      bimester: 4,
      label: '4º Bimestre',
      cncaCycle: '2º Ano • Autonomia',
      title: 'Narrativas, Revisão e Fluência Expressiva',
      phonicSequence: 'Início, meio e fim, ritmo na leitura e revisão de pequenas histórias',
      bnccCodes: ['EF02LP26', 'EF02LP27', 'EF02LP28', 'EF15LP06'],
      saebDescriptors: ['D01–D08', 'AMREF-SAEB2-PRODUCAO_TEXTO'],
      goal: 'Ler narrativas com autonomia e revisar textos curtos observando ortografia e pontuação.',
    },
  ],
  3: [
    {
      bimester: 1,
      label: '1º Bimestre',
      cncaCycle: '3º Ano • Ortografia',
      title: 'Correspondências Contextuais e Sílaba Tônica',
      phonicSequence: 'R/RR, S/SS, C/QU, G/GU, O/U e E/I em final de palavra',
      bnccCodes: ['EF03LP01', 'EF03LP02', 'EF03LP03', 'EF03LP04'],
      saebDescriptors: ['BNCC 3º Ano'],
      goal: 'Dominar correspondências contextuais regulares e identificar a sílaba tônica.',
    },
    {
      bimester: 2,
      label: '2º Bimestre',
      cncaCycle: '3º Ano • Fluência',
      title: 'Acentuação, Pontuação de Diálogo e Classes',
      phonicSequence: 'Agudo/circunflexo, dois-pontos e travessão, substantivos e verbos',
      bnccCodes: ['EF03LP04', 'EF03LP07', 'EF03LP08', 'EF03LP09'],
      saebDescriptors: ['Fluência & Compreensão'],
      goal: 'Ler com expressividade respeitando pontuação e reconhecer substantivos, adjetivos e verbos.',
    },
    {
      bimester: 3,
      label: '3º Bimestre',
      cncaCycle: '3º Ano • Gêneros',
      title: 'Instrucionais, Notícias e Leitura Multimodal',
      phonicSequence: 'Verbos imperativos, manchete/lide, cartazes e compreensão inferencial',
      bnccCodes: ['EF03LP11', 'EF03LP18', 'EF35LP03', 'EF35LP04'],
      saebDescriptors: ['Gêneros Textuais'],
      goal: 'Compreender textos instrucionais, notícias e inferir ideias implícitas.',
    },
    {
      bimester: 4,
      label: '4º Bimestre',
      cncaCycle: '3º Ano • Autoria',
      title: 'Parágrafos, Coesão e Narrativas Autorais',
      phonicSequence: 'Conectivos temporais, substituição pronominal e revisão colaborativa',
      bnccCodes: ['EF35LP07', 'EF35LP08', 'EF35LP09', 'EF35LP25'],
      saebDescriptors: ['Produção Textual'],
      goal: 'Organizar textos em parágrafos coesos e revisar diálogos e pontuação.',
    },
  ],
  4: [
    {
      bimester: 1,
      label: '1º Bimestre',
      cncaCycle: '4º Ano • Morfologia',
      title: 'Ortografia Morfológica e Formação de Palavras',
      phonicSequence: 'Sufixos -EZA/-ESA, -OSO/-OSA, L/U final, H inicial e prefixos',
      bnccCodes: ['EF04LP01', 'EF04LP02', 'EF04LP08', 'EF35LP13'],
      saebDescriptors: ['BNCC 4º Ano'],
      goal: 'Usar regras morfológicas para grafar palavras derivadas com precisão.',
    },
    {
      bimester: 2,
      label: '2º Bimestre',
      cncaCycle: '4º Ano • Sintaxe',
      title: 'Acentuação, Dicionário e Concordância',
      phonicSequence: 'Oxítonas/paroxítonas/proparoxítonas, polissemia e concordância verbal/nominal',
      bnccCodes: ['EF04LP03', 'EF04LP04', 'EF04LP06', 'EF04LP07'],
      saebDescriptors: ['Dicionário & Concordância'],
      goal: 'Consultar verbetes, selecionar acepções pelo contexto e manter concordância.',
    },
    {
      bimester: 3,
      label: '3º Bimestre',
      cncaCycle: '4º Ano • Investigação',
      title: 'Fato × Opinião, Ciência e Gráficos',
      phonicSequence: 'Lide jornalístico, diferenciação fato/opinião, tabelas e gráficos',
      bnccCodes: ['EF04LP14', 'EF04LP15', 'EF04LP19', 'EF04LP20'],
      saebDescriptors: ['Leitura Investigativa'],
      goal: 'Distinguir fatos de opiniões e interpretar dados em textos de divulgação científica.',
    },
    {
      bimester: 4,
      label: '4º Bimestre',
      cncaCycle: '4º Ano • Argumentação',
      title: 'Coesão Referencial, Argumentos e Revisão',
      phonicSequence: 'Pronomes, conjunções (mas, porém, portanto) e revisão autoral',
      bnccCodes: ['EF35LP06', 'EF35LP08', 'EF35LP14', 'EF35LP15'],
      saebDescriptors: ['Coesão & Autoria'],
      goal: 'Articular argumentos com coesão e revisar textos com foco em clareza e concordância.',
    },
  ],
  5: [
    {
      bimester: 1,
      label: '1º Bimestre',
      cncaCycle: '5º Ano • SAEB D1–D7',
      title: 'Acentuação, Verbos e Estrutura Narrativa',
      phonicSequence: 'Tempos verbais (-AM/-ÃO), oxítonas/paroxítonas/proparoxítonas e conflito gerador',
      bnccCodes: ['EF05LP01', 'EF05LP03', 'EF05LP05', 'EF05LP06'],
      saebDescriptors: ['D1', 'D2', 'D6', 'D7'],
      goal: 'Consolidar acentuação, flexão verbal e leitura de elementos narrativos.',
    },
    {
      bimester: 2,
      label: '2º Bimestre',
      cncaCycle: '5º Ano • SAEB D2–D14',
      title: 'Conjunções, Causa/Consequência e Sentido Figurado',
      phonicSequence: 'Conjunções aditivas/adversativas/causais, pontuação expressiva e humor/ironia',
      bnccCodes: ['EF05LP04', 'EF05LP07', 'EF05LP08', 'EF35LP06'],
      saebDescriptors: ['D3', 'D4', 'D8', 'D12', 'D13', 'D14'],
      goal: 'Interpretar relações lógico-discursivas, efeitos de pontuação e sentido figurado.',
    },
    {
      bimester: 3,
      label: '3º Bimestre',
      cncaCycle: '5º Ano • SAEB D5, D9–D15',
      title: 'Infográficos, Checagem de Fontes e Leitura Crítica',
      phonicSequence: 'Leitura multimodal, finalidade de gêneros, fato × opinião e comparação de textos',
      bnccCodes: ['EF05LP15', 'EF05LP16', 'EF05LP23', 'EF35LP15'],
      saebDescriptors: ['D5', 'D9', 'D10', 'D11', 'D15'],
      goal: 'Comparar diferentes fontes e pontos de vista com senso crítico e evidências.',
    },
    {
      bimester: 4,
      label: '4º Bimestre',
      cncaCycle: '5º Ano • Síntese D1–D15',
      title: 'Domínio Literário, Coesão e Matriz SAEB Completa',
      phonicSequence: 'Crônicas, poemas, revisão integral e integração dos 15 descritores SAEB',
      bnccCodes: ['EF05LP26', 'EF05LP27', 'EF35LP29', 'EF35LP31'],
      saebDescriptors: ['D1–D15'],
      goal: 'Consolidar leitura crítica, fluência prosódica e produção textual autônoma.',
    },
  ],
};

function makeConceptCard(
  gradeYear: Exclude<GradeYear, 1>,
  block: 1 | 2 | 3 | 4,
  idx: number,
  spec: {
    grapheme: string;
    notation: string;
    soundCue: string;
    spoken: string;
    tip: string;
    emoji: string;
    exampleWord: string;
    exampleSyllables: string;
  }
): PhonemeCard {
  return {
    id: `g${gradeYear}_b${block}_c${idx}`,
    grapheme: spec.grapheme,
    phonemeNotation: spec.notation,
    block,
    blockLabel: `${gradeYear}º Ano • ${block}º Bimestre`,
    soundCue: spec.soundCue,
    spokenSound: spec.spoken,
    articulationTip: spec.tip,
    emoji: spec.emoji,
    exampleWord: spec.exampleWord,
    exampleSyllables: spec.exampleSyllables,
    promptKey: `phonics_g${gradeYear}_b${block}_${idx}`,
  };
}

export const MULTI_YEAR_PHONICS_CARDS: Record<Exclude<GradeYear, 1>, PhonemeCard[]> = {
  2: [
    // Bim 1
    makeConceptCard(2, 1, 1, { grapheme: 'PR / BR', notation: 'CCV', soundCue: 'Consoante + R na mesma sílaba', spoken: 'Pê érre e bê érre. Duas consoantes juntinhas antes da vogal, como em prato e brinco.', tip: 'Fale PR e BR num só impulso sem colocar vogal no meio.', emoji: '🍽️', exampleWord: 'PRATO', exampleSyllables: 'PRA - TO' }),
    makeConceptCard(2, 1, 2, { grapheme: 'TR / CR', notation: 'CCV', soundCue: 'Encontros com R vibrante', spoken: 'Tê érre e cê érre, como em estrela e criança.', tip: 'Sinta a pontinha da língua vibrar rapidinho depois de T ou C.', emoji: '⭐', exampleWord: 'ESTRELA', exampleSyllables: 'ES - TRE - LA' }),
    makeConceptCard(2, 1, 3, { grapheme: 'FL / PL', notation: 'CCV', soundCue: 'Consoante + L na mesma sílaba', spoken: 'Éfe éle e pê éle, como em floresta e planeta.', tip: 'Suba a ponta da língua no céu da boca para o L logo após F ou P.', emoji: '🌳', exampleWord: 'FLORESTA', exampleSyllables: 'FLO - RES - TA' }),
    makeConceptCard(2, 1, 4, { grapheme: 'AR / OR', notation: 'CVC', soundCue: 'Sílaba travada com R', spoken: 'Sílaba terminada em érre, como em porta e barco.', tip: 'Pronuncie o R fechando a sílaba antes da próxima.', emoji: '🚪', exampleWord: 'PORTA', exampleSyllables: 'POR - TA' }),
    makeConceptCard(2, 1, 5, { grapheme: 'AS / ES', notation: 'CVC', soundCue: 'Sílaba travada com S', spoken: 'Sílaba terminada em ésse, como em castelo e festa.', tip: 'Escute o soprinho do S no final da sílaba CAS.', emoji: '🏰', exampleWord: 'CASTELO', exampleSyllables: 'CAS - TE - LO' }),
    makeConceptCard(2, 1, 6, { grapheme: 'AL / OL', notation: 'CVC', soundCue: 'L final com som de U', spoken: 'Sílaba terminada em éle, como em sol e caracol.', tip: 'No final da sílaba o L soa parecido com U, mas faz plural em -IS.', emoji: '🐌', exampleWord: 'CARACOL', exampleSyllables: 'CA - RA - COL' }),
    // Bim 2
    makeConceptCard(2, 2, 1, { grapheme: 'M + P/B', notation: 'Regra', soundCue: 'Sempre M antes de P e B', spoken: 'Antes de pê e bê, sempre escrevemos a letra ême, como em tambor e campo.', tip: 'Os lábios se fecham em M, P e B — por isso eles andam juntos!', emoji: '🥁', exampleWord: 'TAMBOR', exampleSyllables: 'TAM - BOR' }),
    makeConceptCard(2, 2, 2, { grapheme: 'ÃO / ÃE', notation: 'Nasal', soundCue: 'Til marca som nasal', spoken: 'O til deixa o som da vogal nasal, como em coração e balão.', tip: 'O til vai sempre sobre o A ou o O, nunca sobre consoantes.', emoji: '🎈', exampleWord: 'BALÃO', exampleSyllables: 'BA - LÃO' }),
    makeConceptCard(2, 2, 3, { grapheme: 'R / RR', notation: 'Forte/Brando', soundCue: 'RR forte entre vogais', spoken: 'Um érre entre vogais é brando como em caro. Dois érres são fortes como em carro.', tip: 'Na separação silábica, os dois R se separam: CAR-RO.', emoji: '🚗', exampleWord: 'CARROÇA', exampleSyllables: 'CAR - RO - ÇA' }),
    makeConceptCard(2, 2, 4, { grapheme: 'S / SS', notation: 'Z / S', soundCue: 'SS mantém som de S entre vogais', spoken: 'Um ésse entre vogais soa como zê, em casa. Dois ésses mantêm o som de ésse, em passarinho.', tip: 'Nunca comece palavra com SS ou RR.', emoji: '🐦', exampleWord: 'PASSARINHO', exampleSyllables: 'PAS - SA - RI - NHO' }),
    makeConceptCard(2, 2, 5, { grapheme: 'CH / LH / NH', notation: 'Dígrafos', soundCue: 'Duas letras, um só som', spoken: 'Dígrafos cê agá, éle agá e êne agá, como em chuva, coelho e ninho.', tip: 'CH, LH e NH nunca se separam na divisão silábica.', emoji: '🐇', exampleWord: 'COELHO', exampleSyllables: 'CO - E - LHO' }),
    makeConceptCard(2, 2, 6, { grapheme: '. ? !', notation: 'Pontuação', soundCue: 'Sinais que dão voz à frase', spoken: 'Ponto final encerra, interrogação pergunta e exclamação mostra emoção!', tip: 'Mude a entonação da voz ao ver cada ponto no final da frase.', emoji: '💬', exampleWord: 'SURPRESA!', exampleSyllables: 'SUR - PRE - SA' }),
    // Bim 3
    makeConceptCard(2, 3, 1, { grapheme: 'IN- / IM-', notation: 'Antônimo', soundCue: 'Prefixo que inverte o sentido', spoken: 'Colocar in ou im no início cria o contrário: feliz vira infeliz, possível vira impossível.', tip: 'Use IM- antes de P ou B, e IN- antes das outras letras.', emoji: '🔄', exampleWord: 'INFELIZ', exampleSyllables: 'IN - FE - LIZ' }),
    makeConceptCard(2, 3, 2, { grapheme: 'SINÔNIMOS', notation: 'Sentido', soundCue: 'Palavras de sentido parecido', spoken: 'Sinônimos são palavras diferentes com sentido parecido, como alegre e contente.', tip: 'Usar sinônimos deixa suas frases mais ricas e variadas.', emoji: '🤝', exampleWord: 'ALEGRIA', exampleSyllables: 'A - LE - GRI - A' }),
    makeConceptCard(2, 3, 3, { grapheme: 'BILHETE', notation: 'Gênero', soundCue: 'Recado curto e direto', spoken: 'O bilhete traz destinatário, recado curto, despedida e assinatura.', tip: 'Sempre verifique quem enviou e para quem é o bilhete.', emoji: '📝', exampleWord: 'BILHETE', exampleSyllables: 'BI - LHE - TE' }),
    makeConceptCard(2, 3, 4, { grapheme: 'TIRINHA', notation: 'Texto+Imagem', soundCue: 'Balões e expressões faciais', spoken: 'Nas tirinhas, lemos tanto os balões de fala quanto o desenho dos personagens.', tip: 'Observe o formato do balão: nuvem indica pensamento!', emoji: '🗯️', exampleWord: 'DESENHO', exampleSyllables: 'DE - SE - NHO' }),
    makeConceptCard(2, 3, 5, { grapheme: 'QU / GU', notation: 'Dígrafos', soundCue: 'Antes de E e I', spoken: 'Quê u e gê u antes de é e i, como em queijo e guitarra.', tip: 'Em queijo o U não aparece na fala; já em aquário o U é falado.', emoji: '🎸', exampleWord: 'GUITARRA', exampleSyllables: 'GUI - TAR - RA' }),
    makeConceptCard(2, 3, 6, { grapheme: 'C / Ç', notation: 'Ortografia', soundCue: 'Ç só antes de A, O, U', spoken: 'O cê cedilha só aparece antes de á, ó e u, como em coração e palhaço.', tip: 'Antes de E e I nunca usamos cedilha: é CERA e CIDADE.', emoji: '❤️', exampleWord: 'CORAÇÃO', exampleSyllables: 'CO - RA - ÇÃO' }),
    // Bim 4
    makeConceptCard(2, 4, 1, { grapheme: 'INÍCIO', notation: 'Narrativa', soundCue: 'Apresenta quem e onde', spoken: 'No início da história conhecemos os personagens, o tempo e o lugar.', tip: 'Expressões como "Era uma vez" ou "Certa manhã" abrem narrativas.', emoji: '🌅', exampleWord: 'HISTÓRIA', exampleSyllables: 'HIS - TÓ - RI - A' }),
    makeConceptCard(2, 4, 2, { grapheme: 'CONFLITO', notation: 'Narrativa', soundCue: 'O problema a resolver', spoken: 'No meio da história surge um desafio ou problema que movimenta os personagens.', tip: 'Pergunte sempre: o que aconteceu de inesperado?', emoji: '⚡', exampleWord: 'AVENTURA', exampleSyllables: 'A - VEN - TU - RA' }),
    makeConceptCard(2, 4, 3, { grapheme: 'DESFECHO', notation: 'Narrativa', soundCue: 'Como tudo termina', spoken: 'O desfecho mostra como o problema foi resolvido no final da história.', tip: 'Confira se o final responde ao desafio do meio do texto.', emoji: '🏁', exampleWord: 'DESCOBERTA', exampleSyllables: 'DES - CO - BER - TA' }),
    makeConceptCard(2, 4, 4, { grapheme: 'POEMA', notation: 'Verso/Estrofe', soundCue: 'Ritmo, versos e rimas', spoken: 'Poemas são organizados em versos e estrofes, brincando com sons e rimas.', tip: 'Leia respeitando a pausa leve ao final de cada verso.', emoji: '🎵', exampleWord: 'RIMAS', exampleSyllables: 'RI - MAS' }),
    makeConceptCard(2, 4, 5, { grapheme: 'REVISÃO', notation: 'Escrita', soundCue: 'Reler para melhorar', spoken: 'Revisar é reler o que escrevemos para conferir espaços, letras e pontos.', tip: 'Leia sua frase em voz alta para perceber se faltou alguma palavra.', emoji: '🔍', exampleWord: 'ESCRITOR', exampleSyllables: 'ES - CRI - TOR' }),
    makeConceptCard(2, 4, 6, { grapheme: 'FLUÊNCIA', notation: 'Leitura', soundCue: 'Ritmo + expressão + sentido', spoken: 'Ler com fluência é ler com precisão, respeitando pontos e entendendo a história.', tip: 'Não tenha pressa: clareza e compreensão vêm sempre em primeiro lugar!', emoji: '🦋', exampleWord: 'BIBLIOTECA', exampleSyllables: 'BI - BLI - O - TE - CA' }),
  ],

  3: [
    // Bim 1
    makeConceptCard(3, 1, 1, { grapheme: 'G / GU', notation: 'Contexto', soundCue: 'Som de /g/ antes de E e I', spoken: 'Antes de é e i, usamos gê u para manter o som de gato, como em foguete e guitarra.', tip: 'Sem o U, G antes de E/I tem som de J (gelo, girafa).', emoji: '🚀', exampleWord: 'FOGUETE', exampleSyllables: 'FO - GUE - TE' }),
    makeConceptCard(3, 1, 2, { grapheme: 'C / QU', notation: 'Contexto', soundCue: 'Som de /k/ antes de E e I', spoken: 'Antes de é e i, usamos quê u para o som de casa, como em brinquedo e aquecimento.', tip: 'Sem o U, C antes de E/I tem som de S (cedo, cidade).', emoji: '🧸', exampleWord: 'BRINQUEDO', exampleSyllables: 'BRIN - QUE - DO' }),
    makeConceptCard(3, 1, 3, { grapheme: 'O / U final', notation: 'Átona', soundCue: 'Sílaba final fraca', spoken: 'Muitas palavras faladas com som de u no final se escrevem com ó, como menino e livro.', tip: 'Palavras com U forte no final levam acento ou são oxítonas como caju e tatu.', emoji: '📘', exampleWord: 'LIVRO', exampleSyllables: 'LI - VRO' }),
    makeConceptCard(3, 1, 4, { grapheme: 'E / I final', notation: 'Átona', soundCue: 'Sílaba final fraca', spoken: 'Palavras faladas com som de i fraco no final geralmente terminam com é, como dente e leite.', tip: 'Quando o I final é forte, como em abacaxi ou saci, escreve-se com I.', emoji: '🥛', exampleWord: 'PRESENTE', exampleSyllables: 'PRE - SEN - TE' }),
    makeConceptCard(3, 1, 5, { grapheme: 'S / SS / Z', notation: 'Contexto', soundCue: 'Sons de /s/ e /z/', spoken: 'Entre vogais, dois ésses fazem som de ésse como em girassol; um ésse faz som de zê como em mesa.', tip: 'Observe a família da palavra para não confundir S e Z.', emoji: '🌻', exampleWord: 'GIRASSOL', exampleSyllables: 'GI - RAS - SOL' }),
    makeConceptCard(3, 1, 6, { grapheme: 'SÍLABA TÔNICA', notation: 'Pronúncia', soundCue: 'A sílaba mais forte', spoken: 'Chame a palavra como se estivesse chamando alguém de longe: a sílaba que se alonga é a tônica!', tip: 'Teste com "pa-neee-la": NE é a sílaba tônica.', emoji: '📣', exampleWord: 'CARROSSEL', exampleSyllables: 'CAR - ROS - SEL' }),
    // Bim 2
    makeConceptCard(3, 2, 1, { grapheme: 'OXÍTONA', notation: 'Última', soundCue: 'Última sílaba mais forte', spoken: 'Oxítonas têm a última sílaba forte. Acentuamos as terminadas em á, é, ó, em e ens, como café e sofá.', tip: 'Exemplos: sofá, café, cipó, parabéns.', emoji: '☕', exampleWord: 'CAFÉ', exampleSyllables: 'CA - FÉ' }),
    makeConceptCard(3, 2, 2, { grapheme: 'PAROXÍTONA', notation: 'Penúltima', soundCue: 'Penúltima sílaba mais forte', spoken: 'Paroxítonas têm a penúltima sílaba forte, como relógio, lápis e açúcar.', tip: 'É a maioria das palavras do Português.', emoji: '⏰', exampleWord: 'RELÓGIO', exampleSyllables: 'RE - LÓ - GIO' }),
    makeConceptCard(3, 2, 3, { grapheme: 'PROPAROXÍTONA', notation: 'Antepenúltima', soundCue: 'TODAS são acentuadas!', spoken: 'Todas as proparoxítonas recebem acento gráfico, como lâmpada, pássaro, árvore e música!', tip: 'Conte de trás para frente: 1ª, 2ª, 3ª sílaba forte → acento obrigatório.', emoji: '💡', exampleWord: 'LÂMPADA', exampleSyllables: 'LÂM - PA - DA' }),
    makeConceptCard(3, 2, 4, { grapheme: 'SUBSTANTIVO', notation: 'Classe', soundCue: 'Dá nome aos seres e coisas', spoken: 'Substantivos nomeiam pessoas, lugares, objetos e sentimentos, como escola, rio e amizade.', tip: 'Substantivos próprios começam com letra maiúscula.', emoji: '🏷️', exampleWord: 'ÁRVORE', exampleSyllables: 'ÁR - VO - RE' }),
    makeConceptCard(3, 2, 5, { grapheme: 'ADJETIVO', notation: 'Classe', soundCue: 'Caracteriza o substantivo', spoken: 'Adjetivos indicam qualidades ou estados, como criativo, cuidadoso e veloz.', tip: 'O adjetivo concorda com o substantivo em gênero e número.', emoji: '✨', exampleWord: 'CRIATIVO', exampleSyllables: 'CRI - A - TI - VO' }),
    makeConceptCard(3, 2, 6, { grapheme: 'VERBO', notation: 'Classe', soundCue: 'Ação, estado ou fenômeno', spoken: 'Verbos indicam ações, estados ou fenômenos da natureza, como misturar, ler e chover.', tip: 'Os verbos mudam de forma para indicar passado, presente ou futuro.', emoji: '🏃', exampleWord: 'MISTURAR', exampleSyllables: 'MIS - TU - RAR' }),
    // Bim 3
    makeConceptCard(3, 3, 1, { grapheme: 'INSTRUÇÃO', notation: 'Gênero', soundCue: 'Passo a passo com verbos', spoken: 'Receitas e regras de jogo usam verbos no imperativo ou infinitivo para orientar ações.', tip: 'Verifique primeiro a lista de materiais ou ingredientes.', emoji: '📋', exampleWord: 'INGREDIENTE', exampleSyllables: 'IN - GRE - DI - EN - TE' }),
    makeConceptCard(3, 3, 2, { grapheme: 'MANCHETE', notation: 'Notícia', soundCue: 'Resumo do fato principal', spoken: 'A manchete chama a atenção do leitor e resume o fato mais importante da notícia.', tip: 'Logo abaixo da manchete vem o lide: o quê, quem, quando e onde.', emoji: '📰', exampleWord: 'MANCHETE', exampleSyllables: 'MAN - CHE - TE' }),
    makeConceptCard(3, 3, 3, { grapheme: 'INFERÊNCIA', notation: 'Leitura', soundCue: 'Ler nas entrelinhas', spoken: 'Inferir é juntar pistas do texto com o que já sabemos para descobrir algo que não está escrito diretamente.', tip: 'Procure pistas nos gestos, cenários e escolhas de palavras.', emoji: '🔎', exampleWord: 'MISTÉRIO', exampleSyllables: 'MIS - TÉ - RIO' }),
    makeConceptCard(3, 3, 4, { grapheme: 'PREFIXO', notation: 'Formação', soundCue: 'Pedacinho antes da palavra', spoken: 'Prefixos como re-, des- e in- mudam o sentido da palavra: fazer vira refazer, montar vira desmontar.', tip: 'Reconhecer prefixos ajuda a descobrir palavras desconhecidas.', emoji: '🧩', exampleWord: 'RECICLAGEM', exampleSyllables: 'RE - CI - CLA - GEM' }),
    makeConceptCard(3, 3, 5, { grapheme: 'SUFIXO', notation: 'Formação', soundCue: 'Pedacinho no final', spoken: 'Sufixos formam novas palavras a partir de uma raiz, como cuidado e cuidadoso.', tip: 'Sufixos como -OSO/-OSA sempre se escrevem com S.', emoji: '🌱', exampleWord: 'CUIDADOSO', exampleSyllables: 'CUI - DA - DO - SO' }),
    makeConceptCard(3, 3, 6, { grapheme: 'DIÁLOGO', notation: 'Pontuação', soundCue: 'Dois-pontos (:) e travessão (—)', spoken: 'Usamos dois-pontos para anunciar uma fala e o travessão na linha seguinte para iniciá-la.', tip: 'Na leitura em voz alta, dê uma voz própria a cada personagem!', emoji: '💬', exampleWord: 'TRAVESSÃO', exampleSyllables: 'TRA - VES - SÃO' }),
    // Bim 4
    makeConceptCard(3, 4, 1, { grapheme: 'PARÁGRAFO', notation: 'Estrutura', soundCue: 'Bloco organizado de ideias', spoken: 'Cada parágrafo começa com recuo e desenvolve uma ideia principal ligada ao tema.', tip: 'Mude de parágrafo quando mudar o foco, o tempo ou a fala.', emoji: '¶', exampleWord: 'PARÁGRAFO', exampleSyllables: 'PA - RÁ - GRA - FO' }),
    makeConceptCard(3, 4, 2, { grapheme: 'TEMPO', notation: 'Conectivos', soundCue: 'Enquanto, depois, logo que', spoken: 'Conectivos de tempo organizam a ordem dos acontecimentos na história.', tip: 'Evite repetir "aí... aí...": use "depois", "enquanto" e "então".', emoji: '⏳', exampleWord: 'ENQUANTO', exampleSyllables: 'EN - QUAN - TO' }),
    makeConceptCard(3, 4, 3, { grapheme: 'OPOSIÇÃO', notation: 'Conectivos', soundCue: 'Mas, porém, entretanto', spoken: 'Conectivos como mas e entretanto ligam ideias contrárias ou uma surpresa na narrativa.', tip: 'Use vírgula antes de "mas" e "porém".', emoji: '🔀', exampleWord: 'ENTRETANTO', exampleSyllables: 'EN - TRE - TAN - TO' }),
    makeConceptCard(3, 4, 4, { grapheme: 'NARRADOR', notation: 'Foco', soundCue: '1ª ou 3ª pessoa', spoken: 'O narrador pode participar da história dizendo "eu", ou observar de fora dizendo "ele" ou "ela".', tip: 'Mantenha a mesma pessoa verbal do começo ao fim do texto.', emoji: '📖', exampleWord: 'NARRADOR', exampleSyllables: 'NAR - RA - DOR' }),
    makeConceptCard(3, 4, 5, { grapheme: 'REVISÃO', notation: 'Qualidade', soundCue: 'Ortografia + coesão + clareza', spoken: 'Revisar um texto significa reler com calma, cortar repetições e checar a pontuação.', tip: 'Peça a um colega para ler seu texto e diga se entendeu tudo.', emoji: '✅', exampleWord: 'REVISÃO', exampleSyllables: 'RE - VI - SÃO' }),
    makeConceptCard(3, 4, 6, { grapheme: 'PROSÓDIA', notation: 'Fluência', soundCue: 'Entonação expressiva', spoken: 'Ler com prosódia é dar ritmo natural, fazer pausas nas vírgulas e expressar emoções.', tip: 'Grave sua leitura no Caderno e ouça como sua voz dá vida ao texto.', emoji: '🎭', exampleWord: 'EXPRESSÃO', exampleSyllables: 'EX - PRES - SÃO' }),
  ],

  4: [
    // Bim 1
    makeConceptCard(4, 1, 1, { grapheme: '-EZA / -ESA', notation: 'Morfologia', soundCue: 'Qualidade (Z) × Origem/Título (S)', spoken: 'Qualidades derivadas de adjetivos usam eza com zê, como gentileza e pureza. Origens usam esa com ésse, como francesa.', tip: 'Gentil → gentileza (Z); França → francesa (S).', emoji: '🌷', exampleWord: 'GENTILEZA', exampleSyllables: 'GEN - TI - LE - ZA' }),
    makeConceptCard(4, 1, 2, { grapheme: '-OSO / -OSA', notation: 'Sufixo', soundCue: 'Adjetivos sempre com S', spoken: 'Adjetivos terminados em oso e osa se escrevem sempre com ésse, como corajoso e carinhosa.', tip: 'Coragem → corajoso; sabor → saboroso.', emoji: '🦁', exampleWord: 'CORAJOSO', exampleSyllables: 'CO - RA - JO - SO' }),
    makeConceptCard(4, 1, 3, { grapheme: 'L / U final', notation: 'Verbo × Nome', soundCue: 'Ações no passado usam U', spoken: 'Verbos no passado terminam com u, como cantou e pulou. Muitos nomes e adjetivos terminam com éle, como animal e azul.', tip: 'Dica rápida: passou pro plural com -IS? Então termina com L!', emoji: '🐆', exampleWord: 'ANIMAL', exampleSyllables: 'A - NI - MAL' }),
    makeConceptCard(4, 1, 4, { grapheme: 'X / CH', notation: 'Ortografia', soundCue: 'X após ditongo e EN-', spoken: 'Depois de ditongos como caixa e peixe, e após a sílaba inicial en como enxada, geralmente usamos xis.', tip: 'Atenção à exceção de encher (vem de cheio, com CH).', emoji: '📦', exampleWord: 'EXEMPLO', exampleSyllables: 'E - XEM - PLO' }),
    makeConceptCard(4, 1, 5, { grapheme: 'H INICIAL', notation: 'Etimologia', soundCue: 'Não tem som, mas faz parte da grafia', spoken: 'O agá inicial não tem som próprio, mas pertence à história de palavras como hoje, horta e história.', tip: 'Palavras da mesma família mantêm o H: história → histórico.', emoji: '🌿', exampleWord: 'HISTÓRIA', exampleSyllables: 'HIS - TÓ - RI - A' }),
    makeConceptCard(4, 1, 6, { grapheme: 'DERIVAÇÃO', notation: 'Famílias', soundCue: 'Raiz guarda a ortografia', spoken: 'Palavras da mesma família preservam letras da raiz: Brasil leva ésse, então brasileiro também leva ésse.', tip: 'Sempre pense na palavra primitiva quando tiver dúvida.', emoji: '🌳', exampleWord: 'BRASILEIRO', exampleSyllables: 'BRA - SI - LEI - RO' }),
    // Bim 2
    makeConceptCard(4, 2, 1, { grapheme: 'VERBETE', notation: 'Dicionário', soundCue: 'Acepções e classe gramatical', spoken: 'No dicionário, um verbete mostra a classe gramatical e os vários sentidos numerados de uma palavra.', tip: 'Verbos aparecem sempre no infinitivo (cantar, correr, partir).', emoji: '📕', exampleWord: 'DICIONÁRIO', exampleSyllables: 'DI - CI - O - NÁ - RIO' }),
    makeConceptCard(4, 2, 2, { grapheme: 'POLISSEMIA', notation: 'Sentidos', soundCue: 'Uma palavra, vários sentidos', spoken: 'Polissemia acontece quando a mesma palavra muda de sentido conforme o contexto, como manga da camisa e manga fruta.', tip: 'Leia a frase inteira para escolher a acepção correta.', emoji: '🥭', exampleWord: 'CONTEXTO', exampleSyllables: 'CON - TEX - TO' }),
    makeConceptCard(4, 2, 3, { grapheme: '-AM / -ÃO', notation: 'Verbos', soundCue: 'Passado (-AM) × Futuro (-ÃO)', spoken: 'Em verbos, a terminação am indica passado, como observaram ontem. Já ão indica futuro, como explorarão amanhã.', tip: 'Teste com "ontem" (AM) ou "amanhã" (ÃO).', emoji: '🔭', exampleWord: 'EXPLORARÃO', exampleSyllables: 'EX - PLO - RA - RÃO' }),
    makeConceptCard(4, 2, 4, { grapheme: 'CONCORDÂNCIA', notation: 'Sintaxe', soundCue: 'Sujeito e verbo combinam', spoken: 'O verbo concorda em número e pessoa com o sujeito: o aluno pesquisou; os alunos pesquisaram.', tip: 'Pergunte "quem praticou a ação?" para ajustar o verbo.', emoji: '⚖️', exampleWord: 'CONCORDÂNCIA', exampleSyllables: 'CON - COR - DÂN - CIA' }),
    makeConceptCard(4, 2, 5, { grapheme: 'PRONOMES', notation: 'Coesão', soundCue: 'Retomam sem repetir', spoken: 'Pronomes como ele, ela, nós, este e aquele retomam palavras já ditas deixando o texto mais fluido.', tip: 'Confira sempre a quem o pronome se refere na frase anterior.', emoji: '🔄', exampleWord: 'PRONOMES', exampleSyllables: 'PRO - NO - MES' }),
    makeConceptCard(4, 2, 6, { grapheme: 'INFERÊNCIA', notation: 'Leitura', soundCue: 'Pistas explícitas → implícitas', spoken: 'Inferir é concluir uma informação que o autor sugeriu sem dizer abertamente.', tip: 'Sublinhe a pista do texto que justifica sua conclusão.', emoji: '🕵️', exampleWord: 'INFERÊNCIA', exampleSyllables: 'IN - FE - RÊN - CIA' }),
    // Bim 3
    makeConceptCard(4, 3, 1, { grapheme: 'FATO', notation: 'Jornalismo', soundCue: 'Pode ser comprovado', spoken: 'Fato é um acontecimento real que pode ser verificado com datas, números ou testemunhas.', tip: 'Exemplo: "A escola plantou 40 mudas na sexta-feira."', emoji: '🔬', exampleWord: 'EVIDÊNCIA', exampleSyllables: 'E - VI - DÊN - CIA' }),
    makeConceptCard(4, 3, 2, { grapheme: 'OPINIÃO', notation: 'Ponto de vista', soundCue: 'Expressa julgamento pessoal', spoken: 'Opinião expressa o ponto de vista de alguém, com marcas como "acho", "incrível" ou "o melhor".', tip: 'Diferenciar fato e opinião é essencial para ler notícias!', emoji: '💭', exampleWord: 'OPINIÃO', exampleSyllables: 'O - PI - NI - ÃO' }),
    makeConceptCard(4, 3, 3, { grapheme: 'GRÁFICO', notation: 'Dados', soundCue: 'Título, eixos e legenda', spoken: 'Para ler um gráfico, observe o título, os valores nos eixos e a legenda antes de comparar as barras.', tip: 'Compare sempre o maior valor, o menor valor e a diferença.', emoji: '📊', exampleWord: 'GRÁFICO', exampleSyllables: 'GRÁ - FI - CO' }),
    makeConceptCard(4, 3, 4, { grapheme: 'CIÊNCIA', notation: 'Divulgação', soundCue: 'Explica fenômenos com clareza', spoken: 'Textos de divulgação científica trazem descobertas de pesquisas em linguagem acessível para todos.', tip: 'Observe termos técnicos explicados entre parênteses ou travessões.', emoji: '🧪', exampleWord: 'PESQUISA', exampleSyllables: 'PES - QUI - SA' }),
    makeConceptCard(4, 3, 5, { grapheme: 'REPORTAGEM', notation: 'Gênero', soundCue: 'Aprofunda um tema atual', spoken: 'A reportagem combina fatos, depoimentos de especialistas, fotos e legendas sobre um tema relevante.', tip: 'Diferente da notícia curta, a reportagem investiga causas e impactos.', emoji: '📰', exampleWord: 'REPORTAGEM', exampleSyllables: 'RE - POR - TA - GEM' }),
    makeConceptCard(4, 3, 6, { grapheme: 'LEGENDA', notation: 'Multimodal', soundCue: 'Conecta imagem e texto', spoken: 'A legenda explica quem aparece na imagem, onde foi feita e como ela complementa o texto principal.', tip: 'Nunca pule as legendas e quadros laterais de uma matéria.', emoji: '🖼️', exampleWord: 'LEGENDA', exampleSyllables: 'LE - GEN - DA' }),
    // Bim 4
    makeConceptCard(4, 4, 1, { grapheme: 'PORTANTO', notation: 'Conclusão', soundCue: 'Fecha o raciocínio', spoken: 'Conectivos como portanto, logo e assim introduzem a conclusão de uma explicação ou argumento.', tip: 'Use para ligar as provas ao resultado final do texto.', emoji: '➡️', exampleWord: 'PORTANTO', exampleSyllables: 'POR - TAN - TO' }),
    makeConceptCard(4, 4, 2, { grapheme: 'CONTUDO', notation: 'Oposição', soundCue: 'Contrasta duas ideias', spoken: 'Contudo, porém e todavia mostram contraste entre a primeira e a segunda parte da frase.', tip: 'Ótimas alternativas para não repetir sempre a palavra "mas".', emoji: '↔️', exampleWord: 'CONTUDO', exampleSyllables: 'CON - TU - DO' }),
    makeConceptCard(4, 4, 3, { grapheme: 'ARGUMENTO', notation: 'Defesa', soundCue: 'Opinião + justificativa', spoken: 'Um bom argumento não diz apenas "eu gosto": ele explica os motivos usando fatos ou exemplos.', tip: 'Use "porque", "já que" ou "pois" para sustentar sua ideia.', emoji: '🗣️', exampleWord: 'ARGUMENTO', exampleSyllables: 'AR - GU - MEN - TO' }),
    makeConceptCard(4, 4, 4, { grapheme: 'COERÊNCIA', notation: 'Sentido', soundCue: 'Ideias sem contradição', spoken: 'Um texto coerente mantém fio condutor do começo ao fim, sem contradições entre as partes.', tip: 'Pergunte: cada parágrafo ajuda a responder ao tema principal?', emoji: '🧠', exampleWord: 'COERÊNCIA', exampleSyllables: 'CO - E - RÊN - CIA' }),
    makeConceptCard(4, 4, 5, { grapheme: 'REFERÊNCIA', notation: 'Coesão', soundCue: 'Sinônimos e pronomes', spoken: 'A coesão referencial evita repetições trocando o nome por pronomes ou expressões equivalentes.', tip: 'Ex.: "a onça-pintada" → "o felino" → "ela".', emoji: '🔗', exampleWord: 'REFERÊNCIA', exampleSyllables: 'RE - FE - RÊN - CIA' }),
    makeConceptCard(4, 4, 6, { grapheme: 'REESCRITA', notation: 'Autoria', soundCue: 'Planejar, escrever, revisar', spoken: 'Todo grande autor planeja, escreve um rascunho, revisa e faz a versão final com capricho.', tip: 'Leia seu texto em voz alta: o ouvido encontra ajustes que o olho pula.', emoji: '✍️', exampleWord: 'REESCRITA', exampleSyllables: 'RE - ES - CRI - TA' }),
  ],

  5: [
    // Bim 1
    makeConceptCard(5, 1, 1, { grapheme: 'TEMPOS VERBAIS', notation: 'EF05LP05', soundCue: 'Presente, pretérito e futuro', spoken: 'Os tempos verbais situam as ações no tempo e mantêm a linha cronológica da narrativa.', tip: 'Fique atento à diferença entre pretérito perfeito (leu) e imperfeito (lia).', emoji: '⚙️', exampleWord: 'PRETÉRITO', exampleSyllables: 'PRE - TÉ - RI - TO' }),
    makeConceptCard(5, 1, 2, { grapheme: 'CONCORDÂNCIA', notation: 'EF05LP06', soundCue: 'Verbo alinhado ao sujeito', spoken: 'O verbo flexiona em pessoa e número para concordar com o sujeito, mesmo quando o sujeito vem distante.', tip: 'Em "Os livros da estante chegaram", o sujeito é "Os livros".', emoji: '⚖️', exampleWord: 'CONSTRUÍRAM', exampleSyllables: 'CONS - TRU - Í - RAM' }),
    makeConceptCard(5, 1, 3, { grapheme: 'ACENTUAÇÃO', notation: 'EF05LP03', soundCue: 'Oxítonas, paroxítonas e hiatos', spoken: 'Acentuamos oxítonas em a/e/o/em, todas as proparoxítonas e hiatos em í/ú tônicos como saída e construíram.', tip: 'Um acento muda até a classe da palavra: sábia, sabia, sabiá!', emoji: '´', exampleWord: 'ACENTUAÇÃO', exampleSyllables: 'A - CEN - TU - A - ÇÃO' }),
    makeConceptCard(5, 1, 4, { grapheme: 'SAEB D1', notation: 'Localização', soundCue: 'Informação explícita no texto', spoken: 'O descritor D1 do SAEB avalia localizar informações explícitas diretamente expressas no texto.', tip: 'Volte sempre ao trecho exato para conferir antes de marcar.', emoji: '🎯', exampleWord: 'TEMÁTICA', exampleSyllables: 'TE - MÁ - TI - CA' }),
    makeConceptCard(5, 1, 5, { grapheme: 'SAEB D6', notation: 'Tema', soundCue: 'Assunto central do texto', spoken: 'O descritor D6 pede identificar o tema principal de um texto inteiro, não apenas um detalhe isolado.', tip: 'Pergunte: "Sobre o que o texto todo fala?"', emoji: '🧭', exampleWord: 'ESSENCIAL', exampleSyllables: 'ES - SEN - CI - AL' }),
    makeConceptCard(5, 1, 6, { grapheme: 'SAEB D7', notation: 'Conflito', soundCue: 'Fato que gera a história', spoken: 'O descritor D7 identifica o conflito gerador do enredo e os elementos que constroem a narrativa.', tip: 'Qual acontecimento tirou o personagem da rotina?', emoji: '⚡', exampleWord: 'CONFLITO', exampleSyllables: 'CON - FLI - TO' }),
    // Bim 2
    makeConceptCard(5, 2, 1, { grapheme: 'CONJUNÇÕES', notation: 'SAEB D12', soundCue: 'Relações lógico-discursivas', spoken: 'Conjunções estabelecem relações de adição, oposição, tempo, causa e conclusão entre as ideias.', tip: 'Trocar "mas" por "porque" muda completamente o sentido da frase!', emoji: '🌉', exampleWord: 'CONJUNÇÃO', exampleSyllables: 'CON - JUN - ÇÃO' }),
    makeConceptCard(5, 2, 2, { grapheme: 'CAUSA → EFEITO', notation: 'SAEB D8', soundCue: 'Motivo e consequência', spoken: 'Causa é o motivo pelo qual algo acontece; consequência é o resultado produzido por essa causa.', tip: 'Pergunte "por quê?" para achar a causa, e "o que resultou?" para a consequência.', emoji: '🎯', exampleWord: 'CONSEQUÊNCIA', exampleSyllables: 'CON - SE - QUÊN - CIA' }),
    makeConceptCard(5, 2, 3, { grapheme: 'SAEB D2', notation: 'Coesão', soundCue: 'O que o pronome retoma?', spoken: 'O descritor D2 avalia reconhecer qual termo anterior um pronome ou sinônimo está retomando.', tip: 'Substitua o pronome pelo nome candidato e releia a frase para testar.', emoji: '🔁', exampleWord: 'SUBSTITUIÇÃO', exampleSyllables: 'SUBS - TI - TUI - ÇÃO' }),
    makeConceptCard(5, 2, 4, { grapheme: 'SAEB D3 / D4', notation: 'Inferência', soundCue: 'Sentido de palavra e implícito', spoken: 'Nos descritores D3 e D4, inferimos o sentido de uma expressão pelo contexto ou uma informação implícita.', tip: 'Sentido figurado vai além do dicionário literal: pense na imagem criada!', emoji: '✨', exampleWord: 'METÁFORA', exampleSyllables: 'ME - TÁ - FO - RA' }),
    makeConceptCard(5, 2, 5, { grapheme: 'SAEB D13', notation: 'Humor/Ironia', soundCue: 'Quebra de expectativa', spoken: 'O humor e a ironia nascem da quebra de expectativa, do duplo sentido ou do contraste entre fala e imagem.', tip: 'Em tirinhas, o último quadrinho costuma revelar a virada de sentido.', emoji: '😏', exampleWord: 'IRONIA', exampleSyllables: 'I - RO - NI - A' }),
    makeConceptCard(5, 2, 6, { grapheme: 'SAEB D14', notation: 'Pontuação', soundCue: 'Efeitos de sentido dos sinais', spoken: 'Reticências, aspas, travessões e exclamações criam suspense, ironia, destaque ou emoção no texto.', tip: 'Aspas podem indicar citação, gíria ou ironia.', emoji: '…', exampleWord: 'RETICÊNCIAS', exampleSyllables: 'RE - TI - CÊN - CIAS' }),
    // Bim 3
    makeConceptCard(5, 3, 1, { grapheme: 'SAEB D5', notation: 'Multimodal', soundCue: 'Texto verbal + não verbal', spoken: 'O descritor D5 integra palavras, gráficos, mapas, charges e infográficos na construção do sentido.', tip: 'Um gráfico ou ilustração pode trazer dados que não estão no parágrafo.', emoji: '📈', exampleWord: 'INFOGRÁFICO', exampleSyllables: 'IN - FO - GRÁ - FI - CO' }),
    makeConceptCard(5, 3, 2, { grapheme: 'SAEB D9', notation: 'Finalidade', soundCue: 'Para que serve este gênero?', spoken: 'Cada gênero tem uma finalidade: informar, instruir, divertir, convencer, emocionar ou divulgar.', tip: 'Observe onde o texto circula e como ele está organizado.', emoji: '🧭', exampleWord: 'FINALIDADE', exampleSyllables: 'FI - NA - LI - DA - DE' }),
    makeConceptCard(5, 3, 3, { grapheme: 'SAEB D10', notation: 'Variação', soundCue: 'Marcas linguísticas do falante', spoken: 'A língua varia conforme a região, a idade e a situação comunicativa, sem preconceito linguístico.', tip: 'Adequamos a linguagem ao interlocutor: formal ou informal.', emoji: '🗣️', exampleWord: 'VARIEDADE', exampleSyllables: 'VA - RI - E - DA - DE' }),
    makeConceptCard(5, 3, 4, { grapheme: 'SAEB D11', notation: 'Fato × Opinião', soundCue: 'Separar dado de julgamento', spoken: 'O descritor D11 diferencia um fato comprovável de uma opinião emitida sobre esse fato.', tip: 'Adjetivos avaliativos como "maravilhoso" ou "injusto" sinalizam opinião.', emoji: '🔎', exampleWord: 'VERIFICAÇÃO', exampleSyllables: 'VE - RI - FI - CA - ÇÃO' }),
    makeConceptCard(5, 3, 5, { grapheme: 'SAEB D15', notation: 'Intertexto', soundCue: 'Comparar dois textos', spoken: 'O descritor D15 compara como dois textos tratam o mesmo tema: concordam, divergem ou se complementam?', tip: 'Faça um resumo de 1 linha de cada texto antes de compará-los.', emoji: '⚖️', exampleWord: 'COMPARAÇÃO', exampleSyllables: 'COM - PA - RA - ÇÃO' }),
    makeConceptCard(5, 3, 6, { grapheme: 'FONTES', notation: 'Cidadania', soundCue: 'Checar antes de acreditar', spoken: 'Leitores críticos verificam autor, data, instituição e evidências antes de compartilhar uma informação.', tip: 'Desconfie de manchetes sensacionalistas sem fonte confiável.', emoji: '🛡️', exampleWord: 'CREDIBILIDADE', exampleSyllables: 'CRE - DI - BI - LI - DA - DE' }),
    // Bim 4
    makeConceptCard(5, 4, 1, { grapheme: 'CRÔNICA', notation: 'Literatura', soundCue: 'Olhar poético sobre o cotidiano', spoken: 'A crônica transforma uma cena simples do dia a dia em reflexão leve, bem-humorada ou emocionante.', tip: 'Aproxima-se de uma conversa íntima com o leitor.', emoji: '☕', exampleWord: 'CRÔNICA', exampleSyllables: 'CRÔ - NI - CA' }),
    makeConceptCard(5, 4, 2, { grapheme: 'ENREDO', notation: 'Estrutura', soundCue: 'Situação, conflito, clímax, desfecho', spoken: 'O enredo costura situação inicial, conflito, clímax e desfecho de forma envolvente.', tip: 'O clímax é o ponto alto de tensão antes da solução.', emoji: '⛰️', exampleWord: 'CLÍMAX', exampleSyllables: 'CLÍ - MAX' }),
    makeConceptCard(5, 4, 3, { grapheme: 'COESÃO', notation: 'Texto', soundCue: 'Articulação entre parágrafos', spoken: 'Coesão textual conecta frases e parágrafos com pronomes, elipses, sinônimos e conjunções.', tip: 'Um texto coeso flui suavemente sem saltos bruscos.', emoji: '🔗', exampleWord: 'COESÃO', exampleSyllables: 'CO - E - SÃO' }),
    makeConceptCard(5, 4, 4, { grapheme: 'INTERTEXTO', notation: 'Repertório', soundCue: 'Textos que conversam entre si', spoken: 'Intertextualidade ocorre quando um texto faz referência a outro conto, fábula, poema ou canção.', tip: 'Quanto mais lemos, mais conexões percebemos nos textos!', emoji: '📚', exampleWord: 'INTERTEXTO', exampleSyllables: 'IN - TER - TEX - TO' }),
    makeConceptCard(5, 4, 5, { grapheme: 'PROSÓDIA', notation: 'Fluência', soundCue: 'Precisão + ritmo + expressividade', spoken: 'No 5º ano, a fluência leitora une decodificação automática, prosódia expressiva e compreensão profunda.', tip: 'Ajuste o ritmo da voz conforme o gênero: notícia, poema ou diálogo.', emoji: '🎵', exampleWord: 'PROSÓDIA', exampleSyllables: 'PRO - SÓ - DI - A' }),
    makeConceptCard(5, 4, 6, { grapheme: 'SÍNTESE', notation: 'Autonomia', soundCue: 'Pronto para os Anos Finais!', spoken: 'Sintetizar, argumentar e revisar com autonomia prepara você para novos desafios como leitor crítico!', tip: 'Continue explorando livros, jornais e projetos autorais.', emoji: '🎓', exampleWord: 'AUTONOMIA', exampleSyllables: 'AU - TO - NO - MI - A' }),
  ],
};

export function getCoursePlanForGrade(gradeYear: GradeYear): BimesterCoursePlan[] {
  if (gradeYear === 1) return COURSE_PLAN_1ANO;
  return MULTI_YEAR_COURSE_PLANS[gradeYear];
}

export function getPhonicsCardsForGrade(gradeYear: GradeYear): PhonemeCard[] {
  if (gradeYear === 1) return PHONEME_CARDS;
  return MULTI_YEAR_PHONICS_CARDS[gradeYear];
}

// ============================================================================
// 3. BANCOS DE FLUÊNCIA LEITORA MULTI-ANO (2º ao 5º ano — 4 bancos/ano = 16 bancos)
// Sem meta fixa obrigatória de PPM para 2º–5º (fluência multifatorial: precisão, ritmo, expressão)
// ============================================================================
function makeFluencyBank(
  id: string,
  name: string,
  category: ReadingBank['category'],
  bnccCodes: string[],
  entries: Array<{ text: string; syllables?: string; genre?: string }>
): ReadingBank {
  return {
    id,
    ownerId: 'system',
    isSystemSeed: true,
    name,
    category,
    bnccCodes,
    active: true,
    createdAt: MULTI_YEAR_SEED_TS,
    updatedAt: MULTI_YEAR_SEED_TS,
    items: entries.map((e, idx) => ({
      id: `${id}_i${idx + 1}`,
      text: e.text,
      syllables: e.syllables,
      genre: e.genre,
      promptKey: `bank_${id}_${idx + 1}`,
    })),
  };
}

export const MULTI_YEAR_FLUENCY_BANKS: Record<Exclude<GradeYear, 1>, ReadingBank[]> = {
  2: [
    makeFluencyBank('seed_g2_silabas_complexas', '2º Ano — Palavras com Sílabas Complexas (CCV/CVC)', 'trissilabas', ['EF02LP04', 'EF12LP01'], [
      { text: 'ESTRELA', syllables: 'ES-TRE-LA' },
      { text: 'FLORESTA', syllables: 'FLO-RES-TA' },
      { text: 'CASTELO', syllables: 'CAS-TE-LO' },
      { text: 'PLANETA', syllables: 'PLA-NE-TA' },
      { text: 'BRINCO', syllables: 'BRIN-CO' },
      { text: 'CRIANÇA', syllables: 'CRI-AN-ÇA' },
      { text: 'CADERNO', syllables: 'CA-DER-NO' },
      { text: 'TAMBOR', syllables: 'TAM-BOR' },
      { text: 'PASSARINHO', syllables: 'PAS-SA-RI-NHO' },
      { text: 'GUITARRA', syllables: 'GUI-TAR-RA' },
    ]),
    makeFluencyBank('seed_g2_frases_expressivas', '2º Ano — Frases com Pontuação Expressiva (. ? !)', 'frases_curtas', ['EF02LP09', 'EF12LP01'], [
      { text: 'A estrela brilha no céu da floresta.' },
      { text: 'Você já leu o bilhete da professora?' },
      { text: 'Que surpresa incrível no jardim da escola!' },
      { text: 'O coelho branco pulou sobre a pedra molhada.' },
      { text: 'Quem esqueceu o caderno azul na biblioteca?' },
      { text: 'Vamos plantar girassóis no pátio hoje!' },
    ]),
    makeFluencyBank('seed_g2_bilhetes_poemas', '2º Ano — Bilhetes, Poemas e Curiosidades', 'pequenos_textos', ['EF02LP16', 'EF12LP18', 'EF12LP17'], [
      {
        genre: 'Bilhete',
        text: 'Querida Clara, hoje teremos roda de leitura no pátio da escola. Traga seu livro favorito para compartilhar com a turma! Um abraço, Professora Kátia.',
      },
      {
        genre: 'Poema',
        text: 'A borboleta colorida dança leve no jardim. Pousa calma na margarida e acena doce para mim.',
      },
      {
        genre: 'Curiosidade',
        text: 'O beija-flor bate as asas tão rápido que parece parado no ar. Ele bebe o néctar das flores e ajuda a espalhar o pólen pela natureza.',
      },
    ]),
    makeFluencyBank('seed_g2_narrativas_saeb', '2º Ano — Pequenas Narrativas (Ponte SAEB 2º Ano)', 'pequenos_textos', ['EF02LP26', 'EF02LP28', 'EF15LP03'], [
      {
        genre: 'Mini-história',
        text: 'Pedro encontrou um filhote de passarinho caído perto do muro. Ele chamou sua avó com cuidado. Juntos, colocaram o filhote de volta no ninho alto da goiabeira e ouviram a mamãe pássaro cantar feliz.',
      },
      {
        genre: 'Fábula curta',
        text: 'A tartaruga caminhava devagar, mas nunca parava de seguir em frente. A lebre confiou demais na própria velocidade e tirou um cochilo. Quando acordou, a tartaruga já celebrava a chegada com toda a floresta.',
      },
    ]),
  ],

  3: [
    makeFluencyBank('seed_g3_ortografia_tonica', '3º Ano — Palavras Contextuais e Proparoxítonas', 'polissilabas', ['EF03LP01', 'EF03LP04', 'EF35LP01'], [
      { text: 'FOGUETE', syllables: 'FO-GUE-TE' },
      { text: 'GIRASSOL', syllables: 'GI-RAS-SOL' },
      { text: 'CARROSSEL', syllables: 'CAR-ROS-SEL' },
      { text: 'LÂMPADA', syllables: 'LÂM-PA-DA' },
      { text: 'BÚSSOLA', syllables: 'BÚS-SO-LA' },
      { text: 'RELÓGIO', syllables: 'RE-LÓ-GIO' },
      { text: 'PÁSSARO', syllables: 'PÁS-SA-RO' },
      { text: 'BRINQUEDO', syllables: 'BRIN-QUE-DO' },
      { text: 'RECICLAGEM', syllables: 'RE-CI-CLA-GEM' },
      { text: 'TRAVESSÃO', syllables: 'TRA-VES-SÃO' },
    ]),
    makeFluencyBank('seed_g3_dialogos', '3º Ano — Frases com Diálogos e Pausas Expressivas', 'frases_curtas', ['EF03LP07', 'EF35LP01'], [
      { text: '— Olha lá no céu! — exclamou Marina, apontando o arco-íris.' },
      { text: 'A bibliotecária sorriu e perguntou: — Qual aventura você quer descobrir hoje?' },
      { text: 'Enquanto a chuva caía lá fora, os amigos escreviam o jornal da turma.' },
      { text: 'Primeiro, lave bem as frutas; depois, misture tudo em uma tigela limpa.' },
      { text: '— Que bússola antiga! Para onde ela aponta? — cochichou Lucas.' },
    ]),
    makeFluencyBank('seed_g3_instrucional_noticia', '3º Ano — Textos Instrucionais e Notícias', 'pequenos_textos', ['EF03LP11', 'EF03LP18', 'EF35LP01'], [
      {
        genre: 'Notícia Infantil',
        text: 'Estudantes do 3º ano inauguram jardim de borboletas na escola. Na última terça-feira, a turma plantou mudas de lavanda e margarida no quintal escolar. O projeto busca observar a polinização de perto e cuidar da natureza.',
      },
      {
        genre: 'Texto Instrucional',
        text: 'Como fazer um marca-página dobrado: pegue um quadrado de papel colorido, dobre ao meio formando um triângulo e leve as duas pontas até o topo. Depois, desenhe olhos e orelhas de raposa para acompanhar suas leituras!',
      },
    ]),
    makeFluencyBank('seed_g3_fabulas_narrativas', '3º Ano — Fábulas e Narrativas com Diálogo', 'pequenos_textos', ['EF35LP21', 'EF35LP26', 'EF35LP29'], [
      {
        genre: 'Narrativa com Diálogo',
        text: 'Na praça do bairro, o menino encontrou um mapa desenhado em papel amarelado. Ele mostrou para a irmã e disse: — Acho que essa trilha leva até a velha figueira! Ela sorriu, ajustou a mochila e respondeu: — Então vamos investigar agora mesmo!',
      },
      {
        genre: 'Fábula',
        text: 'O vento e o sol discutiam quem era mais forte ao ver um viajante de casaco. O vento soprou com fúria, mas o homem apenas apertou o casaco ainda mais. Em seguida, o sol brilhou suave e quentinho, e logo o viajante tirou o casaco sorrindo. A gentileza venceu a força.',
      },
    ]),
  ],

  4: [
    makeFluencyBank('seed_g4_vocabulario_morfologico', '4º Ano — Vocabulário Morfológico e Científico', 'polissilabas', ['EF04LP01', 'EF04LP08', 'EF35LP01'], [
      { text: 'GENTILEZA', syllables: 'GEN-TI-LE-ZA' },
      { text: 'CORAJOSO', syllables: 'CO-RA-JO-SO' },
      { text: 'DICIONÁRIO', syllables: 'DI-CI-O-NÁ-RIO' },
      { text: 'CONCORDÂNCIA', syllables: 'CON-COR-DÂN-CIA' },
      { text: 'EVIDÊNCIA', syllables: 'E-VI-DÊN-CIA' },
      { text: 'ECOSSISTEMA', syllables: 'E-COS-SIS-TE-MA' },
      { text: 'FENÔMENO', syllables: 'FE-NÔ-ME-NO' },
      { text: 'REPORTAGEM', syllables: 'RE-POR-TA-GEM' },
      { text: 'PERSPECTIVA', syllables: 'PERS-PEC-TI-VA' },
      { text: 'CONSEQUÊNCIA', syllables: 'CON-SE-QUÊN-CIA' },
    ]),
    makeFluencyBank('seed_g4_frases_articuladas', '4º Ano — Períodos com Conectivos e Concordância', 'frases_curtas', ['EF04LP06', 'EF35LP08', 'EF35LP01'], [
      { text: 'Os pesquisadores analisaram os dados do gráfico; portanto, confirmaram a descoberta.' },
      { text: 'Choveu forte durante toda a madrugada, contudo as trilhas da reserva permaneceram seguras.' },
      { text: 'Ontem os estudantes visitaram o museu; amanhã eles apresentarão o relatório à escola.' },
      { text: 'Embora o livro parecesse longo no início, a história prendeu a atenção de toda a turma.' },
    ]),
    makeFluencyBank('seed_g4_divulgacao_cientifica', '4º Ano — Textos de Divulgação Científica', 'pequenos_textos', ['EF04LP19', 'EF04LP20', 'EF35LP01'], [
      {
        genre: 'Divulgação Científica',
        text: 'Por que as estrelas parecem piscar no céu noturno? Na verdade, a luz das estrelas viaja em linha constante pelo espaço. Porém, ao atravessar as camadas de ar em movimento da atmosfera terrestre, essa luz desvia levemente, criando o efeito cintilante que observamos daqui.',
      },
      {
        genre: 'Divulgação Científica',
        text: 'As abelhas nativas sem ferrão desempenham papel fundamental nos ecossistemas brasileiros. Ao visitar dezenas de flores por dia em busca de pólen e néctar, elas garantem a polinização de frutas, sementes e florestas inteiras.',
      },
    ]),
    makeFluencyBank('seed_g4_reportagem_conto', '4º Ano — Reportagem e Conto Literário', 'pequenos_textos', ['EF04LP14', 'EF04LP15', 'EF35LP26'], [
      {
        genre: 'Reportagem Escolar',
        text: 'Clube de leitura transforma recreio em estação de descobertas. Desde março, mais de sessenta alunos do 4º ano trocam livros semanalmente sob a sombra das mangueiras. Segundo a coordenação, o empréstimo na biblioteca cresceu quarenta por cento. Para a estudante Beatriz, dividir histórias torna o recreio muito mais divertido.',
      },
      {
        genre: 'Conto',
        text: 'No sótão da casa do avô, Rafael descobriu uma caixa de madeira cheia de cartas antigas e selos de vários países. Cada envelope trazia uma data e uma paisagem diferente. Ao ler a primeira carta em voz alta, percebeu que aquelas palavras guardavam viagens inteiras na memória da família.',
      },
    ]),
  ],

  5: [
    makeFluencyBank('seed_g5_lexico_critico', '5º Ano — Vocabulário Acadêmico e SAEB', 'polissilabas', ['EF05LP01', 'EF05LP03', 'EF35LP01'], [
      { text: 'PROTAGONISTA', syllables: 'PRO-TA-GO-NIS-TA' },
      { text: 'CONSEQUÊNCIA', syllables: 'CON-SE-QUÊN-CIA' },
      { text: 'INFOGRÁFICO', syllables: 'IN-FO-GRÁ-FI-CO' },
      { text: 'CREDIBILIDADE', syllables: 'CRE-DI-BI-LI-DA-DE' },
      { text: 'ESTATÍSTICA', syllables: 'ES-TA-TÍS-TI-CA' },
      { text: 'INTERLOCUTOR', syllables: 'IN-TER-LO-CU-TOR' },
      { text: 'ARGUMENTAÇÃO', syllables: 'AR-GU-MEN-TA-ÇÃO' },
      { text: 'RETICÊNCIAS', syllables: 'RE-TI-CÊN-CIAS' },
      { text: 'AMBIGUIDADE', syllables: 'AM-BI-GUI-DA-DE' },
      { text: 'PROTAGONISMO', syllables: 'PRO-TA-GO-NIS-MO' },
    ]),
    makeFluencyBank('seed_g5_frases_saeb', '5º Ano — Períodos Complexos e Efeitos de Sentido', 'frases_curtas', ['EF05LP04', 'EF05LP07', 'EF35LP01'], [
      { text: 'Embora a notícia circulasse rapidamente nas redes, os alunos checaram a fonte oficial antes de acreditar.' },
      { text: 'O silêncio tomou conta da sala... e, de repente, o sino tocou anunciando o resultado do concurso!' },
      { text: 'Como a coleta seletiva foi ampliada no bairro, o volume de resíduos reciclados dobrou em seis meses.' },
      { text: 'Os gráficos mostram números claros; todavia, é preciso ler também a legenda para interpretar corretamente.' },
    ]),
    makeFluencyBank('seed_g5_cronica_poema', '5º Ano — Crônica e Poema Expressivo', 'pequenos_textos', ['EF35LP21', 'EF35LP31', 'EF05LP04'], [
      {
        genre: 'Crônica',
        text: 'Toda manhã, o caderno de anotações do senhor Antônio abre antes mesmo da padaria da esquina. Ele escreve o nome das nuvens, o som dos passarinhos e os cumprimentos dos vizinhos apressados. Quando alguém pergunta por que guarda tantas miudezas, ele sorri: "Porque os grandes dias são feitos de pequenos instantes."',
      },
      {
        genre: 'Poema',
        text: 'Ler é abrir janelas onde só havia parede. É navegar sem barco, cruzar montanhas sem pressa e descobrir que cada palavra acende uma lanterna nova dentro do pensamento.',
      },
    ]),
    makeFluencyBank('seed_g5_leitura_critica', '5º Ano — Leitura Crítica e Comparação de Textos (SAEB)', 'pequenos_textos', ['EF05LP15', 'EF05LP16', 'EF35LP15'], [
      {
        genre: 'Artigo Informativo',
        text: 'A água potável disponível no planeta representa menos de três por cento de toda a água da Terra, e grande parte dela está congelada nas calotas polares. Por isso, combater o desperdício doméstico e proteger as nascentes dos rios são medidas urgentes que envolvem escolas, famílias e cidades inteiras.',
      },
      {
        genre: 'Texto de Opinião',
        text: 'Muitas pessoas acreditam que ler livros impressos será totalmente substituído pelas telas. No entanto, bibliotecas escolares vivas provam o contrário: papel e leitura digital podem caminhar juntos. O mais importante não é o suporte, mas garantir tempo diário para que crianças e jovens se encantem pelas palavras.',
      },
    ]),
  ],
};

export function getFluencyBanksForGrade(
  gradeYear: GradeYear,
  grade1AndCustomBanks: ReadingBank[]
): ReadingBank[] {
  if (gradeYear === 1) return grade1AndCustomBanks;
  // Combine this grade's official multi-year banks + any teacher-created custom banks (non-seed)
  const customBanks = grade1AndCustomBanks.filter((b) => !b.isSystemSeed && b.active);
  return [...MULTI_YEAR_FLUENCY_BANKS[gradeYear], ...customBanks];
}

// ============================================================================
// 4. DITADO MÁGICO / SONDAGEM ORTOGRÁFICA MULTI-ANO (2º ao 5º ano — 16 decks)
// ============================================================================
function makeMultiYearDeck(
  gradeYear: Exclude<GradeYear, 1>,
  bimester: 1 | 2 | 3 | 4,
  semanticField: string,
  themeEmoji: string,
  description: string,
  words: Array<{
    slot: 'polissilaba' | 'trissilaba' | 'dissilaba' | 'monossilaba';
    slotLabel: string;
    word: string;
    syllables: string[];
    emoji: string;
  }>,
  sentenceText: string,
  sentenceEmoji: string
): DiagnosticDictationDeck {
  const prefix = `g${gradeYear}_b${bimester}`;
  return {
    id: `sondagem_${prefix}`,
    bimester,
    semanticField: `${gradeYear}º Ano • ${semanticField}`,
    themeEmoji,
    description,
    words: words.map((w, idx) => ({
      ...w,
      spokenPrompt: `Escreva a palavra: ${w.word.toLowerCase()}.`,
      promptKey: `diag_${prefix}_w${idx + 1}`,
    })),
    sentence: {
      text: sentenceText,
      emoji: sentenceEmoji,
      spokenPrompt: `Agora escreva a frase completa: ${sentenceText}`,
      promptKey: `diag_${prefix}_sent`,
    },
  };
}

export const MULTI_YEAR_DIAGNOSTIC_DECKS: Record<Exclude<GradeYear, 1>, DiagnosticDictationDeck[]> = {
  2: [
    makeMultiYearDeck(2, 1, 'Sílabas Complexas (CCV/CVC)', '⭐', 'Sondagem de sílabas travadas e encontros consonantais + frase.', [
      { slot: 'polissilaba', slotLabel: 'Sílaba CCV + travada', word: 'BICICLETA', syllables: ['BI', 'CI', 'CLE', 'TA'], emoji: '🚲' },
      { slot: 'trissilaba', slotLabel: 'Encontro TR + VC', word: 'ESTRELA', syllables: ['ES', 'TRE', 'LA'], emoji: '⭐' },
      { slot: 'dissilaba', slotLabel: 'Encontro PR', word: 'PRATO', syllables: ['PRA', 'TO'], emoji: '🍽️' },
      { slot: 'monossilaba', slotLabel: 'Encontro FL + R', word: 'FLOR', syllables: ['FLOR'], emoji: '🌸' },
    ], 'A ESTRELA BRILHA NA FLORESTA.', '✨'),
    makeMultiYearDeck(2, 2, 'Ortografia M/N, R/RR e Til', '🥁', 'Sondagem de M antes de P/B, dígrafos e nasalização + frase.', [
      { slot: 'polissilaba', slotLabel: 'Dígrafo SS + NH', word: 'PASSARINHO', syllables: ['PAS', 'SA', 'RI', 'NHO'], emoji: '🐦' },
      { slot: 'trissilaba', slotLabel: 'Ç + Til (ÃO)', word: 'CORAÇÃO', syllables: ['CO', 'RA', 'ÇÃO'], emoji: '❤️' },
      { slot: 'dissilaba', slotLabel: 'M antes de B', word: 'TAMBOR', syllables: ['TAM', 'BOR'], emoji: '🥁' },
      { slot: 'monossilaba', slotLabel: 'Nasal (ÃO)', word: 'PÃO', syllables: ['PÃO'], emoji: '🥖' },
    ], 'O PASSARINHO CANTOU PERTO DO TAMBOR.', '🎵'),
    makeMultiYearDeck(2, 3, 'Escola e Recados (Bilhete)', '📝', 'Sondagem de vocabulário escolar, H inicial e pontuação + frase.', [
      { slot: 'polissilaba', slotLabel: 'H inicial + acento', word: 'HISTÓRIA', syllables: ['HIS', 'TÓ', 'RI', 'A'], emoji: '📖' },
      { slot: 'trissilaba', slotLabel: 'Dígrafo LH', word: 'BILHETE', syllables: ['BI', 'LHE', 'TE'], emoji: '📝' },
      { slot: 'dissilaba', slotLabel: 'Sílaba travada', word: 'LÁPIS', syllables: ['LÁ', 'PIS'], emoji: '✏️' },
      { slot: 'monossilaba', slotLabel: 'Encontro TR', word: 'TREM', syllables: ['TREM'], emoji: '🚂' },
    ], 'CLARA ESCREVEU UM BILHETE NA ESCOLA.', '💌'),
    makeMultiYearDeck(2, 4, 'Narrativas e Natureza', '🦋', 'Sondagem final do 2º ano com palavras complexas e frase narrativa.', [
      { slot: 'polissilaba', slotLabel: 'Polissílaba CCV', word: 'BIBLIOTECA', syllables: ['BI', 'BLI', 'O', 'TE', 'CA'], emoji: '📚' },
      { slot: 'trissilaba', slotLabel: 'Sílaba travada + N', word: 'AVENTURA', syllables: ['A', 'VEN', 'TU', 'RA'], emoji: '🧭' },
      { slot: 'dissilaba', slotLabel: 'Sílaba travada', word: 'LIVRO', syllables: ['LI', 'VRO'], emoji: '📘' },
      { slot: 'monossilaba', slotLabel: 'L final', word: 'SOL', syllables: ['SOL'], emoji: '☀️' },
    ], 'A BORBOLETA VOOU SOBRE O JARDIM.', '🦋'),
  ],

  3: [
    makeMultiYearDeck(3, 1, 'Contextuais (G/GU, C/QU, S/SS)', '🚀', 'Sondagem das correspondências contextuais do 3º ano.', [
      { slot: 'polissilaba', slotLabel: 'QU + C suave', word: 'AQUECIMENTO', syllables: ['A', 'QUE', 'CI', 'MEN', 'TO'], emoji: '☀️' },
      { slot: 'trissilaba', slotLabel: 'G + SS', word: 'GIRASSOL', syllables: ['GI', 'RAS', 'SOL'], emoji: '🌻' },
      { slot: 'dissilaba', slotLabel: 'GU antes de E', word: 'GUERRA', syllables: ['GUER', 'RA'], emoji: '🛡️' },
      { slot: 'monossilaba', slotLabel: 'Dígrafo CH', word: 'CHÃO', syllables: ['CHÃO'], emoji: '🌍' },
    ], 'O FOGUETE SUBIU ACIMA DAS NUVENS.', '🚀'),
    makeMultiYearDeck(3, 2, 'Acentuação e Sílaba Tônica', '💡', 'Sondagem de oxítonas, paroxítonas e proparoxítonas.', [
      { slot: 'polissilaba', slotLabel: 'Proparoxítona', word: 'MATEMÁTICA', syllables: ['MA', 'TE', 'MÁ', 'TI', 'CA'], emoji: '🔢' },
      { slot: 'trissilaba', slotLabel: 'Proparoxítona', word: 'LÂMPADA', syllables: ['LÂM', 'PA', 'DA'], emoji: '💡' },
      { slot: 'dissilaba', slotLabel: 'Oxítona em É', word: 'CAFÉ', syllables: ['CA', 'FÉ'], emoji: '☕' },
      { slot: 'monossilaba', slotLabel: 'Monossílaba tônica', word: 'PÉ', syllables: ['PÉ'], emoji: '🦶' },
    ], 'O PÁSSARO POUSOU NA ÁRVORE DO QUINTAL.', '🐦'),
    makeMultiYearDeck(3, 3, 'Instruções e Jornal Escolar', '📰', 'Sondagem de substantivos, verbos e prefixos/sufixos.', [
      { slot: 'polissilaba', slotLabel: 'Encontro CL + GEM', word: 'RECICLAGEM', syllables: ['RE', 'CI', 'CLA', 'GEM'], emoji: '♻️' },
      { slot: 'trissilaba', slotLabel: 'Dígrafo CH', word: 'MANCHETE', syllables: ['MAN', 'CHE', 'TE'], emoji: '📰' },
      { slot: 'dissilaba', slotLabel: 'Verbo ação', word: 'LER', syllables: ['LER'], emoji: '📖' },
      { slot: 'monossilaba', slotLabel: 'Nasal', word: 'BEM', syllables: ['BEM'], emoji: '✅' },
    ], 'A TURMA PUBLICOU UMA NOTÍCIA CRIATIVA.', '✍️'),
    makeMultiYearDeck(3, 4, 'Diálogos e Coesão Narrativa', '💬', 'Sondagem final do 3º ano com conectivos e pontuação.', [
      { slot: 'polissilaba', slotLabel: 'Proparoxítona', word: 'PARÁGRAFO', syllables: ['PA', 'RÁ', 'GRA', 'FO'], emoji: '¶' },
      { slot: 'trissilaba', slotLabel: 'SS + ÃO', word: 'TRAVESSÃO', syllables: ['TRA', 'VES', 'SÃO'], emoji: '💬' },
      { slot: 'dissilaba', slotLabel: 'Sílaba travada', word: 'TEXTO', syllables: ['TEX', 'TO'], emoji: '📄' },
      { slot: 'monossilaba', slotLabel: 'Conjunção', word: 'MAS', syllables: ['MAS'], emoji: '🔀' },
    ], 'ENQUANTO CHOVIA, LUCAS REVISOU SEU TEXTO.', '🌧️'),
  ],

  4: [
    makeMultiYearDeck(4, 1, 'Ortografia Morfológica (-EZA/-OSO)', '🦁', 'Sondagem de derivação, sufixos e L/U final.', [
      { slot: 'polissilaba', slotLabel: 'Sufixo -EZA (Z)', word: 'GENTILEZA', syllables: ['GEN', 'TI', 'LE', 'ZA'], emoji: '🌷' },
      { slot: 'trissilaba', slotLabel: 'Sufixo -OSO (S)', word: 'CORAJOSO', syllables: ['CO', 'RA', 'JO', 'SO'], emoji: '🦁' },
      { slot: 'dissilaba', slotLabel: 'X com som de Z', word: 'EXEMPLO', syllables: ['E', 'XEM', 'PLO'], emoji: '📌' },
      { slot: 'monossilaba', slotLabel: 'L final', word: 'SUL', syllables: ['SUL'], emoji: '🧭' },
    ], 'A GENTILEZA TORNA A ESCOLA MAIS ACOLHEDORA.', '💛'),
    makeMultiYearDeck(4, 2, 'Verbos (-AM/-ÃO) e Dicionário', '📕', 'Sondagem de concordância verbal e tempos passado/futuro.', [
      { slot: 'polissilaba', slotLabel: 'Paroxítona ditongo', word: 'DICIONÁRIO', syllables: ['DI', 'CI', 'O', 'NÁ', 'RIO'], emoji: '📕' },
      { slot: 'trissilaba', slotLabel: 'Passado (-AM)', word: 'ESTUDARAM', syllables: ['ES', 'TU', 'DA', 'RAM'], emoji: '📚' },
      { slot: 'dissilaba', slotLabel: 'Futuro (-ÃO)', word: 'IRÃO', syllables: ['I', 'RÃO'], emoji: '⏩' },
      { slot: 'monossilaba', slotLabel: 'Pronome tônico', word: 'NÓS', syllables: ['NÓS'], emoji: '👥' },
    ], 'ONTEM OS ALUNOS PESQUISARAM E AMANHÃ APRESENTARÃO.', '🔭'),
    makeMultiYearDeck(4, 3, 'Ciência, Dados e Reportagem', '🔬', 'Sondagem de vocabulário jornalístico e científico.', [
      { slot: 'polissilaba', slotLabel: 'SS morfológico', word: 'ECOSSISTEMA', syllables: ['E', 'COS', 'SIS', 'TE', 'MA'], emoji: '🌎' },
      { slot: 'trissilaba', slotLabel: 'Proparoxítona', word: 'GRÁFICO', syllables: ['GRÁ', 'FI', 'CO'], emoji: '📊' },
      { slot: 'dissilaba', slotLabel: 'QU + S/Z', word: 'PESQUISA', syllables: ['PES', 'QUI', 'SA'], emoji: '🧪' },
      { slot: 'monossilaba', slotLabel: 'Substantivo', word: 'LUZ', syllables: ['LUZ'], emoji: '💡' },
    ], 'A PESQUISA MOSTROU EVIDÊNCIAS NO GRÁFICO.', '📈'),
    makeMultiYearDeck(4, 4, 'Coesão e Argumentação', '🗣️', 'Sondagem final do 4º ano com conectivos e revisão.', [
      { slot: 'polissilaba', slotLabel: 'Acento circunflexo', word: 'COERÊNCIA', syllables: ['CO', 'E', 'RÊN', 'CIA'], emoji: '🧠' },
      { slot: 'trissilaba', slotLabel: 'Conectivo conclusão', word: 'PORTANTO', syllables: ['POR', 'TAN', 'TO'], emoji: '➡️' },
      { slot: 'dissilaba', slotLabel: 'Sílaba travada', word: 'FONTE', syllables: ['FON', 'TE'], emoji: '🔎' },
      { slot: 'monossilaba', slotLabel: 'Conectivo causal', word: 'POIS', syllables: ['POIS'], emoji: '🔗' },
    ], 'DEFENDEMOS A RECICLAGEM, PORTANTO CUIDAMOS DO PLANETA.', '♻️'),
  ],

  5: [
    makeMultiYearDeck(5, 1, 'Verbos, Hiatos e Precisão (5º Ano)', '⚙️', 'Sondagem de tempos verbais, hiatos acentuados e ortografia.', [
      { slot: 'polissilaba', slotLabel: 'Hiato + -AM', word: 'CONSTRUÍRAM', syllables: ['CONS', 'TRU', 'Í', 'RAM'], emoji: '🏗️' },
      { slot: 'trissilaba', slotLabel: 'Dígrafo XC + Ç', word: 'EXCEÇÃO', syllables: ['EX', 'CE', 'ÇÃO'], emoji: '⭐' },
      { slot: 'dissilaba', slotLabel: 'SS + C suave', word: 'ESSÊNCIA', syllables: ['ES', 'SÊN', 'CIA'], emoji: '💎' },
      { slot: 'monossilaba', slotLabel: 'Verbo passado', word: 'FEZ', syllables: ['FEZ'], emoji: '✅' },
    ], 'OS ESTUDANTES CONSTRUÍRAM UM PROJETO ESSENCIAL.', '🌟'),
    makeMultiYearDeck(5, 2, 'Conjunções e Relações Lógicas', '🌉', 'Sondagem de conectivos, causa/consequência e pontuação.', [
      { slot: 'polissilaba', slotLabel: 'QU + circunflexo', word: 'CONSEQUÊNCIA', syllables: ['CON', 'SE', 'QUÊN', 'CIA'], emoji: '🎯' },
      { slot: 'trissilaba', slotLabel: 'Adversativa', word: 'TODAVIA', syllables: ['TO', 'DA', 'VI', 'A'], emoji: '🔀' },
      { slot: 'dissilaba', slotLabel: 'M antes de B', word: 'EMBORA', syllables: ['EM', 'BO', 'RA'], emoji: '⚖️' },
      { slot: 'monossilaba', slotLabel: 'Voz verbal', word: 'VOZ', syllables: ['VOZ'], emoji: '🗣️' },
    ], 'EMBORA CHOVESSE, A FEIRA DE LEITURA FOI UM SUCESSO.', '📚'),
    makeMultiYearDeck(5, 3, 'Infográficos e Leitura Crítica', '📈', 'Sondagem de vocabulário crítico e checagem de fontes.', [
      { slot: 'polissilaba', slotLabel: 'Proparoxítona', word: 'INFOGRÁFICO', syllables: ['IN', 'FO', 'GRÁ', 'FI', 'CO'], emoji: '📈' },
      { slot: 'trissilaba', slotLabel: 'Proparoxítona', word: 'ESTATÍSTICA', syllables: ['ES', 'TA', 'TÍS', 'TI', 'CA'], emoji: '📊' },
      { slot: 'dissilaba', slotLabel: 'Dígrafo NH/CH', word: 'CHECAR', syllables: ['CHE', 'CAR'], emoji: '🔎' },
      { slot: 'monossilaba', slotLabel: 'Substantivo', word: 'PAZ', syllables: ['PAZ'], emoji: '🕊️' },
    ], 'VERIFIQUE A FONTE ANTES DE COMPARTILHAR A NOTÍCIA.', '🛡️'),
    makeMultiYearDeck(5, 4, 'Síntese Literária e Autonomia', '🎓', 'Sondagem final do 5º ano integrando fluência, coesão e autoria.', [
      { slot: 'polissilaba', slotLabel: 'Protagonismo', word: 'PROTAGONISMO', syllables: ['PRO', 'TA', 'GO', 'NIS', 'MO'], emoji: '🎓' },
      { slot: 'trissilaba', slotLabel: 'Proparoxítona', word: 'CRÔNICA', syllables: ['CRÔ', 'NI', 'CA'], emoji: '☕' },
      { slot: 'dissilaba', slotLabel: 'Paroxítona X', word: 'CLÍMAX', syllables: ['CLÍ', 'MAX'], emoji: '⛰️' },
      { slot: 'monossilaba', slotLabel: 'Substantivo', word: 'FIM', syllables: ['FIM'], emoji: '🏁' },
    ], 'A LEITURA CRÍTICA CONSTRÓI AUTONOMIA E CIDADANIA.', '🚀'),
  ],
};

export function getDiagnosticDecksForGrade(gradeYear: GradeYear): DiagnosticDictationDeck[] {
  if (gradeYear === 1) return DIAGNOSTIC_DICTATION_DECKS;
  return MULTI_YEAR_DIAGNOSTIC_DECKS[gradeYear];
}

// ============================================================================
// 5. CALIGRAFIA & TRAÇADO MULTI-ANO (2º ao 5º ano — 10 práticas cursivas/ano)
// ============================================================================
function makeTracingItems(
  gradeYear: Exclude<GradeYear, 1>,
  specs: Array<{ text: string; emoji: string; focusTag: string; hint: string }>
): MultiYearTracingItem[] {
  return specs.map((s, idx) => ({
    id: `trace_g${gradeYear}_${idx + 1}`,
    label: s.text,
    displayText: s.text.toUpperCase(),
    lowerText: s.text.toLowerCase(),
    emoji: s.emoji,
    focusTag: s.focusTag,
    strokeHint: s.hint,
    spokenPrompt: `Vamos praticar a escrita de ${s.text.toLowerCase()}. ${s.hint}`,
    promptKey: `trace_g${gradeYear}_${idx + 1}`,
  }));
}

export const MULTI_YEAR_TRACING_ITEMS: Record<Exclude<GradeYear, 1>, MultiYearTracingItem[]> = {
  2: makeTracingItems(2, [
    { text: 'prato', emoji: '🍽️', focusTag: 'Encontro PR', hint: 'Ligue o p ao r sem levantar o lápis na cursiva.' },
    { text: 'estrela', emoji: '⭐', focusTag: 'Encontro TR', hint: 'Faça o traço do t só depois de terminar a palavra.' },
    { text: 'floresta', emoji: '🌳', focusTag: 'Encontro FL', hint: 'Suba alto na alça do f e do l com calma.' },
    { text: 'tambor', emoji: '🥁', focusTag: 'M antes de B', hint: 'Capriche nas três perninhas do m antes do b.' },
    { text: 'coração', emoji: '❤️', focusTag: 'Ç + Til', hint: 'Coloque a cedilha e o til ao finalizar o traçado.' },
    { text: 'coelho', emoji: '🐇', focusTag: 'Dígrafo LH', hint: 'Mantenha o l e o h na mesma altura.' },
    { text: 'chuva', emoji: '🌧️', focusTag: 'Dígrafo CH', hint: 'Escreva c e h juntinhos em movimento contínuo.' },
    { text: 'bilhete', emoji: '📝', focusTag: 'Gênero', hint: 'Deixe o espaçamento bem uniforme entre as letras.' },
    { text: 'alegria', emoji: '😄', focusTag: 'Encontro GR', hint: 'Desça a perninha do g abaixo da linha de base.' },
    { text: 'história', emoji: '📖', focusTag: 'H inicial', hint: 'Lembre do pingo no i e do acento agudo no ó.' },
  ]),
  3: makeTracingItems(3, [
    { text: 'foguete', emoji: '🚀', focusTag: 'Dígrafo GU', hint: 'Desça suave no f e no g mantendo a linha alinhada.' },
    { text: 'girassol', emoji: '🌻', focusTag: 'SS', hint: 'Trace os dois s lado a lado sem pressa.' },
    { text: 'lâmpada', emoji: '💡', focusTag: 'Proparoxítona', hint: 'Coloque o acento circunflexo bem centralizado no â.' },
    { text: 'bússola', emoji: '🧭', focusTag: 'Acento + SS', hint: 'Suba alto nas hastes do b e do l.' },
    { text: 'relógio', emoji: '⏰', focusTag: 'Paroxítona', hint: 'Pingo no i e acento agudo no ó ao final.' },
    { text: 'fábula', emoji: '🐢', focusTag: 'Gênero', hint: 'Mantenha as letras arredondadas e legíveis.' },
    { text: 'manchete', emoji: '📰', focusTag: 'Notícia', hint: 'Três arcos no m, dois no n e corte reto no t.' },
    { text: 'travessão', emoji: '💬', focusTag: 'Diálogo', hint: 'Finalize com o til sobre o a.' },
    { text: 'parágrafo', emoji: '¶', focusTag: 'Estrutura', hint: 'Desça p, g e f abaixo da linha guia.' },
    { text: 'expressão', emoji: '🎭', focusTag: 'Fluência', hint: 'Trace o x com calma e finalize o ão.' },
  ]),
  4: makeTracingItems(4, [
    { text: 'gentileza', emoji: '🌷', focusTag: 'Sufixo -EZA', hint: 'Lembre-se do z com laço abaixo da linha.' },
    { text: 'corajoso', emoji: '🦁', focusTag: 'Sufixo -OSO', hint: 'Pingo no j e curvas regulares no o e no s.' },
    { text: 'dicionário', emoji: '📕', focusTag: 'Consulta', hint: 'Mantenha o ritmo fluido em palavras maiores.' },
    { text: 'pesquisa', emoji: '🧪', focusTag: 'Ciência', hint: 'Atenção ao p e ao q descendo abaixo da linha.' },
    { text: 'gráfico', emoji: '📊', focusTag: 'Dados', hint: 'Acento agudo no á e pingo no i no final.' },
    { text: 'evidência', emoji: '🔬', focusTag: 'Fato', hint: 'Acento circunflexo no ê com nitidez.' },
    { text: 'argumento', emoji: '🗣️', focusTag: 'Opinião', hint: 'Espaço uniforme entre letras e arcos do m/n.' },
    { text: 'portanto', emoji: '➡️', focusTag: 'Conectivo', hint: 'Corte os dois t na mesma altura.' },
    { text: 'coerência', emoji: '🧠', focusTag: 'Texto', hint: 'Mantenha as vogais abertas e bem desenhadas.' },
    { text: 'autoria', emoji: '✍️', focusTag: 'Escrita', hint: 'Caligrafia legível valoriza a sua autoria!' },
  ]),
  5: makeTracingItems(5, [
    { text: 'pretérito', emoji: '⏪', focusTag: 'Verbos', hint: 'Trace os dois t na mesma altura e acentue o é.' },
    { text: 'conjunção', emoji: '🌉', focusTag: 'SAEB D12', hint: 'Finalize com pingo no j, cedilha e til.' },
    { text: 'metáfora', emoji: '✨', focusTag: 'Sentido', hint: 'Escrita fluida com acento agudo no á.' },
    { text: 'reticências', emoji: '…', focusTag: 'SAEB D14', hint: 'Atenção ao acento circunflexo no ê.' },
    { text: 'infográfico', emoji: '📈', focusTag: 'SAEB D5', hint: 'Mantenha a proporcionalidade das hastes altas.' },
    { text: 'finalidade', emoji: '🧭', focusTag: 'SAEB D9', hint: 'Hastes altas do f, l e d na mesma linha.' },
    { text: 'comparação', emoji: '⚖️', focusTag: 'SAEB D15', hint: 'M antes de P bem claro na cursiva.' },
    { text: 'crônica', emoji: '☕', focusTag: 'Literatura', hint: 'Acento circunflexo no ô com clareza.' },
    { text: 'prosódia', emoji: '🎵', focusTag: 'Fluência', hint: 'Traço firme no p e acento agudo no ó.' },
    { text: 'autonomia', emoji: '🎓', focusTag: '5º Ano', hint: 'Escrita cursiva ágil, elegante e legível!' },
  ]),
};

export function getTracingItemsForGrade(gradeYear: Exclude<GradeYear, 1>): MultiYearTracingItem[] {
  return MULTI_YEAR_TRACING_ITEMS[gradeYear];
}
