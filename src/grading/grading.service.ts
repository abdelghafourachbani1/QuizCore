import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Question } from '../questions/question.schema.js';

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
}
