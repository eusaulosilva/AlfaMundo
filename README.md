# AlfaMundo — Aventura da Alfabetização

Plataforma web responsiva (PWA) de alfabetização gamificada, idealizada como projeto pedagógico e tecnológico autoral da **Professora Kátia Valeria Rocha**, alinhada à **BNCC**.

## Visão Pedagógica

O AlfaMundo une tecnologia, ludicidade, consciência fonológica, leitura, escrita e acompanhamento individualizado da evolução de cada criança — funcionando em celulares, tablets, notebooks e lousas digitais, com possibilidade de instalação direta na tela inicial (PWA).

## Territórios do Mundo das Letras

1. **🔤 Floresta das Letras** (`EF01LP04 / EF01LP07`) — Reconhecimento de letras, vogais e sons iniciais.
2. **🧩 Ilha das Sílabas** (`EF01LP06 / EF01LP08`) — Formação e combinação de sílabas (incluindo a missão *Descobrindo as Sílabas*).
3. **🏰 Reino das Palavras** (`EF01LP05 / EF01LP09`) — Leitura e montagem de palavras por sílabas.
4. **🚂 Trem das Frases** (`EF01LP12 / EF01LP02`) — Organização de palavras e leitura de frases.
5. **📚 Vila das Histórias** (`EF12LP04 / EF01LP16`) — Pequenas histórias com leitura em áudio e compreensão textual.
6. **🏆 Castelo dos Leitores** (`EF01LP01 / EF12LP01`) — Desafios adaptativos mistos e conquistas individuais.

## Diferenciais Implementados

- **Motor Pedagógico Adaptativo:** ajusta a dificuldade das missões e gera sugestões de intervenção por habilidade BNCC.
- **Professora Virtual (TTS + Estúdio de Voz):** instruções em português falado com suporte para a Professora Kátia gravar sua própria voz para palavras e incentivos.
- **Caderno de Leitura Digital:** 10 palavras diárias com separação silábica, áudio e registro de conquistas.
- **Mercadinho das Letras:** troca das estrelas conquistadas por avatares e adesivos virtuais.
- **Alfabetização Inclusiva:** modo **CAIXA ALTA (Letra Bastão)**, voz pausada, leitura automática, alto contraste/modo calmo e **zero limite obrigatório de tempo**.
- **Painel do Professor:** gestão da turma, hipóteses de escrita, relatórios por território, sugestões de intervenção e Cronograma 2027.
- **Atividades Impressas (A4):** gerador de folhas complementares formatadas para impressão ou PDF.

## Desenvolvimento Local

```bash
bun install
bun run dev
```

Build de produção e servidor Node.js:

```bash
bun run build
npm start
```
