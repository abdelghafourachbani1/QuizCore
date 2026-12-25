import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Attempt } from '../attempts/attempt.schema.js';
import { AttemptStatus, QuestionType } from '../common/enums.js';
import { Question } from '../questions/question.schema.js';

const round = (value: number) => Math.round(value * 100) / 100;

// Calcul pur, sans base de données : facile à tester
@Injectable()
export class GradingService {
  // Tous les points si l'ensemble coché est exactement l'ensemble correct, sinon 0
  gradeQcm(
    question: Pick<Question, 'options' | 'points'>,
    selectedIds: string[],
  ): number {
    const correctIds = question.options
      .filter((o) => o.isCorrect)
      .map((o) => String(o._id));
    const exact =
      correctIds.length === selectedIds.length &&
      correctIds.every((id) => selectedIds.includes(id));
    return exact ? question.points : 0;
  }

  // Calcule le résultat final, seulement si tout est noté
  finalize(attempt: Attempt) {
    if (!attempt.answers.every((a) => a.graded)) return;

    const total = attempt.answers.reduce((sum, a) => sum + a.pointsAwarded, 0);
    const max = attempt.answers.reduce((sum, a) => sum + a.maxPoints, 0);
    attempt.totalScore = round(total);
    attempt.maxScore = round(max);
    attempt.percentage = round((total / max) * 100);
    attempt.status = AttemptStatus.GRADED;
  }
}
