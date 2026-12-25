import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { GradingModule } from '../grading/grading.module.js';
import { QuizzesModule } from '../quizzes/quizzes.module.js';
import { Attempt, AttemptSchema } from './attempt.schema.js';
import { AttemptsController } from './attempts.controller.js';
import { AttemptsService } from './attempts.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Attempt.name, schema: AttemptSchema }]),
    QuizzesModule,
    GradingModule,
  ],
  controllers: [AttemptsController],
  providers: [AttemptsService],
  exports: [AttemptsService],
})
export class AttemptsModule {}
