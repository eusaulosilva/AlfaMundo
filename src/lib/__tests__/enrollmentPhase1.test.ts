import { describe, expect, it } from 'bun:test';
import {
  classifyEnrollmentError,
  EnrollmentError,
  sanitizeLogMessage,
  stripUndefinedDeep,
} from '../enrollmentErrors';
import { buildClassId, hydrateStudent } from '../firestore/shared';
import { formatFriendlyError } from '../literacyFormat';

describe('Fase 1 — Utilitários de Matrícula, Tratamento de Erros e Padronização', () => {
  it('stripUndefinedDeep remove campos undefined recursivamente preservando Date e tipos especiais', () => {
    const now = new Date('2026-12-29T12:00:00.000Z');
    const specialObj = Object.assign(Object.create({ isTimestamp: true }), { seconds: 123 });
    const input = {
      name: 'Maria Clara',
      optionalEmpty: undefined,
      nested: {
        turma: '2º Ano A',
        dropped: undefined,
        createdAt: now,
        ts: specialObj,
      },
      items: ['a', undefined, 'b'],
    };

    const cleaned = stripUndefinedDeep(input) as Record<string, unknown>;
    expect('optionalEmpty' in cleaned).toBe(false);
    expect(cleaned.name).toBe('Maria Clara');
    const nested = cleaned.nested as Record<string, unknown>;
    expect('dropped' in nested).toBe(false);
    expect(nested.createdAt).toBe(now);
    expect(nested.ts).toBe(specialObj);
    expect(cleaned.items).toEqual(['a', 'b']);
  });

  it('sanitizeLogMessage remove e-mails e tokens JWT de logs técnicos sem vazar PII', () => {
    const raw =
      'Failed for parent maria.silva@escola.edu.br with Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.abc123def456';
    const safe = sanitizeLogMessage(raw);
    expect(safe).not.toContain('maria.silva@escola.edu.br');
    expect(safe).not.toContain('eyJhbGciOi');
    expect(safe).toContain('[email-redacted]');
    expect(safe).toContain('Bearer [redacted]');
  });

  it('classifyEnrollmentError diferencia permissão, conexão, documento inexistente, concorrência e EnrollmentError', () => {
    const invalidCode = new EnrollmentError('invalid_code', 'Código da turma não encontrado.');
    expect(classifyEnrollmentError(invalidCode)).toEqual({
      code: 'invalid_code',
      message: 'Código da turma não encontrado.',
    });

    const perm = classifyEnrollmentError(
      new Error('{"error":"Missing or insufficient permissions.","operationType":"update"}')
    );
    expect(perm.code).toBe('permission_denied');

    const offline = classifyEnrollmentError(
      new Error('Failed to get document because the client is offline.')
    );
    expect(offline.code).toBe('network_error');

    const notFound = classifyEnrollmentError(new Error('not-found: No document to update'));
    expect(notFound.code).toBe('not_found');

    const conflict = classifyEnrollmentError(new Error('aborted: transaction conflict'));
    expect(conflict.code).toBe('sync_error');

    // formatFriendlyError preserva mensagens específicas de EnrollmentError
    expect(formatFriendlyError(invalidCode, 'fallback')).toBe('Código da turma não encontrado.');
  });

  it('buildClassId e hydrateStudent padronizam studentName, classId e gradeLevel mantendo compatibilidade legada', () => {
    expect(buildClassId('2º Ano A', 2, 'AM-2A-7X4K')).toBe('AM-2A-7X4K');
    expect(buildClassId('3º Ano B', 3)).toBe('g3_3_ano_b');

    const legacy = hydrateStudent('legacy-1', {
      ownerId: 'teacher-1',
      name: 'João Pedro',
      turma: '1º Ano A',
    });
    expect(legacy.name).toBe('João Pedro');
    expect(legacy.studentName).toBe('João Pedro');
    expect(legacy.gradeYear).toBe(1);
    expect(legacy.gradeLevel).toBe(1);
    expect(legacy.classId).toBe('g1_1_ano_a');
    expect(legacy.enrollmentStatus).toBe('approved');
  });
});
