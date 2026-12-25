import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GradingModule } from '../grading/grading.module.js';
import { QuizzesModule } from '../quizzes/quizzes.module.js';
import { Attempt, AttemptSchema } from './attempt.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Attempt.name, schema: AttemptSchema }]),
    QuizzesModule,
    GradingModule,
  ],
})
export class AttemptsModule {}
