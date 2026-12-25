import { AiQuizType } from '../common/enums.js';
import { QuestionDto } from '../questions/dto/question.dto.js';

export interface GradeSuggestion {
  points: number;
  comment: string;
}

// Le contrat que tout fournisseur IA doit respecter (simulé, Ollama, ...)
export interface AiProvider {
  generateQuiz(
    theme: string,
    count: number,
    type: AiQuizType,
  ): Promise<QuestionDto[]>;

  suggestGrade(answer: string, maxPoints: number): Promise<GradeSuggestion>;
}

// Une interface disparaît à la compilation : Nest a besoin d'un jeton pour l'injecter
export const AI_PROVIDER = 'AI_PROVIDER';
