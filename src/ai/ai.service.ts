import { Inject, Injectable } from '@nestjs/common';
import { AuthUser } from '../common/current-user.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import { AI_PROVIDER } from './ai-provider.js';
import type { AiProvider } from './ai-provider.js';
import { GenerateQuizDto } from './dto/generate-quiz.dto.js';

@Injectable()
export class AiService {
  constructor(
    @Inject(AI_PROVIDER) private ai: AiProvider,
    private quizzesService: QuizzesService,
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
}
