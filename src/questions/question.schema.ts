import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';
import { ChoiceMode, QuestionType } from '../common/enums.js';

@Schema()
export class Option {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  text: string;

  @Prop({ required: true })
  isCorrect: boolean;
}
const OptionSchema = SchemaFactory.createForClass(Option);

// Une question n'a pas sa propre collection : elle est imbriquée dans son quiz
@Schema()
export class Question {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  statement: string;

  @Prop({ required: true })
  points: number;

  @Prop({ type: String, enum: QuestionType, required: true })
  type: QuestionType;

  // QCM uniquement
  @Prop({ type: String, enum: ChoiceMode })
  choiceMode?: ChoiceMode;

  @Prop({ type: [OptionSchema] })
  options: Option[];

  // Explain uniquement
  @Prop({ type: String })
  gradingGuidelines?: string;
}
export const QuestionSchema = SchemaFactory.createForClass(Question);
