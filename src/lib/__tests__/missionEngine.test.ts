import { describe, expect, it } from 'bun:test';
import {
  calculateMissionStars,
  evaluateLearningIndicator,
  evaluateMultifactorFluency,
  findMissionByCode,
  getMissionsForGrade,
  getMissionsForPhase,
  normalizeAnswerForComparison,
  registerGradeMissions,
  validateMissionAgainstCatalog,
} from '../missionEngine';
import type { MultiYearMission } from '../../types/alfamundo';

describe('Motor Comum Multi-Ano (missionEngine)', () => {
  it('classifica corretamente os 3 indicadores oficiais de aprendizagem', () => {
    expect(evaluateLearningIndicator(5, 5, false)).toBe('realiza_com_autonomia');
    expect(evaluateLearningIndicator(4, 5, false)).toBe('realiza_com_autonomia');
    expect(evaluateLearningIndicator(5, 5, true)).toBe('realiza_com_apoio');
    expect(evaluateLearningIndicator(3, 5, false)).toBe('realiza_com_apoio');
    expect(evaluateLearningIndicator(2, 5, false)).toBe('ainda_nao_demonstrada');
  });

  it('avalia fluência leitora multifatorial sem impor meta fixa obrigatória de PPM', () => {
    // Leitura mais calma (45 PPM), porém precisa, expressiva e com 100% de compreensão => autonomia
    const calmAccurate = evaluateMultifactorFluency({
      wordCount: 45,
      elapsedSeconds: 60,
      accuracyPercent: 95,
      expressiveness: 'expressiva',
      comprehensionPercent: 100,
    });
    expect(calmAccurate.metrics.ppm).toBe(45);
    expect(calmAccurate.indicatorId).toBe('realiza_com_autonomia');

    // Leitura muito rápida (120 PPM), mas com baixa compreensão (30%) => não é autonomia
    const fastLowComp = evaluateMultifactorFluency({
      wordCount: 120,
      elapsedSeconds: 60,
      accuracyPercent: 60,
      expressiveness: 'em_desenvolvimento',
      comprehensionPercent: 30,
    });
    expect(fastLowComp.metrics.ppm).toBe(120);
    expect(fastLowComp.indicatorId).toBe('ainda_nao_demonstrada');
  });

  it('normaliza respostas escritas respeitando ou ignorando acentuação conforme configurado', () => {
    expect(normalizeAnswerForComparison('  Coração!  ', false)).toBe('coração');
    expect(normalizeAnswerForComparison('  Coração!  ', true)).toBe('coracao');
    expect(normalizeAnswerForComparison('O   gato   pulou.', false)).toBe('o gato pulou');
  });

  it('calcula estrelas de forma acolhedora e nunca negativa', () => {
    expect(calculateMissionStars(5, 5, 10)).toBe(10);
    expect(calculateMissionStars(3, 5, 10)).toBe(8);
    expect(calculateMissionStars(0, 5, 10)).toBe(5);
  });

  it('valida missões rigorosamente contra o catálogo oficial BNCC/SAEB e padrão AM-[ANO]-F[FASE]-M[NUMERO]', () => {
    const validMission: MultiYearMission = {
      missionCode: 'AM-2-F1-M01',
      gradeYear: 2,
      phaseNumber: 1,
      bimester: 1,
      title: 'Caça às Sílabas da Floresta',
      subtitle: 'Retomada de leitura de palavras',
      activityType: 'jogo_interativo',
      bnccCodes: ['EF12LP01', 'EF02LP02'],
      saebCodes: ['D01'],
      estimatedMinutes: 6,
      starsReward: 10,
      questions: [
        {
          id: 'q1',
          kind: 'multipla_escolha',
          prompt: 'Qual palavra começa com a mesma sílaba de BOLA?',
          options: ['BONECA', 'CASA', 'DADO', 'FADA'],
          expectedAnswer: 'BONECA',
          feedback: 'BOLA e BONECA começam com BO.',
        },
      ],
    };

    expect(validateMissionAgainstCatalog(validMission)).toEqual([]);

    const invalidMission: MultiYearMission = {
      ...validMission,
      missionCode: 'AM-3-F1-M01', // ano 3 ≠ gradeYear 2
      bnccCodes: ['EF99LP99'], // código inventado
      saebCodes: ['D999'], // descritor inventado
    };

    const errors = validateMissionAgainstCatalog(invalidMission);
    expect(errors.length).toBeGreaterThanOrEqual(3);
  });

  it('registra e consulta missões por fase e por código único', () => {
    const previous = getMissionsForGrade(2);
    const sample: MultiYearMission = {
      missionCode: 'AM-2-F2-M99',
      gradeYear: 2,
      phaseNumber: 2,
      bimester: 1,
      title: 'Teste de Registro',
      subtitle: 'Teste',
      activityType: 'ditado_magico',
      bnccCodes: ['EF02LP04'],
      saebCodes: ['AMREF-SAEB2-ESCRITA_PALAVRAS'],
      estimatedMinutes: 5,
      starsReward: 8,
      questions: [
        {
          id: 'q1',
          kind: 'ditado',
          prompt: 'Escreva a palavra ditada.',
          spokenPrompt: 'passarinho',
          expectedAnswer: 'passarinho',
          feedback: 'Passarinho tem dígrafo SS e NH.',
        },
      ],
    };

    registerGradeMissions(2, [sample]);
    expect(getMissionsForPhase(2, 2).length).toBe(1);
    expect(findMissionByCode('am-2-f2-m99')?.title).toBe('Teste de Registro');
    registerGradeMissions(2, previous);
  });
});
