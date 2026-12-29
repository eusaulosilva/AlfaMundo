import { describe, expect, test } from 'bun:test';
import {
  buildDefaultReleasedMap,
  fluencyCategoryToBimester,
  getEffectiveReleaseForTurma,
  isActivityReleasedForStudent,
  type TeacherReleaseSettingsDoc,
} from '../../data/activityCatalog';
import { formatFriendlyError, formatLiteracyText } from '../literacyFormat';
import {
  formatFileSize,
  getPlanFileBadge,
  isPreviewablePlanMime,
  MAX_PLAN_ATTACHMENT_BYTES,
  validatePlanFile,
} from '../planAttachmentCodec';
import {
  classifyPsychogenesis,
  DIAGNOSTIC_DICTATION_DECKS,
  hypothesisToLiteracyPhase,
} from '../psychogenesisClassifier';
import { getOfflineAudioUrl, normalizeForNaturalSpeech, resolveSpeechPriority } from '../speech';
import { computeTrialDates, evaluateSubscriptionAccess } from '../subscription';
import type { UserAccountProfile, VoiceClip } from '../../types/alfamundo';

describe('TTS Natural Speech Normalization (pt-BR 1º ano)', () => {
  test('converts ALL-CAPS words including Portuguese accents so TTS never spells letters', () => {
    expect(normalizeForNaturalSpeech('BOLA')).toBe('bola');
    expect(normalizeForNaturalSpeech('CASA')).toBe('casa');
    expect(normalizeForNaturalSpeech('SOL')).toBe('sol');
    expect(normalizeForNaturalSpeech('RÃ')).toBe('rã');
    expect(normalizeForNaturalSpeech('MAÇÃ')).toBe('maçã');
    expect(normalizeForNaturalSpeech('PÃO')).toBe('pão');
    expect(normalizeForNaturalSpeech('SOFÁ')).toBe('sofá');
  });

  test('maps isolated syllables to accented natural pt-BR sounds instead of state acronyms', () => {
    expect(normalizeForNaturalSpeech('PA')).toBe('pá');
    expect(normalizeForNaturalSpeech('BA')).toBe('bá');
    expect(normalizeForNaturalSpeech('SA')).toBe('sá');
    expect(normalizeForNaturalSpeech('MA')).toBe('má');
  });

  test('normalizes mixed uppercase literacy sentences while preserving natural Portuguese prepositions and crisp vowel O/E names', () => {
    const out = normalizeForNaturalSpeech('BOLA, CASA, RÃ, MAÇÃ E SOL!');
    expect(out).toBe('bola, casa, rã, maçã E sol!');
    expect(normalizeForNaturalSpeech('O SAPO PULA NO LAGO.')).toBe('O sapo pula no lago.');
    expect(normalizeForNaturalSpeech('A BOLA ROLA NA SALA.')).toBe('A bola rola na sala.');
    expect(normalizeForNaturalSpeech('B + A = BA')).toContain('com');
    expect(normalizeForNaturalSpeech('B + A = BA')).toContain('faz');
    // Crisp vowel O ('ó') and E ('é') so pt-BR TTS never pronounces O as U or E as I
    expect(normalizeForNaturalSpeech('O')).toBe('ó');
    expect(normalizeForNaturalSpeech('E')).toBe('é');
    expect(normalizeForNaturalSpeech('Letra O de ovo!')).toBe('Letra ó de ovo!');
    expect(normalizeForNaturalSpeech('Som da vogal o, com a boquinha redonda, como em ovo.')).toContain('vogal ó');
    expect(normalizeForNaturalSpeech('Muito bem! Resposta certa: O!')).toBe('Muito bem! Resposta certa: ó!');
    expect(normalizeForNaturalSpeech('Muito bem! Resposta certa: E!')).toBe('Muito bem! Resposta certa: é!');
    expect(normalizeForNaturalSpeech('Muito bem! Resposta certa: PA!')).toBe('Muito bem! Resposta certa: pá!');
    expect(normalizeForNaturalSpeech('Esquerda ➜ Direita')).toBe('Esquerda para a Direita');
  });

  test('strictly prioritizes teacher recordings over AI voice, and falls back to offline Chirp3-HD across 100% of site activities', async () => {
    const { READING_BANKS_SEED } = await import('../../data/readingBanksSeed');
    const { OFFLINE_TTS_COUNT } = await import('../../data/offlineTtsIndex');
    const {
      buildMissionQuestions,
      LETTER_QUESTIONS,
      PHONEME_CARDS,
      PSEUDOWORD_QUESTIONS,
      READING_NOTEBOOK_DAYS,
      SENTENCE_EXERCISES,
      STORY_QUESTIONS,
      SYLLABLE_QUESTIONS,
      WORD_EXERCISES,
    } = await import('../../data/curriculum');

    expect(OFFLINE_TTS_COUNT).toBe(2369);
    expect(LETTER_QUESTIONS.length).toBe(16);
    expect(SYLLABLE_QUESTIONS.length).toBe(16);
    expect(WORD_EXERCISES.length).toBe(16);
    expect(SENTENCE_EXERCISES.length).toBe(14);
    expect(STORY_QUESTIONS.length).toBe(10);
    expect(PSEUDOWORD_QUESTIONS.length).toBe(10);

    const mockTeacherClip: VoiceClip = {
      id: 'teacher_word_sapo',
      ownerId: 'teacher-1',
      promptKey: 'word_sapo',
      label: 'SAPO',
      mimeType: 'audio/webm',
      audioDataUrl: 'data:audio/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQRChYECGFOAZwH/////////',
      recordedBy: 'Professora',
      updatedAt: '2026-12-28T00:00:00.000Z',
    };

    // Priority 1: Teacher's recording ALWAYS wins when present
    const withTeacher = resolveSpeechPriority('SAPO', {
      promptKey: 'word_sapo',
      voiceClips: { word_sapo: mockTeacherClip },
    });
    expect(withTeacher.source).toBe('teacher_clip');
    expect(withTeacher.url).toBe(mockTeacherClip.audioDataUrl);

    // Priority 2: Human AI offline Chirp3-HD plays immediately when teacher did NOT record
    const withoutTeacher = resolveSpeechPriority('SAPO', {
      promptKey: 'word_sapo',
      voiceClips: {},
    });
    expect(withoutTeacher.source).toBe('offline_neural');
    expect(withoutTeacher.url).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);

    // Welcome, Phonics, Notebook, all 82 Mission Questions, Praise & all 476 Reading Bank items covered 100%
    expect(
      getOfflineAudioUrl(
        'Olá, explorador! Que alegria ver você no AlfaMundo! Escolha um território da trilha ou abra o quadro dos sons das letras para começar sua missão de hoje.'
      )
    ).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    expect(getOfflineAudioUrl('Muito bem! Resposta certa: GATO!')).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    expect(getOfflineAudioUrl('Parabéns! Você montou: PIPOCA!')).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);

    for (const card of PHONEME_CARDS) {
      expect(getOfflineAudioUrl(card.spokenSound)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }
    for (const day of READING_NOTEBOOK_DAYS) {
      for (const w of day.words) {
        expect(
          getOfflineAudioUrl(`${w.word.toLowerCase()}. Em sílabas: ${w.syllables.join(', ')}. ${w.word.toLowerCase()}.`)
        ).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }
    for (const q of [...LETTER_QUESTIONS, ...SYLLABLE_QUESTIONS, ...PSEUDOWORD_QUESTIONS]) {
      expect(getOfflineAudioUrl(q.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      expect(getOfflineAudioUrl(`Quase lá! Tente de novo. ${q.hint}`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      expect(getOfflineAudioUrl(`Muito bem! Resposta certa: ${q.correctAnswer}!`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }
    for (const q of WORD_EXERCISES) {
      expect(getOfflineAudioUrl(q.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      expect(getOfflineAudioUrl(`Quase lá! Tente de novo. ${q.hint}`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      if (q.kind === 'choice') {
        expect(getOfflineAudioUrl(`Muito bem! Resposta certa: ${q.correctAnswer}!`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      } else {
        expect(getOfflineAudioUrl(`Parabéns! Você montou: ${q.word}!`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }
    for (const q of SENTENCE_EXERCISES) {
      const joined = q.words.join(' ');
      expect(getOfflineAudioUrl(q.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      expect(getOfflineAudioUrl(`Quase lá! Tente de novo. ${q.hint}`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      const praise =
        q.kind === 'sentence_split'
          ? `Incrível! Você separou certinho: ${joined}!`
          : `Parabéns! Você montou: ${joined}!`;
      expect(getOfflineAudioUrl(praise)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }
    for (const q of STORY_QUESTIONS) {
      expect(
        getOfflineAudioUrl(`${q.genre}: ${q.title}. ${q.sentences.join(' ')} ${q.question}`)
      ).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      expect(getOfflineAudioUrl(`Excelente leitura! A resposta certa é: ${q.correctAnswer}!`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }
    for (const bank of READING_BANKS_SEED) {
      for (const item of bank.items) {
        expect(getOfflineAudioUrl(item.text)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }

    // Multi-year trails (2º ao 5º ano): 100% of Lumi personas, base texts and question prompts covered
    await import('../../data/trails');
    const { LUMI_PERSONAS } = await import('../../data/pedagogicalCatalog');
    const { getAllRegisteredMissions } = await import('../missionEngine');
    for (const persona of Object.values(LUMI_PERSONAS)) {
      expect(getOfflineAudioUrl(persona.greeting())).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }
    const multiYearMissions = getAllRegisteredMissions();
    expect(multiYearMissions.length).toBe(124);
    for (const mission of multiYearMissions) {
      if (mission.baseText) {
        expect(getOfflineAudioUrl(`${mission.baseText.title}. ${mission.baseText.body}`)).toMatch(
          /^\/audio\/tts\/[a-f0-9]{16}\.mp3$/
        );
      }
      for (const q of mission.questions) {
        expect(getOfflineAudioUrl(q.spokenPrompt || q.prompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }

    // All other multi-year modes (2º ao 5º ano): 100% offline Chirp3-HD audio covered
    const {
      MULTI_YEAR_NOTEBOOK_DAYS,
      MULTI_YEAR_PHONICS_CARDS,
      MULTI_YEAR_FLUENCY_BANKS,
      MULTI_YEAR_DIAGNOSTIC_DECKS,
      MULTI_YEAR_TRACING_ITEMS,
    } = await import('../../data/multiYearActivities');
    for (const days of Object.values(MULTI_YEAR_NOTEBOOK_DAYS)) {
      for (const day of days) {
        for (const w of day.words) {
          expect(
            getOfflineAudioUrl(`${w.word.toLowerCase()}. Em sílabas: ${w.syllables.join(', ')}. ${w.word.toLowerCase()}.`)
          ).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
        }
      }
    }
    for (const cards of Object.values(MULTI_YEAR_PHONICS_CARDS)) {
      for (const card of cards) {
        expect(getOfflineAudioUrl(card.spokenSound)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }
    for (const banks of Object.values(MULTI_YEAR_FLUENCY_BANKS)) {
      for (const bank of banks) {
        for (const item of bank.items) {
          expect(getOfflineAudioUrl(item.text)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
        }
      }
    }
    for (const decks of Object.values(MULTI_YEAR_DIAGNOSTIC_DECKS)) {
      for (const deck of decks) {
        for (const w of deck.words) {
          expect(getOfflineAudioUrl(w.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
        }
        expect(getOfflineAudioUrl(deck.sentence.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }
    for (const items of Object.values(MULTI_YEAR_TRACING_ITEMS)) {
      for (const t of items) {
        expect(getOfflineAudioUrl(t.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
        expect(getOfflineAudioUrl(`Muito bem! ${t.spokenPrompt}`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      }
    }

    // Non-repeating rotation: consecutive mission runs in the same territory should return fresh questions
    const run1 = buildMissionQuestions('floresta', 1, []).map((q) => q.id);
    const run2 = buildMissionQuestions('floresta', 1, []).map((q) => q.id);
    const overlap = run1.filter((id) => run2.includes(id));
    expect(run1.length).toBeGreaterThanOrEqual(4);
    expect(run2.length).toBeGreaterThanOrEqual(4);
    expect(overlap.length).toBe(0);
  });
});

describe('Psychogenesis Diagnostic Classifier (BNCC EF01LP02/05/06/07/08)', () => {
  const deck = DIAGNOSTIC_DICTATION_DECKS[0]; // ELEFANTE, MACACO, SAPO, RÃ

  test('classifies empty writing as pre_silabico', () => {
    const res = classifyPsychogenesis(deck, {
      polissilaba: '',
      trissilaba: '',
      dissilaba: '',
      monossilaba: '',
    });
    expect(res.suggestedHypothesis).toBe('pre_silabico');
  });

  test('classifies accurate spelling as alfabetico', () => {
    const res = classifyPsychogenesis(deck, {
      polissilaba: 'ELEFANTE',
      trissilaba: 'MACACO',
      dissilaba: 'SAPO',
      monossilaba: 'RÃ',
    });
    expect(res.suggestedHypothesis).toBe('alfabetico');
    expect(hypothesisToLiteracyPhase(res.suggestedHypothesis)).toBe('alfabetico');
  });

  test('classifies transitional writing as silabico_alfabetico', () => {
    const res = classifyPsychogenesis(deck, {
      polissilaba: 'ELFAT',
      trissilaba: 'MAAC',
      dissilaba: 'SAO',
      monossilaba: 'A',
    });
    expect(res.suggestedHypothesis).toBe('silabico_alfabetico');
  });

  test('classifies vowel-per-syllable writing as silabico_com_valor', () => {
    const res = classifyPsychogenesis(deck, {
      polissilaba: 'EEAE',
      trissilaba: 'AAO',
      dissilaba: 'AO',
      monossilaba: 'A',
    });
    expect(res.suggestedHypothesis).toBe('silabico_com_valor');
    expect(hypothesisToLiteracyPhase(res.suggestedHypothesis)).toBe('silabico');
  });

  test('classifies random letters matching syllable counts as silabico_sem_valor', () => {
    const res = classifyPsychogenesis(deck, {
      polissilaba: 'XZKW',
      trissilaba: 'XZW',
      dissilaba: 'XZ',
      monossilaba: 'X',
    });
    expect(res.suggestedHypothesis).toBe('silabico_sem_valor');
  });

  test('classifies unrelated long random letter strings as pre_silabico', () => {
    const res = classifyPsychogenesis(deck, {
      polissilaba: 'XZKWQMP',
      trissilaba: 'XZKWQMP',
      dissilaba: 'XZKWQMP',
      monossilaba: 'XZKWQMP',
    });
    expect(res.suggestedHypothesis).toBe('pre_silabico');
  });
});

describe('Plan Attachment Codec (PDF, Word, Excel, Images)', () => {
  test('formats byte sizes cleanly', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(2048)).toBe('2.0 KB');
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.00 MB');
  });

  test('detects previewable mimes and badge labels', () => {
    expect(isPreviewablePlanMime('application/pdf')).toBe('pdf');
    expect(isPreviewablePlanMime('image/png')).toBe('image');
    expect(isPreviewablePlanMime('application/msword')).toBeNull();
    expect(getPlanFileBadge('application/pdf').label).toBe('PDF');
    expect(
      getPlanFileBadge('application/vnd.openxmlformats-officedocument.wordprocessingml.document')
        .label
    ).toBe('Word');
    expect(
      getPlanFileBadge('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').label
    ).toBe('Excel');
  });

  test('validates file type, empty file, and 5 MB limit', () => {
    const emptyFile = new File([], 'vazio.pdf', { type: 'application/pdf' });
    expect(validatePlanFile(emptyFile).ok).toBe(false);

    const unsupported = new File(['abc'], 'script.exe', { type: 'application/x-msdownload' });
    expect(validatePlanFile(unsupported).ok).toBe(false);

    const validPdf = new File(['%PDF-1.4'], 'planejamento.pdf', { type: 'application/pdf' });
    const res = validatePlanFile(validPdf);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.mimeType).toBe('application/pdf');
    }

    const hugeFile = {
      name: 'gigante.pdf',
      type: 'application/pdf',
      size: MAX_PLAN_ATTACHMENT_BYTES + 1,
    } as File;
    expect(validatePlanFile(hugeFile).ok).toBe(false);
  });
});

describe('Bimester Activity Release Control', () => {
  test('all 18 activities default to locked (false)', () => {
    const map = buildDefaultReleasedMap();
    const keys = Object.keys(map);
    expect(keys.length).toBe(18);
    expect(Object.values(map).every((v) => v === false)).toBe(true);
  });

  test('maps all 7 fluency bank categories to bimesters 1–4', () => {
    expect(fluencyCategoryToBimester('silabas_simples')).toBe(1);
    expect(fluencyCategoryToBimester('monossilabas')).toBe(1);
    expect(fluencyCategoryToBimester('dissilabas')).toBe(2);
    expect(fluencyCategoryToBimester('trissilabas')).toBe(2);
    expect(fluencyCategoryToBimester('polissilabas')).toBe(3);
    expect(fluencyCategoryToBimester('frases_curtas')).toBe(3);
    expect(fluencyCategoryToBimester('pequenos_textos')).toBe(4);
  });

  test('respects per-turma overrides when enforced and stays open for non-enforced home students', () => {
    const base = buildDefaultReleasedMap();
    const releaseDoc: TeacherReleaseSettingsDoc = {
      ownerId: 'teacher-1',
      defaultConfig: {
        lockedVisibility: 'locked_visible',
        releasedActivities: { ...base, 'territory:ilha': true },
      },
      byTurma: {
        '1º Ano B': {
          lockedVisibility: 'hidden',
          releasedActivities: { ...base, 'territory:ilha': true, 'territory:floresta': true },
        },
      },
      updatedAt: '2026-03-01T10:00:00.000Z',
    };

    expect(
      isActivityReleasedForStudent({
        enforced: false,
        releaseDoc,
        studentTurma: '1º Ano A',
        activityKey: 'territory:castelo',
      })
    ).toBe(true);

    expect(
      isActivityReleasedForStudent({
        enforced: true,
        releaseDoc,
        studentTurma: '1º Ano A',
        activityKey: 'territory:ilha',
      })
    ).toBe(true);

    expect(
      isActivityReleasedForStudent({
        enforced: true,
        releaseDoc,
        studentTurma: '1º Ano A',
        activityKey: 'territory:floresta',
      })
    ).toBe(false);

    expect(
      isActivityReleasedForStudent({
        enforced: true,
        releaseDoc,
        studentTurma: '1º Ano B',
        activityKey: 'territory:floresta',
      })
    ).toBe(true);

    expect(getEffectiveReleaseForTurma(releaseDoc, '1º Ano B').lockedVisibility).toBe('hidden');
  });
});

describe('Subscription & 7-Day Free Trial Evaluation', () => {
  function makeProfile(overrides: Partial<UserAccountProfile>): UserAccountProfile {
    const dates = computeTrialDates(new Date().toISOString());
    return {
      uid: 'u1',
      email: 'pais@exemplo.com',
      displayName: 'Responsável',
      accountRole: 'student',
      trialStartedAt: dates.trialStartedAt,
      trialEndsAt: dates.trialEndsAt,
      subscriptionStatus: 'trialing',
      subscriptionPlan: 'mensal_familia',
      childOnboardingDone: true,
      linkedStudentId: '',
      linkedTeacherId: '',
      createdAt: dates.trialStartedAt,
      updatedAt: dates.trialStartedAt,
      ...overrides,
    };
  }

  test('grants access during valid 7-day trial', () => {
    const profile = makeProfile({});
    const ev = evaluateSubscriptionAccess(profile, 'real');
    expect(ev.hasAccess).toBe(true);
    expect(ev.effectiveStatus).toBe('trialing');
    expect(ev.trialDaysRemaining).toBeGreaterThanOrEqual(6);
  });

  test('blocks parent account when 7-day trial has expired', () => {
    const oldStart = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    const oldEnd = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    const profile = makeProfile({ trialStartedAt: oldStart, trialEndsAt: oldEnd });
    const ev = evaluateSubscriptionAccess(profile, 'real');
    expect(ev.hasAccess).toBe(false);
    expect(ev.effectiveStatus).toBe('expired');
  });

  test('never blocks Teacher accounts regardless of trial dates', () => {
    const oldEnd = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const teacher = makeProfile({
      accountRole: 'teacher',
      subscriptionStatus: 'expired',
      trialEndsAt: oldEnd,
    });
    const ev = evaluateSubscriptionAccess(teacher, 'real');
    expect(ev.hasAccess).toBe(true);
    expect(ev.isBypassedByRole).toBe(true);
  });
});

describe('Literacy Letter Style (EF01LP11) & Friendly Errors', () => {
  test('formats text across bastao, imprensa, and cursiva', () => {
    expect(formatLiteracyText('bola amarela', 'bastao')).toBe('BOLA AMARELA');
    expect(formatLiteracyText('BOLA', 'imprensa')).toBe('bola');
    expect(formatLiteracyText('BOLA', 'cursiva')).toBe('bola');
    expect(formatLiteracyText('O gato pulou.', 'imprensa')).toBe('O gato pulou.');
  });

  test('sanitizes raw JSON Firestore permission errors into friendly Portuguese text', () => {
    const rawJsonErr = JSON.stringify({
      error: 'Missing or insufficient permissions.',
      operationType: 'update',
      path: 'students/abc',
    });
    const friendly = formatFriendlyError(rawJsonErr, 'Erro genérico');
    expect(friendly).not.toContain('operationType');
    expect(friendly).toContain('Não foi possível salvar agora');
  });
});

describe('Expanded Reading Banks Seed & Printable Worksheet Accuracy', () => {
  test('provides 50 enriched BNCC reading banks totaling 476 items with accurate syllable counts and no duplicates per category', async () => {
    const { READING_BANKS_SEED } = await import('../../data/readingBanksSeed');
    expect(READING_BANKS_SEED.length).toBe(50);

    const seenByCategory = new Map<string, Set<string>>();
    const expectedSyllableCount: Record<string, number> = {
      monossilabas: 1,
      dissilabas: 2,
      trissilabas: 3,
      polissilabas: 4,
    };

    let total = 0;
    for (const bank of READING_BANKS_SEED) {
      expect(bank.items.length).toBeGreaterThanOrEqual(8);
      expect(bank.items.length).toBeLessThanOrEqual(10);
      total += bank.items.length;

      if (!seenByCategory.has(bank.category)) {
        seenByCategory.set(bank.category, new Set());
      }
      const seen = seenByCategory.get(bank.category)!;

      for (const item of bank.items) {
        expect(seen.has(item.text)).toBe(false);
        seen.add(item.text);

        if (item.syllables) {
          expect(item.syllables.replace(/-/g, '')).toBe(item.text);
          const count = item.syllables.split('-').length;
          if (bank.category in expectedSyllableCount) {
            expect(count).toBe(expectedSyllableCount[bank.category]);
          }
          if (bank.category === 'silabas_simples') {
            for (const syl of item.syllables.split('-')) {
              expect(syl).toMatch(/^[BCDFGHJKLMNPQRSTVWXYZ][AEIOUÁÉÍÓÚÂÊÔÃÕ]$/);
            }
          }
        }
      }
    }
    expect(total).toBe(476);
  });

  test('every printable worksheet (Sílabas, Rimas, Pares Mínimos, Montar Palavras, Tesourinha e Trem das Frases) is pedagogically valid', async () => {
    const {
      INITIAL_SYLLABLE_WORKSHEET,
      RHYME_PAIRS_WORKSHEET,
      MINIMAL_PAIRS_WORKSHEET,
      WORD_BUILD_WORKSHEET,
      GLUED_SENTENCES_WORKSHEET,
      SENTENCE_TRAIN_WORKSHEET,
    } = await import('../../components/PrintableStudio');

    // 1. Ilha das Sílabas (8 cards)
    expect(INITIAL_SYLLABLE_WORKSHEET.length).toBe(8);
    for (const item of INITIAL_SYLLABLE_WORKSHEET) {
      expect(item.options).toContain(item.correctSyllable);
      expect(item.word.startsWith(item.correctSyllable)).toBe(true);
      for (const opt of item.options) {
        expect(opt.length).toBeLessThanOrEqual(3);
      }
    }

    // 2. Roda das Rimas (6 pairs, none aligned horizontally, exact bijection)
    expect(RHYME_PAIRS_WORKSHEET.length).toBe(6);
    const rightWords = new Set(RHYME_PAIRS_WORKSHEET.map((p) => p.rightWord));
    expect(rightWords.size).toBe(6);
    for (const pair of RHYME_PAIRS_WORKSHEET) {
      expect(pair.correctRightWord).not.toBe(pair.rightWord);
      expect(rightWords.has(pair.correctRightWord)).toBe(true);
    }

    // 3. Pares Mínimos (6 real minimal pairs differing by exactly 1 consonant)
    expect(MINIMAL_PAIRS_WORKSHEET.length).toBe(6);
    for (const pair of MINIMAL_PAIRS_WORKSHEET) {
      expect([pair.a, pair.b]).toContain(pair.correct);
      expect(pair.a.length).toBe(pair.b.length);
      let diffs = 0;
      for (let i = 0; i < pair.a.length; i += 1) {
        if (pair.a[i] !== pair.b[i]) diffs += 1;
      }
      expect(diffs).toBe(1);
    }

    // 4. Montar Palavras (6 words, genuinely scrambled)
    expect(WORD_BUILD_WORKSHEET.length).toBe(6);
    for (const q of WORD_BUILD_WORKSHEET) {
      expect(q.syllables.join('')).toBe(q.word);
      expect(q.scrambled.join('')).not.toBe(q.word);
      expect([...q.scrambled].sort()).toEqual([...q.syllables].sort());
    }

    // 5. Tesourinha das Frases (5 glued sentences)
    expect(GLUED_SENTENCES_WORKSHEET.length).toBe(5);
    for (const item of GLUED_SENTENCES_WORKSHEET) {
      expect(item.words.join('')).toBe(item.glued);
    }

    // 6. Trem das Frases (5 full sentences, genuinely scrambled & not simple reverse)
    expect(SENTENCE_TRAIN_WORKSHEET.length).toBe(5);
    for (const q of SENTENCE_TRAIN_WORKSHEET) {
      expect(q.scrambled).not.toEqual(q.words);
      expect(q.scrambled).not.toEqual([...q.words].reverse());
      expect([...q.scrambled].sort()).toEqual([...q.words].sort());
    }
  });

  test('4th bimester SONDAGEM_TEMPLATES uses a true 2-syllable word (LAGO) instead of FLOR', async () => {
    const { SONDAGEM_TEMPLATES, SAEB_DESCRIPTORS_1ANO } = await import('../../data/pedagogy');
    const bim4 = SONDAGEM_TEMPLATES.find((t) => t.bimester === 4);
    expect(bim4).toBeDefined();
    expect(bim4?.dissilaba).toBe('LAGO');
    expect(bim4?.sentence).toBe('O SOL BRILHA NO LAGO.');

    for (const code of ['H01', 'H02', 'H03'] as const) {
      expect(SAEB_DESCRIPTORS_1ANO.find((d) => d.code === code)?.printableKey).toBe('letras');
    }
  });

  test('SAEB/CNCA Simulado (10 questions), Letras H01–H03 sheet, and 6 CNCA/PARC pseudowords are valid', async () => {
    const { SAEB_SIMULADO_WORKSHEET, LETTERS_H01_H03_WORKSHEET } = await import(
      '../../components/PrintableStudio'
    );
    const { PSEUDOWORD_QUESTIONS, STORY_QUESTIONS } = await import('../../data/curriculum');

    // Simulado SAEB: 10 objective A/B/C/D questions covering H01–H11
    expect(SAEB_SIMULADO_WORKSHEET.length).toBe(10);
    const saebCodes = new Set(SAEB_SIMULADO_WORKSHEET.map((q) => q.saebCode));
    expect(saebCodes.size).toBe(10);
    for (const q of SAEB_SIMULADO_WORKSHEET) {
      expect(q.options.length).toBe(4);
      expect(q.correctIndex).toBeGreaterThanOrEqual(0);
      expect(q.correctIndex).toBeLessThanOrEqual(3);
      expect(q.saebCode).toMatch(/^H(0[1-9]|1[01])$/);
    }

    // Ficha Letras H01–H03: 6 letters in symbol grid + 6 shuffled case pairs
    expect(LETTERS_H01_H03_WORKSHEET.symbolGrid.filter((c) => c.isLetter).length).toBe(6);
    expect(LETTERS_H01_H03_WORKSHEET.casePairs.length).toBe(6);
    const rightLowers = new Set(LETTERS_H01_H03_WORKSHEET.casePairs.map((p) => p.lowerRight));
    expect(rightLowers.size).toBe(6);
    for (const pair of LETTERS_H01_H03_WORKSHEET.casePairs) {
      expect(pair.upper.toLowerCase()).toBe(pair.correctLower);
      expect(pair.lowerRight).not.toBe(pair.correctLower);
      expect(rightLowers.has(pair.correctLower)).toBe(true);
    }

    // 10 CNCA/PARC pseudowords + Parlenda mapped to H10
    expect(PSEUDOWORD_QUESTIONS.length).toBe(10);
    for (const q of PSEUDOWORD_QUESTIONS) {
      expect(q.options).toContain(q.correctAnswer);
    }
    const parlenda = STORY_QUESTIONS.find((s) => s.id === 'vi-parlenda');
    expect(parlenda?.saebCode).toBe('H10');
  });
});

describe('Child & Family Pedagogical Expansions (Traçado A–Z, Álbum da Lumi, Desafio Diário, WhatsApp)', () => {
  test('provides all 26 A–Z tracing letters and 8 Álbum da Lumi stickers with 100% offline Chirp3-HD audio', async () => {
    const { ALPHABET_TRACING_ITEMS } = await import('../../data/alphabetTracing');
    const { MARKET_ITEMS } = await import('../../data/curriculum');

    expect(ALPHABET_TRACING_ITEMS.length).toBe(26);
    for (const item of ALPHABET_TRACING_ITEMS) {
      expect(getOfflineAudioUrl(item.spokenPrompt)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
      expect(getOfflineAudioUrl(`Muito bem! ${item.spokenPrompt}`)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }

    const stickers = MARKET_ITEMS.filter((i) => i.category === 'figurinha');
    expect(stickers.length).toBe(8);
    for (const st of stickers) {
      expect(st.price).toBeGreaterThanOrEqual(5);
      expect(st.curiosity).toBeTruthy();
      expect(getOfflineAudioUrl(st.curiosity!)).toMatch(/^\/audio\/tts\/[a-f0-9]{16}\.mp3$/);
    }
  });

  test('generates deterministic 3-question daily mini-challenge and family-safe WhatsApp summary', async () => {
    const { buildDailyMiniChallenge } = await import('../../components/DailyChallengeModal');
    const { buildFamilyWhatsAppSummary, HOME_GUIDANCE_BY_PHASE } = await import('../whatsappSummary');
    const { createDemoStudent } = await import('../../data/curriculum');

    const dailyA = buildDailyMiniChallenge('2026-12-28', 'student-1');
    const dailyB = buildDailyMiniChallenge('2026-12-28', 'student-1');
    expect(dailyA.length).toBe(3);
    expect(dailyA.map((q) => q.id)).toEqual(dailyB.map((q) => q.id));

    const student = { ...createDemoStudent(), name: 'Laura', phase: 'silabico' as const };
    const summary = buildFamilyWhatsAppSummary({
      student,
      teacherName: 'Kátia',
      logs: [],
      timedTests: [],
      readingEntries: [],
    });
    expect(summary).toContain('Laura');
    expect(summary).toContain('Silábico');
    expect(summary).toContain(HOME_GUIDANCE_BY_PHASE.silabico.shortWhatsAppTip);
    expect(summary).toContain('https://alfamundo.cloud.run');
  });
});

describe('Family Student Deduplication & Classroom Matching', () => {
  test('collapses teacher-linked and parent-home duplicates, keeps siblings, and protects earned stars', async () => {
    const { deduplicateFamilyStudents, findMatchingClassroomStudent, normalizeStudentName } =
      await import('../studentDedupe');
    const { createDemoStudent } = await import('../../data/curriculum');

    const parentUid = 'parent-uid-1';
    const teacherUid = 'teacher-uid-1';
    const base = createDemoStudent();

    expect(normalizeStudentName('  João   da Silva ')).toBe('joao da silva');

    const teacherJoao = {
      ...base,
      id: 'stu_teacher_joao',
      ownerId: teacherUid,
      parentUid: '',
      createdByRole: 'teacher' as const,
      familyEmail: 'pai@exemplo.com',
      name: 'João da Silva',
      turma: '1º Ano P',
      totalStarsEarned: 5,
      stars: 5,
      createdAt: '2026-12-28T10:00:00.000Z',
    };

    const parentHomeJoaoUnused = {
      ...base,
      id: 'stu_parent_joao',
      ownerId: parentUid,
      parentUid,
      createdByRole: 'parent' as const,
      familyEmail: '',
      name: 'Joao da Silva',
      turma: '1º Ano A',
      totalStarsEarned: 5,
      stars: 5,
      badges: [],
      createdAt: '2026-12-28T10:05:00.000Z',
    };

    const joinCodeJoao = {
      ...teacherJoao,
      id: `join_1ANOP-T5SPZV_${parentUid}`,
      createdAt: '2026-12-28T10:10:00.000Z',
    };

    // 1. Teacher + unused home + class-code join duplicate -> single canonical teacher record + unused home queued for cleanup
    const res1 = deduplicateFamilyStudents(
      [parentHomeJoaoUnused, joinCodeJoao, teacherJoao],
      parentUid
    );
    expect(res1.students.map((s) => s.id)).toEqual(['stu_teacher_joao']);
    expect(res1.redundantHomeIds).toEqual(['stu_parent_joao']);

    // 2. Unused short-name home profile ("João") collapses into unambiguous teacher record ("João da Silva")
    const shortHomeJoao = { ...parentHomeJoaoUnused, id: 'stu_short_joao', name: 'João' };
    const res2 = deduplicateFamilyStudents([shortHomeJoao, teacherJoao], parentUid);
    expect(res2.students.map((s) => s.id)).toEqual(['stu_teacher_joao']);
    expect(res2.redundantHomeIds).toEqual(['stu_short_joao']);

    // 3. Genuine siblings (including twins sharing a first name) are NEVER collapsed
    const twin1 = { ...teacherJoao, id: 'stu_twin_1', name: 'João Pedro' };
    const twin2 = { ...teacherJoao, id: 'stu_twin_2', name: 'João Lucas' };
    const siblingMaria = { ...teacherJoao, id: 'stu_maria', name: 'Maria Clara' };
    const res3 = deduplicateFamilyStudents([twin1, twin2, siblingMaria], parentUid);
    expect(res3.students.length).toBe(3);
    expect(res3.redundantHomeIds).toEqual([]);

    // 4. Home profile with earned stars (>5) is still hidden behind classroom duplicate, but NOT auto-deleted
    const parentHomeWithProgress = {
      ...parentHomeJoaoUnused,
      id: 'stu_parent_progress',
      totalStarsEarned: 19,
      stars: 19,
    };
    const res4 = deduplicateFamilyStudents([parentHomeWithProgress, teacherJoao], parentUid);
    expect(res4.students.map((s) => s.id)).toEqual(['stu_teacher_joao']);
    expect(res4.redundantHomeIds).toEqual([]);

    // 5. findMatchingClassroomStudent matches exact accents/case and unambiguous prefix
    expect(findMatchingClassroomStudent([teacherJoao, siblingMaria], 'Joao da Silva', teacherUid)?.id).toBe(
      'stu_teacher_joao'
    );
    expect(findMatchingClassroomStudent([teacherJoao, siblingMaria], 'João', teacherUid)?.id).toBe(
      'stu_teacher_joao'
    );
    expect(findMatchingClassroomStudent([twin1, twin2], 'João', teacherUid)).toBeUndefined();
  });
});



