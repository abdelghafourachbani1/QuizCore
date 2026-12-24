import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ClassesModule } from './classes/classes.module.js';
import { InvitationsModule } from './invitations/invitations.module.js';
import { QuizzesModule } from './quizzes/quizzes.module.js';
import { QuestionsModule } from './questions/questions.module.js';
import { AttemptsModule } from './attempts/attempts.module.js';
import { GradingModule } from './grading/grading.module.js';

@Module({
  imports: [AuthModule, UsersModule, ClassesModule, InvitationsModule, QuizzesModule, QuestionsModule, AttemptsModule, GradingModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
