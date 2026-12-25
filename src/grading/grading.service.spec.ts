import { Types } from 'mongoose';
import { Attempt } from '../attempts/attempt.schema.js';
import { AttemptStatus, QuestionType } from '../common/enums.js';
import { GradingService } from './grading.service.js';

describe('GradingService', () => {
  const grading = new GradingService();

  const option = (isCorrect: boolean) => ({
    _id: new Types.ObjectId(),
    text: 'x',
    isCorrect,
  });

  describe('gradeQcm', () => {
    const [a, b, c] = [option(true), option(true), option(false)];
    const id = (o: { _id: Types.ObjectId }) => String(o._id);
    const single = { points: 2, options: [a, c] };
    const multiple = { points: 3, options: [a, b, c] };

    it('SINGLE : bonne réponse => tous les points', () => {
      expect(grading.gradeQcm(single, [id(a)])).toBe(2);
    });
    it('SINGLE : mauvaise réponse => 0', () => {
      expect(grading.gradeQcm(single, [id(c)])).toBe(0);
    });
    it('MULTIPLE : ensemble exact, peu importe l’ordre', () => {
      expect(grading.gradeQcm(multiple, [id(b), id(a)])).toBe(3);
    });
    it('MULTIPLE : réponse partielle => 0', () => {
      expect(grading.gradeQcm(multiple, [id(a)])).toBe(0);
    });
    it('MULTIPLE : une proposition en trop => 0', () => {
      expect(grading.gradeQcm(multiple, [id(a), id(b), id(c)])).toBe(0);
    });
  });

  describe('gradeExplain', () => {
    const qcmId = new Types.ObjectId();
    const explainId = new Types.ObjectId();
    let attempt: Attempt;

    beforeEach(() => {
      attempt = {
        quiz: new Types.ObjectId(),
        learner: new Types.ObjectId(),
        status: AttemptStatus.PENDING_GRADING,
        submittedAt: new Date(),
        answers: [
          {
            question: qcmId,
            type: QuestionType.QCM,
            selectedOptionIds: [],
            maxPoints: 1,
            pointsAwarded: 1,
            graded: true,
          },
          {
            question: explainId,
            type: QuestionType.EXPLAIN,
            selectedOptionIds: [],
            text: 'réponse',
            maxPoints: 5,
            pointsAwarded: 0,
            graded: false,
          },
        ],
      };
    });

    it.each([-1, 5.5])('refuse une note hors barème (%s)', (points) => {
      expect(() =>
        grading.gradeExplain(attempt, String(explainId), points),
      ).toThrow('entre 0 et 5');
    });
    it.each([0, 5])('accepte les bornes (%s)', (points) => {
      grading.gradeExplain(attempt, String(explainId), points);
      expect(attempt.totalScore).toBe(1 + points);
    });
    it('finalise et arrondit le pourcentage', () => {
      grading.gradeExplain(attempt, String(explainId), 3, 'Bien');
      expect(attempt).toMatchObject({
        status: AttemptStatus.GRADED,
        totalScore: 4,
        maxScore: 6,
        percentage: 66.67,
      });
    });
    it('ne calcule rien tant qu’une réponse n’est pas notée', () => {
      grading.finalize(attempt);
      expect(attempt.status).toBe(AttemptStatus.PENDING_GRADING);
      expect(attempt.totalScore).toBeUndefined();
    });
    it('refuse de noter un QCM à la main', () => {
      expect(() => grading.gradeExplain(attempt, String(qcmId), 1)).toThrow(
        'automatiquement',
      );
    });
    it('refuse de modifier une tentative finalisée', () => {
      grading.gradeExplain(attempt, String(explainId), 3);
      expect(() => grading.gradeExplain(attempt, String(explainId), 4)).toThrow(
        'finalisée',
      );
    });
  });
});
