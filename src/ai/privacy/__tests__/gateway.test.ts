import { prepareAcademicQuestionForProvider } from '../gateway';

describe('prepareAcademicQuestionForProvider', () => {
  it('keeps only the supported lesson context and trims user input', () => {
    const result = prepareAcademicQuestionForProvider({
      question: '  Explain the pitch circle calculation.  ',
      studentContext: { course: '  Mechanical Engineering ', topic: ' Gear trains ' },
    });
    expect(result).toEqual({
      question: 'Explain the pitch circle calculation.',
      studentContext: { course: 'Mechanical Engineering', topic: 'Gear trains' },
    });
  });

  it('rejects extra identity or profile fields', () => {
    expect(() => prepareAcademicQuestionForProvider({
      question: 'Explain how a gear ratio works.',
      studentId: 'student-123',
      email: 'student@example.org',
    })).toThrow('unsupported or excessive information');
  });

  it('rejects email addresses in free-text questions', () => {
    expect(() => prepareAcademicQuestionForProvider({
      question: 'Please contact me at learner@example.org about this calculation.',
    })).toThrow('remove email addresses');
  });

  it('rejects excessive question lengths', () => {
    expect(() => prepareAcademicQuestionForProvider({
      question: 'x'.repeat(4001),
    })).toThrow('unsupported or excessive information');
  });
});
