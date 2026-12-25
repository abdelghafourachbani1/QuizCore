import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { AttemptStatus, QuestionType } from '../common/enums.js';
import { Quiz } from '../quizzes/quiz.schema.js';
import { User } from '../users/user.schema.js';

@Schema({ _id: false })
export class AiSuggestion {
  @Prop({ required: true })
  points: number;

  @Prop({ required: true })
  comment: string;
}
const AiSuggestionSchema = SchemaFactory.createForClass(AiSuggestion);

@Schema({ _id: false })
export class Answer {
  @Prop({ type: SchemaTypes.ObjectId, required: true })
  question: Types.ObjectId;

  @Prop({ type: String, enum: QuestionType, required: true })
  type: QuestionType;

  @Prop({ type: [SchemaTypes.ObjectId] })
  selectedOptionIds: Types.ObjectId[];

  @Prop({ type: String })
  text?: string;

  @Prop({ required: true })
  maxPoints: number;

  @Prop({ default: 0 })
  pointsAwarded: number;

  @Prop({ default: false })
  graded: boolean;

  @Prop({ type: String })
  comment?: string;

  // Simple proposition : ne change jamais pointsAwarded
  @Prop({ type: AiSuggestionSchema })
  aiSuggestion?: AiSuggestion;
}
const AnswerSchema = SchemaFactory.createForClass(Answer);

@Schema({ timestamps: true, optimisticConcurrency: true })
export class Attempt {
  @Prop({ type: SchemaTypes.ObjectId, ref: Quiz.name, required: true })
  quiz: Types.ObjectId;

  @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true })
  learner: Types.ObjectId;

  @Prop({ type: [AnswerSchema] })
  answers: Answer[];

  @Prop({
    type: String,
    enum: AttemptStatus,
    default: AttemptStatus.PENDING_GRADING,
  })
  status: AttemptStatus;

  // Remplis seulement quand toutes les réponses sont notées
  @Prop({ type: Number })
  totalScore?: number;

  @Prop({ type: Number })
  maxScore?: number;

  @Prop({ type: Number })
  percentage?: number;

  @Prop({ type: Date, default: Date.now })
  submittedAt: Date;
}

export type AttemptDocument = HydratedDocument<Attempt>;
export const AttemptSchema = SchemaFactory.createForClass(Attempt);

// Une seule tentative par apprenant et par quiz, garantie par la base
AttemptSchema.index({ quiz: 1, learner: 1 }, { unique: true });
