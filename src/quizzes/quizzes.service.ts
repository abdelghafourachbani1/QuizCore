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
import { QuizSource } from '../common/enums.js';
import { QuestionDto } from '../questions/dto/question.dto.js';
import { buildQuestion } from '../questions/question.rules.js';
import { CreateQuizDto } from './dto/quiz.dto.js';
import { UpdateQuizDto } from './dto/quiz.dto.js';
import { Quiz } from './quiz.schema.js';
import { QuizDocument } from './quiz.schema.js';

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

  async createFromAi(
    classId: string,
    user: AuthUser,
    title: string,
    questions: QuestionDto[],
  ) {
    await this.classesService.findOwned(classId, user);
    return this.quizModel.create({
      title,
      classroom: classId,
      owner: user.userId,
      source: QuizSource.AI,
      questions: questions.map(buildQuestion),
    });
  }

  async findByClass(classId: string, user: AuthUser) {
    await this.classesService.findOwned(classId, user);
    return this.quizModel.find({ classroom: classId });
  }

  async findOwned(id: string, user: AuthUser) {
    const quiz = await this.findById(id);
    if (String(quiz.owner) !== user.userId) {
      throw new ForbiddenException('Ce quiz ne vous appartient pas');
    }
    return quiz;
  }

  // Toute modification passe par ici : après publication, le contenu est figé
  async findDraft(id: string, user: AuthUser) {
    const quiz = await this.findOwned(id, user);
    if (quiz.status !== QuizStatus.DRAFT) {
      throw new ConflictException('Ce quiz n’est plus un brouillon');
    }
    return quiz;
  }

  async update(id: string, user: AuthUser, dto: UpdateQuizDto) {
    const quiz = await this.findDraft(id, user);
    if (dto.title !== undefined) quiz.title = dto.title;
    if (dto.description !== undefined) quiz.description = dto.description;
    return quiz.save();
  }

  async publish(id: string, user: AuthUser) {
    const quiz = await this.findDraft(id, user);
    if (quiz.questions.length === 0) {
      throw new BadRequestException('Ajoutez au moins une question');
    }
    quiz.status = QuizStatus.PUBLISHED;
    quiz.publishedAt = new Date();
    return quiz.save();
  }

  async close(id: string, user: AuthUser) {
    const quiz = await this.findOwned(id, user);
    if (quiz.status !== QuizStatus.PUBLISHED) {
      throw new ConflictException('Seul un quiz publié peut être clôturé');
    }
    quiz.status = QuizStatus.CLOSED;
    quiz.closedAt = new Date();
    return quiz.save();
  }

  // --- Côté apprenant ---

  async findForLearner(learnerId: string) {
    const classes = await this.classesService.findJoined(learnerId);
    return this.quizModel
      .find({
        classroom: { $in: classes.map((c) => c._id) },
        status: { $ne: QuizStatus.DRAFT },
      })
      .select('title description status classroom publishedAt closedAt');
  }

  // Quiz visible par l'apprenant : non brouillon, dans une de ses classes
  async findVisible(id: string, learnerId: string) {
    const quiz = await this.findById(id);
    await this.classesService.checkMember(String(quiz.classroom), learnerId);
    if (quiz.status === QuizStatus.DRAFT) {
      throw new NotFoundException('Quiz introuvable');
    }
    return quiz;
  }

  // On choisit champ par champ ce qui sort : jamais isCorrect ni gradingGuidelines
  toLearnerView(quiz: QuizDocument) {
    return {
      id: quiz.id as string,
      title: quiz.title,
      description: quiz.description,
      status: quiz.status,
      questions: quiz.questions.map((question) => ({
        id: String(question._id),
        statement: question.statement,
        type: question.type,
        points: question.points,
        choiceMode: question.choiceMode,
        options: question.options.map((o) => ({
          id: String(o._id),
          text: o.text,
        })),
      })),
    };
  }

  private async findById(id: string) {
    const quiz = await this.quizModel.findById(id);
    if (!quiz) throw new NotFoundException('Quiz introuvable');
    return quiz;
  }
}
