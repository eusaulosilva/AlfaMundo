export interface AlphabetTracingItem {
  letter: string;
  lower: string;
  word: string;
  emoji: string;
  isVowel: boolean;
  strokeHintBastao: string;
  strokeHintCursiva: string;
  spokenPrompt: string;
}

// Alfabeto completo A–Z alinhado à BNCC EF01LP10, EF01LP11 e EF01LP01
export const ALPHABET_TRACING_ITEMS: AlphabetTracingItem[] = [
  { letter: 'A', lower: 'a', word: 'ABELHA', emoji: '🐝', isVowel: true, strokeHintBastao: 'Sobe, desce e corta no meio!', strokeHintCursiva: 'Faz a bolinha redonda e puxa a perninha.', spokenPrompt: 'Letra A de abelha!' },
  { letter: 'B', lower: 'b', word: 'BOLA', emoji: '⚽', isVowel: false, strokeHintBastao: 'Desce retinho e faz duas barriguinhas.', strokeHintCursiva: 'Sobe fazendo laço alto e dobra na ponta.', spokenPrompt: 'Letra B de bola!' },
  { letter: 'C', lower: 'c', word: 'CASA', emoji: '🏠', isVowel: false, strokeHintBastao: 'Começa em cima e faz uma curva aberta.', strokeHintCursiva: 'Curvinha suave aberta para a direita.', spokenPrompt: 'Letra C de casa!' },
  { letter: 'D', lower: 'd', word: 'DADO', emoji: '🎲', isVowel: false, strokeHintBastao: 'Desce retinho e fecha com um barrigão.', strokeHintCursiva: 'Bolinha redonda, sobe alto e desce no mesmo caminho.', spokenPrompt: 'Letra D de dado!' },
  { letter: 'E', lower: 'e', word: 'ELEFANTE', emoji: '🐘', isVowel: true, strokeHintBastao: 'Desce retinho e puxa 3 bracinhos.', strokeHintCursiva: 'Sobe, faz uma voltinha e desce leve.', spokenPrompt: 'Letra E de elefante!' },
  { letter: 'F', lower: 'f', word: 'FOCA', emoji: '🦭', isVowel: false, strokeHintBastao: 'Desce retinho e faz 2 bracinhos em cima.', strokeHintCursiva: 'Sobe laço alto, desce comprido e fecha.', spokenPrompt: 'Letra F de foca!' },
  { letter: 'G', lower: 'g', word: 'GATO', emoji: '🐱', isVowel: false, strokeHintBastao: 'Faz a curva do C e entra um risquinho.', strokeHintCursiva: 'Bolinha, desce o rabinho e faz um laço embaixo.', spokenPrompt: 'Letra G de gato!' },
  { letter: 'H', lower: 'h', word: 'HIPOPÓTAMO', emoji: '🦛', isVowel: false, strokeHintBastao: 'Dois pauzinhos em pé e uma ponte no meio.', strokeHintCursiva: 'Sobe um laço alto, desce e faz um morrinho.', spokenPrompt: 'Letra H de hipopótamo!' },
  { letter: 'I', lower: 'i', word: 'ILHA', emoji: '🏝️', isVowel: true, strokeHintBastao: 'Um risquinho reto de cima para baixo.', strokeHintCursiva: 'Sobe curtinho, desce e coloca o pinguinho.', spokenPrompt: 'Letra I de ilha!' },
  { letter: 'J', lower: 'j', word: 'JACARÉ', emoji: '🐊', isVowel: false, strokeHintBastao: 'Desce retinho e faz uma curvinha de guarda-chuva.', strokeHintCursiva: 'Desce o rabinho, faz o laço e coloca o pinguinho.', spokenPrompt: 'Letra J de jacaré!' },
  { letter: 'K', lower: 'k', word: 'KIWI', emoji: '🥝', isVowel: false, strokeHintBastao: 'Desce retinho e puxa duas perninhas inclinadas.', strokeHintCursiva: 'Sobe laço alto, faz voltinha e puxa a perna.', spokenPrompt: 'Letra K de kiwi!' },
  { letter: 'L', lower: 'l', word: 'LUA', emoji: '🌙', isVowel: false, strokeHintBastao: 'Desce retinho e vira para a direita.', strokeHintCursiva: 'Sobe fazendo um laço comprido e elegante.', spokenPrompt: 'Letra L de lua!' },
  { letter: 'M', lower: 'm', word: 'MALA', emoji: '🧳', isVowel: false, strokeHintBastao: 'Sobe, desce no meio, sobe de novo e desce.', strokeHintCursiva: 'Faz três morrinhos redondinhos juntos.', spokenPrompt: 'Letra M de mala!' },
  { letter: 'N', lower: 'n', word: 'NAVE', emoji: '🚀', isVowel: false, strokeHintBastao: 'Sobe, desce inclinado e sobe retinho.', strokeHintCursiva: 'Faz dois morrinhos redondinhos juntos.', spokenPrompt: 'Letra N de nave!' },
  { letter: 'O', lower: 'o', word: 'OVO', emoji: '🥚', isVowel: true, strokeHintBastao: 'Faz uma roda bem redondinha fechada.', strokeHintCursiva: 'Bolinha redonda com um chapeuzinho por dentro.', spokenPrompt: 'Letra O de ovo!' },
  { letter: 'P', lower: 'p', word: 'PATO', emoji: '🦆', isVowel: false, strokeHintBastao: 'Desce retinho e faz uma barriguinha em cima.', strokeHintCursiva: 'Sobe, desce comprido e faz o morrinho.', spokenPrompt: 'Letra P de pato!' },
  { letter: 'Q', lower: 'q', word: 'QUEIJO', emoji: '🧀', isVowel: false, strokeHintBastao: 'Faz uma bola redonda e um rabinho embaixo.', strokeHintCursiva: 'Bolinha redonda e desce reto para baixo.', spokenPrompt: 'Letra Q de queijo!' },
  { letter: 'R', lower: 'r', word: 'RATO', emoji: '🐭', isVowel: false, strokeHintBastao: 'Desce retinho, barriguinha em cima e perninha.', strokeHintCursiva: 'Sobe curtinho, faz um teto reto e desce.', spokenPrompt: 'Letra R de rato!' },
  { letter: 'S', lower: 's', word: 'SAPO', emoji: '🐸', isVowel: false, strokeHintBastao: 'Curvinha da cobrinha de cima para baixo.', strokeHintCursiva: 'Sobe inclinado e faz uma barriguinha.', spokenPrompt: 'Letra S de sapo!' },
  { letter: 'T', lower: 't', word: 'TATU', emoji: '🦔', isVowel: false, strokeHintBastao: 'Faz o telhadinho em cima e desce no meio.', strokeHintCursiva: 'Sobe alto, desce no mesmo lugar e corta.', spokenPrompt: 'Letra T de tatu!' },
  { letter: 'U', lower: 'u', word: 'UVA', emoji: '🍇', isVowel: true, strokeHintBastao: 'Desce, faz curva embaixo e sobe igual.', strokeHintCursiva: 'Sobe, desce, faz curva e sobe de novo.', spokenPrompt: 'Letra U de uva!' },
  { letter: 'V', lower: 'v', word: 'VACA', emoji: '🐄', isVowel: false, strokeHintBastao: 'Desce inclinado até o biquinho e sobe.', strokeHintCursiva: 'Faz um morrinho, desce curva e puxa em cima.', spokenPrompt: 'Letra V de vaca!' },
  { letter: 'W', lower: 'w', word: 'WAFFLE', emoji: '🧇', isVowel: false, strokeHintBastao: 'Dois Vs juntinhos: desce, sobe, desce, sobe!', strokeHintCursiva: 'Duas curvinhas seguidas para cima.', spokenPrompt: 'Letra W de waffle!' },
  { letter: 'X', lower: 'x', word: 'XÍCARA', emoji: '☕', isVowel: false, strokeHintBastao: 'Cruza dois risquinhos inclinados no meio.', strokeHintCursiva: 'Duas curvinhas de costas uma para a outra.', spokenPrompt: 'Letra X de xícara!' },
  { letter: 'Y', lower: 'y', word: 'YOGA', emoji: '🧘', isVowel: false, strokeHintBastao: 'Dois bracinhos abertos em cima e desce reto.', strokeHintCursiva: 'Curvinha do U e desce o laço embaixo.', spokenPrompt: 'Letra Y de yoga!' },
  { letter: 'Z', lower: 'z', word: 'ZEBRA', emoji: '🦓', isVowel: false, strokeHintBastao: 'Vai para a direita, desce inclinado e vai de novo.', strokeHintCursiva: 'Faz um morrinho pequeno e desce o laço.', spokenPrompt: 'Letra Z de zebra!' },
];
