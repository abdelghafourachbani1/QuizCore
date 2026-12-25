export enum Role {
  FORMATEUR = 'FORMATEUR',
  APPRENANT = 'APPRENANT',
}

export enum InvitationStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum QuizStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CLOSED = 'CLOSED',
}

export enum QuestionType {
  QCM = 'QCM',
  EXPLAIN = 'EXPLAIN',
}

export enum ChoiceMode {
  SINGLE = 'SINGLE',
  MULTIPLE = 'MULTIPLE',
}

export enum AttemptStatus {
  PENDING_GRADING = 'PENDING_GRADING',
  GRADED = 'GRADED',
}

export enum QuizSource {
  MANUAL = 'MANUAL',
  AI = 'AI',
}

export enum AiQuizType {
  QCM = 'QCM',
  EXPLAIN = 'EXPLAIN',
  MIXED = 'MIXED',
}
