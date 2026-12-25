import { QuestionType } from '../common/enums.js';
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

  return {
    statement,
    points,
    type,
    choiceMode: dto.choiceMode,
    options,
    gradingGuidelines: undefined,
  };
}
