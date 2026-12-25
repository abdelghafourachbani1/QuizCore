import { Injectable } from '@nestjs/common';
import { AiQuizType, ChoiceMode, QuestionType } from '../common/enums.js';
import { QuestionDto } from '../questions/dto/question.dto.js';
import { AiProvider, GradeSuggestion } from './ai-provider.js';

// Fausse IA : gratuite, sans clé, et toujours le même résultat
@Injectable()
export class MockAiProvider implements AiProvider {
  async generateQuiz(
    theme: string,
    count: number,
    type: AiQuizType,
  ): Promise<QuestionDto[]> {
    return Array.from({ length: count }, (_, i) => {
      const isQcm =
        type === AiQuizType.QCM || (type === AiQuizType.MIXED && i % 2 === 0);
      return isQcm ? this.qcm(theme, i + 1) : this.explain(theme, i + 1);
    });
  }

  // Plus la réponse est longue, plus la note proposée est haute (max à 20 mots)
  async suggestGrade(
    answer: string,
    maxPoints: number,
  ): Promise<GradeSuggestion> {
    const words = answer.trim().split(/\s+/).length;
    const ratio = Math.min(words / 20, 1);
    return {
      points: Math.round(maxPoints * ratio * 100) / 100,
      comment: `Suggestion simulée : réponse de ${words} mot(s).`,
    };
  }

  private qcm(theme: string, n: number): QuestionDto {
    return {
      statement: `Question ${n} : quelle affirmation est vraie sur ${theme} ?`,
      points: 1,
      type: QuestionType.QCM,
      choiceMode: ChoiceMode.SINGLE,
      options: [
        { text: `Affirmation correcte sur ${theme}`, isCorrect: true },
        { text: `Affirmation fausse sur ${theme}`, isCorrect: false },
      ],
    };
  }

  private explain(theme: string, n: number): QuestionDto {
    return {
      statement: `Question ${n} : expliquez un point important de ${theme}.`,
      points: 5,
      type: QuestionType.EXPLAIN,
      gradingGuidelines: 'Définition claire et un exemple.',
    };
  }
}
