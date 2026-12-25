import { Inject, Injectable } from '@nestjs/common';
import { AttemptsService } from '../attempts/attempts.service.js';
import { AuthUser } from '../common/current-user.js';
import { GradingService } from '../grading/grading.service.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import { AI_PROVIDER } from './ai-provider.js';
import type { AiProvider } from './ai-provider.js';
import { GenerateQuizDto } from './dto/generate-quiz.dto.js';

@Injectable()
export class AiService {
  constructor(
    @Inject(AI_PROVIDER) private ai: AiProvider,
    private quizzesService: QuizzesService,
    private attemptsService: AttemptsService,
    private gradingService: GradingService,
  ) {}

  async generateQuiz(classId: string, user: AuthUser, dto: GenerateQuizDto) {
    const questions = await this.ai.generateQuiz(
      dto.theme,
      dto.count,
      dto.type,
    );
    return this.quizzesService.createFromAi(
      classId,
      user,
      `Quiz IA : ${dto.theme}`,
      questions,
    );
  }

  // Enregistre une suggestion. La vraie note vient toujours de la route /grade.
  async suggestGrade(attemptId: string, questionId: string, user: AuthUser) {
    const attempt = await this.attemptsService.findOwned(attemptId, user);
    const answer = this.gradingService.findExplainAnswer(attempt, questionId);

    const { points, comment } = await this.ai.suggestGrade(
      answer.text ?? '',
      answer.maxPoints,
    );
    // On ne fait pas confiance à l'IA : note bornée par le barème
    const bounded = Math.min(Math.max(points, 0), answer.maxPoints);
    answer.aiSuggestion = { points: bounded, comment };
    await attempt.save();
    return answer.aiSuggestion;
  }
}
