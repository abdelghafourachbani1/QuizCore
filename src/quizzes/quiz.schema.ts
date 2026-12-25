import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { Classroom } from '../classes/class.schema.js';
import { QuizSource, QuizStatus } from '../common/enums.js';
import { Question, QuestionSchema } from '../questions/question.schema.js';
import { User } from '../users/user.schema.js';

// optimisticConcurrency : save() échoue (409) si le quiz a changé depuis sa lecture,
// donc impossible de glisser une question pendant la publication
@Schema({ timestamps: true, optimisticConcurrency: true })
export class Quiz {
  @Prop({ type: SchemaTypes.ObjectId, ref: Classroom.name, required: true })
  classroom: Types.ObjectId;

  @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true })
  owner: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ type: String })
  description?: string;

  @Prop({ type: String, enum: QuizStatus, default: QuizStatus.DRAFT })
  status: QuizStatus;

  @Prop({ type: String, enum: QuizSource, default: QuizSource.MANUAL })
  source: QuizSource;

  @Prop({ type: Date })
  publishedAt?: Date;

  @Prop({ type: Date })
  closedAt?: Date;

  @Prop({ type: [QuestionSchema] })
  questions: Types.DocumentArray<Question>;
}

export type QuizDocument = HydratedDocument<Quiz>;
export const QuizSchema = SchemaFactory.createForClass(Quiz);
