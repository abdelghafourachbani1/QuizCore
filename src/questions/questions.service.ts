import { Injectable, NotFoundException } from '@nestjs/common';
import { AuthUser } from '../common/current-user.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import { QuestionDto } from './dto/question.dto.js';
import { buildQuestion } from './question.rules.js';

// findDraft vérifie à chaque fois : quiz existant, à moi, et encore en brouillon
@Injectable()
export class QuestionsService {
  constructor(private quizzesService: QuizzesService) {}

  async add(quizId: string, user: AuthUser, dto: QuestionDto) {
    const quiz = await this.quizzesService.findDraft(quizId, user);
    quiz.questions.push(buildQuestion(dto));
    return quiz.save();
  }
}
