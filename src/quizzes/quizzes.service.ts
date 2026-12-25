import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassesService } from '../classes/classes.service.js';
import { AuthUser } from '../common/current-user.js';
import { QuizStatus } from '../common/enums.js';
import { CreateQuizDto } from './dto/quiz.dto.js';
import { Quiz } from './quiz.schema.js';

@Injectable()
export class QuizzesService {
  constructor(
    @InjectModel(Quiz.name) private quizModel: Model<Quiz>,
    private classesService: ClassesService,
  ) {}

  async create(classId: string, user: AuthUser, dto: CreateQuizDto) {
    await this.classesService.findOwned(classId, user);
    return this.quizModel.create({
      ...dto,
      classroom: classId,
      owner: user.userId,
    });
  }
}
