import { BadRequestException } from '@nestjs/common';
import { ChoiceMode, QuestionType } from '../common/enums.js';
import { QuestionDto } from './dto/question.dto.js';

// Ne garde que les champs utiles au type de question et applique les règles métier.
// Utilisé pour les questions manuelles ET celles générées par l'IA.
export function buildQuestion(dto: QuestionDto) {
  const { statement, points, type } = dto;

  if (type === QuestionType.EXPLAIN) {
    return {
      statement,
      points,
      type,
      choiceMode: undefined,
      options: [],
      gradingGuidelines: dto.gradingGuidelines,
    };
  }

  const options = dto.options ?? [];
  const texts = new Set(options.map((o) => o.text.trim().toLowerCase()));
  if (options.length < 2 || texts.size !== options.length) {
    throw new BadRequestException(
      'Un QCM exige au moins deux propositions distinctes',
    );
  }

  const correctCount = options.filter((o) => o.isCorrect).length;
  if (correctCount === 0) {
    throw new BadRequestException('Un QCM exige au moins une bonne réponse');
  }
  if (dto.choiceMode === ChoiceMode.SINGLE && correctCount > 1) {
    throw new BadRequestException(
      'Un QCM à choix unique a une seule bonne réponse',
    );
  }

  return {
    statement,
    points,
    type,
    choiceMode: dto.choiceMode,
    options,
    gradingGuidelines: undefined,
  };
}
