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

  gradeExplain(
    attempt: Attempt,
    questionId: string,
    points: number,
    comment?: string,
  ) {
    const answer = this.findExplainAnswer(attempt, questionId);
    if (points < 0 || points > answer.maxPoints) {
      throw new BadRequestException(
        `La note doit être entre 0 et ${answer.maxPoints}`,
      );
    }
    answer.pointsAwarded = points;
    answer.comment = comment;
    answer.graded = true;
    this.finalize(attempt);
  }

  // Une réponse Explain que le formateur a encore le droit de noter
  findExplainAnswer(attempt: Attempt, questionId: string) {
    if (attempt.status === AttemptStatus.GRADED) {
      throw new ConflictException('Cette tentative est déjà finalisée');
    }
    const answer = attempt.answers.find(
      (a) => String(a.question) === questionId,
    );
    if (!answer) throw new NotFoundException('Réponse introuvable');
    if (answer.type !== QuestionType.EXPLAIN) {
      throw new BadRequestException('Un QCM est corrigé automatiquement');
    }
    return answer;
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
