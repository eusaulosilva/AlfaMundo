import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ALPHABET_TRACING_ITEMS } from '../src/data/alphabetTracing';
import {
  LETTER_QUESTIONS,
  MARKET_ITEMS,
  PHONEME_CARDS,
  PSEUDOWORD_QUESTIONS,
  READING_NOTEBOOK_DAYS,
  SENTENCE_EXERCISES,
  STORY_QUESTIONS,
  SYLLABLE_QUESTIONS,
  TEACHER_VOICE_PROMPTS,
  TERRITORIES,
  WORD_EXERCISES,
} from '../src/data/curriculum';
import { READING_BANKS_SEED } from '../src/data/readingBanksSeed';
import {
  MULTI_YEAR_DIAGNOSTIC_DECKS,
  MULTI_YEAR_FLUENCY_BANKS,
  MULTI_YEAR_NOTEBOOK_DAYS,
  MULTI_YEAR_PHONICS_CARDS,
  MULTI_YEAR_TRACING_ITEMS,
} from '../src/data/multiYearActivities';
import { LUMI_PERSONAS } from '../src/data/pedagogicalCatalog';
import '../src/data/trails';
import { getAllRegisteredMissions } from '../src/lib/missionEngine';
import { computeOfflineAudioId } from '../src/lib/offlineAudioHash';
import { DIAGNOSTIC_DICTATION_DECKS } from '../src/lib/psychogenesisClassifier';
import { normalizeForNaturalSpeech, SYLLABLE_PRONUNCIATION } from '../src/lib/speech';

const PROJECT_ID = process.env.GCP_TTS_PROJECT_ID || 'alfamundo-app-edu';
const VOICE_NAME = process.env.GCP_TTS_VOICE || 'pt-BR-Chirp3-HD-Aoede';
const SPEAKING_RATE = 0.91;
const MAX_TOTAL_CHARS_SAFETY_CAP = 120_000; // Hard cap at 12% of the 1,000,000 free monthly chars
const CONCURRENCY = 2;
const PACE_DELAY_MS = 450;

const OUT_AUDIO_DIR = path.resolve(import.meta.dir, '../public/audio/tts');
const OUT_INDEX_FILE = path.resolve(import.meta.dir, '../src/data/offlineTtsIndex.ts');

const DRY_RUN = process.argv.includes('--dry-run');

function collectAllSiteTexts(): Map<string, string> {
  const uniqueById = new Map<string, string>();

  const register = (raw: string | undefined) => {
    if (!raw || !raw.trim()) return;
    const normalized = normalizeForNaturalSpeech(raw);
    if (!normalized || normalized.length > 1200) return;
    const id = computeOfflineAudioId(normalized);
    if (!uniqueById.has(id)) {
      uniqueById.set(id, normalized);
    }
  };

  // 1. All 50 official BNCC reading banks (476 items) + individual words for Guided Reading & reinforcement
  for (const bank of READING_BANKS_SEED) {
    for (const item of bank.items) {
      register(item.text);
      const rawWords = item.text
        .split(/\s+/)
        .map((w) => w.replace(/^[.,!?;:()"'«»—–-]+|[.,!?;:()"'«»—–-]+$/g, '').trim())
        .filter(Boolean);
      if (rawWords.length > 1) {
        for (const w of rawWords) {
          register(w);
        }
      }
    }
  }

  // 2. Phonics Board (20 phoneme cards)
  for (const card of PHONEME_CARDS) {
    register(card.spokenSound);
    register(card.exampleWord);
  }

  // 3. Reading Notebook (40 words across 4 bimesters + syllabified spoken prompt)
  for (const day of READING_NOTEBOOK_DAYS) {
    for (const w of day.words) {
      register(w.word);
      register(`${w.word.toLowerCase()}. Em sílabas: ${w.syllables.join(', ')}. ${w.word.toLowerCase()}.`);
      for (const syl of w.syllables) register(syl);
    }
  }

  // 4. Interactive Diagnostic Dictation (4 bimester decks: 16 words + 4 sentences)
  for (const deck of DIAGNOSTIC_DICTATION_DECKS) {
    for (const w of deck.words) {
      register(w.spokenPrompt);
      register(w.word);
    }
    register(deck.sentence.spokenPrompt);
    register(deck.sentence.text);
  }

  // 5. All Mission Questions (Floresta, Ilha, Reino, Trem, Vila, Castelo + 6 CNCA/PARC Pseudowords)
  const choicePools = [...LETTER_QUESTIONS, ...SYLLABLE_QUESTIONS, ...PSEUDOWORD_QUESTIONS];
  for (const q of choicePools) {
    register(q.spokenPrompt);
    register(`Quase lá! Tente de novo. ${q.hint}`);
    register(`Muito bem! Resposta certa: ${q.correctAnswer}!`);
    for (const opt of q.options) register(opt);
  }

  for (const q of WORD_EXERCISES) {
    register(q.spokenPrompt);
    register(`Quase lá! Tente de novo. ${q.hint}`);
    if (q.kind === 'choice') {
      register(`Muito bem! Resposta certa: ${q.correctAnswer}!`);
      for (const opt of q.options) register(opt);
    } else {
      register(q.word);
      register(`Parabéns! Você montou: ${q.word}!`);
      for (const syl of q.syllables) register(syl);
      for (const d of q.distractors) register(d);
    }
  }

  for (const q of SENTENCE_EXERCISES) {
    register(q.spokenPrompt);
    register(`Quase lá! Tente de novo. ${q.hint}`);
    const joined = q.words.join(' ');
    register(joined);
    if (q.kind === 'sentence_split') {
      register(`Incrível! Você separou certinho: ${joined}!`);
    } else {
      register(`Parabéns! Você montou: ${joined}!`);
    }
    for (const w of q.words) register(w);
  }

  for (const q of STORY_QUESTIONS) {
    register(`${q.genre}: ${q.title}. ${q.sentences.join(' ')} ${q.question}`);
    register(`Quase lá! Tente de novo. ${q.hint}`);
    register(`Excelente leitura! A resposta certa é: ${q.correctAnswer}!`);
    for (const s of q.sentences) register(s);
    for (const opt of q.options) register(opt);
  }

  // 6. Teacher voice prompt samples (12)
  for (const prompt of TEACHER_VOICE_PROMPTS) {
    register(prompt.sampleText);
  }

  // 7. Territories descriptions (6)
  for (const t of TERRITORIES) {
    register(`${t.title}. ${t.subtitle}`);
  }

  // 8. All isolated syllables in SYLLABLE_PRONUNCIATION
  for (const key of Object.keys(SYLLABLE_PRONUNCIATION)) {
    register(key);
  }

  // 9. Static UI feedback & friendly guidance messages
  const staticPhrases = [
    'Muito bem! Você acertou e ganhou uma estrela!',
    'Incrível! Você acertou de primeira e ganhou uma estrela!',
    'Excelente! Você acertou!',
    'Parabéns! Você completou a frase certinha!',
    'Parabéns! Você separou todas as palavras certinho!',
    'A professora ainda vai abrir as primeiras missões desta turma. Enquanto isso, você pode brincar no Quadro dos Sons das Letras!',
    'A professora ainda vai abrir o caderno de leitura desta turma!',
    'A professora ainda vai abrir o desafio de fluência de um minuto!',
    'A professora ainda vai abrir o ditado mágico desta turma!',
    'A professora ainda vai abrir esta fase! Aguarde a próxima aula.',
    'BOLA, CASA, RÃ, MAÇÃ E SOL! Vamos ler juntinhos sem pressa.',
    'Olá, explorador! Que alegria ver você no AlfaMundo! Escolha um território da trilha ou abra o quadro dos sons das letras para começar sua missão de hoje.',
  ];
  for (const p of staticPhrases) register(p);

  // 10. Álbum da Lumi (8 educational sticker curiosities) & A–Z Tracing Board (26 letters)
  for (const item of MARKET_ITEMS) {
    if (item.curiosity) register(item.curiosity);
  }
  for (const t of ALPHABET_TRACING_ITEMS) {
    register(t.spokenPrompt);
    register(`${t.spokenPrompt} ${t.word.toLowerCase()}.`);
    register(`Muito bem! ${t.spokenPrompt}`);
  }

  // 11. Multi-year trails (1º ao 5º ano): enunciados, ditados mágicos, textos-base e saudações da Lumi
  for (const persona of Object.values(LUMI_PERSONAS)) {
    register(persona.greeting());
  }
  for (const mission of getAllRegisteredMissions()) {
    if (mission.baseText) {
      register(`${mission.baseText.title}. ${mission.baseText.body}`);
    }
    for (const q of mission.questions) {
      register(q.spokenPrompt || q.prompt);
    }
  }

  // 12. Multi-year other modes (2º ao 5º ano): Caderno, Ortografia/Sons, Fluência, Ditado Mágico e Caligrafia
  for (const days of Object.values(MULTI_YEAR_NOTEBOOK_DAYS)) {
    for (const day of days) {
      for (const w of day.words) {
        register(`${w.word.toLowerCase()}. Em sílabas: ${w.syllables.join(', ')}. ${w.word.toLowerCase()}.`);
      }
    }
  }
  for (const cards of Object.values(MULTI_YEAR_PHONICS_CARDS)) {
    for (const card of cards) {
      register(card.spokenSound);
    }
  }
  for (const banks of Object.values(MULTI_YEAR_FLUENCY_BANKS)) {
    for (const bank of banks) {
      for (const item of bank.items) {
        register(item.text);
      }
    }
  }
  for (const decks of Object.values(MULTI_YEAR_DIAGNOSTIC_DECKS)) {
    for (const deck of decks) {
      for (const w of deck.words) {
        register(w.spokenPrompt);
      }
      register(deck.sentence.spokenPrompt);
    }
  }
  for (const items of Object.values(MULTI_YEAR_TRACING_ITEMS)) {
    for (const t of items) {
      register(t.spokenPrompt);
      register(`Muito bem! ${t.spokenPrompt}`);
    }
  }

  return uniqueById;
}

const GOOGLE_TTS_API_KEY = process.env.GOOGLE_TTS_API_KEY?.trim() || '';

function getAccessToken(): string {
  if (GOOGLE_TTS_API_KEY) return '';
  return execFileSync('gcloud', ['auth', 'print-access-token', '--quiet'], {
    encoding: 'utf8',
  }).trim();
}

async function synthesizeClip(token: string, text: string, attempt = 1): Promise<Buffer> {
  const endpoint = GOOGLE_TTS_API_KEY
    ? `https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(GOOGLE_TTS_API_KEY)}`
    : 'https://texttospeech.googleapis.com/v1/text:synthesize';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (!GOOGLE_TTS_API_KEY) {
    headers.Authorization = `Bearer ${token}`;
    headers['X-Goog-User-Project'] = PROJECT_ID;
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      input: { text },
      voice: {
        languageCode: 'pt-BR',
        name: VOICE_NAME,
      },
      audioConfig: {
        audioEncoding: 'MP3',
        speakingRate: SPEAKING_RATE,
      },
    }),
  });

  if (res.status === 429 && attempt <= 6) {
    await new Promise((r) => setTimeout(r, attempt * 4000));
    return synthesizeClip(token, text, attempt + 1);
  }

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status} for "${text.slice(0, 40)}": ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as { audioContent?: string };
  if (!data.audioContent) {
    throw new Error(`Empty audioContent for "${text.slice(0, 40)}"`);
  }
  return Buffer.from(data.audioContent, 'base64');
}

function writeIndexFile(ids: string[], totalBytes: number): void {
  const sorted = [...ids].sort();
  const content = `// Auto-generated by scripts/generate-offline-tts.ts — DO NOT EDIT MANUALLY
// Voice: ${VOICE_NAME} (Google Cloud Text-to-Speech, pt-BR)
// Total offline MP3 clips: ${sorted.length} (~${(totalBytes / (1024 * 1024)).toFixed(2)} MB)

export const OFFLINE_TTS_VOICE = '${VOICE_NAME}';
export const OFFLINE_TTS_COUNT = ${sorted.length};

export const OFFLINE_TTS_IDS: ReadonlySet<string> = new Set([
${sorted.map((id) => `  '${id}',`).join('\n')}
]);
`;
  fs.writeFileSync(OUT_INDEX_FILE, content, 'utf8');
}

async function main() {
  const entries = collectAllSiteTexts();
  fs.mkdirSync(OUT_AUDIO_DIR, { recursive: true });

  // Remove stale orphan MP3s only when actually writing (never during --dry-run)
  let orphanCount = 0;
  for (const fname of fs.readdirSync(OUT_AUDIO_DIR)) {
    if (!fname.endsWith('.mp3')) continue;
    const id = fname.slice(0, -4);
    if (!entries.has(id)) {
      orphanCount += 1;
      if (!DRY_RUN) {
        fs.unlinkSync(path.join(OUT_AUDIO_DIR, fname));
      }
    }
  }

  const allItems = Array.from(entries.entries());
  const pending: Array<[string, string]> = [];
  let existingCount = 0;
  let existingBytes = 0;

  for (const [id, text] of allItems) {
    const fp = path.join(OUT_AUDIO_DIR, `${id}.mp3`);
    if (fs.existsSync(fp) && fs.statSync(fp).size > 200) {
      existingCount += 1;
      existingBytes += fs.statSync(fp).size;
    } else {
      pending.push([id, text]);
    }
  }

  const totalCharsAll = allItems.reduce((sum, [, text]) => sum + text.length, 0);
  const pendingChars = pending.reduce((sum, [, text]) => sum + text.length, 0);
  const coveragePct = allItems.length > 0 ? ((existingCount / allItems.length) * 100).toFixed(2) : '100.00';

  console.log(`Voice: ${VOICE_NAME} | Project: ${PROJECT_ID} | Auth: ${GOOGLE_TTS_API_KEY ? 'GOOGLE_TTS_API_KEY' : 'gcloud/ADC'}`);
  console.log(`Unique audio clips mapped (1º ao 5º ano): ${allItems.length} (${totalCharsAll} total chars)`);
  console.log(`Already cached on disk: ${existingCount}/${allItems.length} (${coveragePct}% | ${(existingBytes / 1024 / 1024).toFixed(2)} MB)`);
  console.log(
    `Pending synthesis: ${pending.length} clips (${pendingChars} chars = ${((pendingChars / 1_000_000) * 100).toFixed(2)}% of 1M free monthly quota) | Orphans: ${orphanCount}`
  );

  if (pendingChars > MAX_TOTAL_CHARS_SAFETY_CAP) {
    console.error(
      `ABORTED: pendingChars (${pendingChars}) exceeds safety cap (${MAX_TOTAL_CHARS_SAFETY_CAP}).`
    );
    process.exit(1);
  }

  if (DRY_RUN) {
    console.log('Dry-run complete. Re-run via `npm run tts:pregenerate` to synthesize pending clips.');
    return;
  }

  let token = getAccessToken();
  let tokenRefreshedAt = Date.now();
  let completed = 0;
  let failed = 0;
  let synthesizedBytes = 0;

  let cursor = 0;
  async function worker() {
    while (cursor < pending.length) {
      const idx = cursor;
      cursor += 1;
      const [id, text] = pending[idx];

      // Refresh access token every 25 minutes if needed
      if (Date.now() - tokenRefreshedAt > 25 * 60 * 1000) {
        token = getAccessToken();
        tokenRefreshedAt = Date.now();
      }

      try {
        const buf = await synthesizeClip(token, text);
        fs.writeFileSync(path.join(OUT_AUDIO_DIR, `${id}.mp3`), buf);
        synthesizedBytes += buf.length;
        completed += 1;
        if (completed % 25 === 0 || completed === pending.length) {
          console.log(
            `Progress: ${completed}/${pending.length} clips (${((existingBytes + synthesizedBytes) / 1024 / 1024).toFixed(2)} MB total)`
          );
        }
      } catch (err) {
        failed += 1;
        console.error(`Failed clip ${id}:`, err instanceof Error ? err.message : String(err));
      }

      await new Promise((r) => setTimeout(r, PACE_DELAY_MS));
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  // Build final manifest from all valid MP3s on disk
  const validIds: string[] = [];
  let finalBytes = 0;
  for (const [id] of allItems) {
    const fp = path.join(OUT_AUDIO_DIR, `${id}.mp3`);
    if (fs.existsSync(fp)) {
      const sz = fs.statSync(fp).size;
      if (sz > 200) {
        validIds.push(id);
        finalBytes += sz;
      }
    }
  }

  writeIndexFile(validIds, finalBytes);
  console.log(
    `DONE! ${validIds.length}/${allItems.length} offline MP3s ready (${(finalBytes / 1024 / 1024).toFixed(2)} MB). Failed: ${failed}.`
  );
  if (failed > 0) process.exit(1);
}

void main();
