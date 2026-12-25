import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthUser } from '../common/current-user.js';
import {
  AttemptStatus,
  ChoiceMode,
  QuestionType,
  QuizStatus,
} from '../common/enums.js';
import { GradingService } from '../grading/grading.service.js';
import { Question } from '../questions/question.schema.js';
import { QuizzesService } from '../quizzes/quizzes.service.js';
import { Attempt, AttemptDocument } from './attempt.schema.js';
import { GradeAnswerDto } from './dto/grade-answer.dto.js';
import { AnswerDto, SubmitAttemptDto } from './dto/submit-attempt.dto.js';

@Injectable()
export class AttemptsService {
  constructor(
    @InjectModel(Attempt.name) private attemptModel: Model<Attempt>,
    private quizzesService: QuizzesService,
    private gradingService: GradingService,
  ) {}

  // --- Côté apprenant ---

  async submit(quizId: string, user: AuthUser, dto: SubmitAttemptDto) {
    const quiz = await this.quizzesService.findVisible(quizId, user.userId); // 404, 403
    if (quiz.status !== QuizStatus.PUBLISHED) {
      throw new BadRequestException('Ce quiz n’accepte plus de réponses');
    }

    const key = { quiz: quizId, learner: user.userId };
    if (await this.attemptModel.exists(key)) {
      throw new ConflictException('Vous avez déjà répondu à ce quiz');
    }

    if (dto.answers.length !== quiz.questions.length) {
      throw new BadRequestException('Il faut une réponse par question');
    }
    const answers = quiz.questions.map((question) => {
      const answer = dto.answers.find(
        (a) => a.questionId === String(question._id),
      );
      if (!answer) {
        throw new BadRequestException(
          `Réponse manquante : ${question.statement}`,
        );
      }
      return this.buildAnswer(question, answer);
    });

    const attempt = new this.attemptModel({ ...key, answers });
    this.gradingService.finalize(attempt); // un quiz 100 % QCM est noté tout de suite
    await attempt.save();
    return this.toLearnerView(attempt);
  }

  // Vérifie une réponse et corrige directement les QCM
  private buildAnswer(question: Question, dto: AnswerDto) {
    const base = {
      question: question._id,
      type: question.type,
      maxPoints: question.points,
    };

    if (question.type === QuestionType.EXPLAIN) {
      if (!dto.text) {
        throw new BadRequestException(`Texte attendu : ${question.statement}`);
      }
      return { ...base, text: dto.text, graded: false };
    }

    const selected = dto.selectedOptionIds ?? [];
    const validIds = question.options.map((o) => String(o._id));
    const isValid =
      selected.length > 0 &&
      selected.every((id) => validIds.includes(id)) &&
      (question.choiceMode === ChoiceMode.MULTIPLE || selected.length === 1);
    if (!isValid) {
      throw new BadRequestException(`Choix invalide : ${question.statement}`);
    }
    return {
      ...base,
      selectedOptionIds: selected,
      pointsAwarded: this.gradingService.gradeQcm(question, selected),
      graded: true,
    };
  }

  async findMine(learnerId: string) {
    const attempts = await this.attemptModel.find({ learner: learnerId });
    return attempts.map((attempt) => this.toLearnerView(attempt));
  }

  async findOneMine(id: string, user: AuthUser) {
    const attempt = await this.findById(id);
    if (String(attempt.learner) !== user.userId) {
      throw new ForbiddenException('Cette tentative ne vous appartient pas');
    }
    return this.toLearnerView(attempt);
  }

  // Les notes ne sortent qu'une fois la tentative finalisée
  private toLearnerView(attempt: AttemptDocument) {
    const base = {
      id: attempt.id as string,
      quiz: String(attempt.quiz),
      status: attempt.status,
      submittedAt: attempt.submittedAt,
    };
    if (attempt.status !== AttemptStatus.GRADED) return base;

    return {
      ...base,
      totalScore: attempt.totalScore,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      answers: attempt.answers.map((a) => ({
        question: String(a.question),
        selectedOptionIds: a.selectedOptionIds.map(String),
        text: a.text,
        pointsAwarded: a.pointsAwarded,
        maxPoints: a.maxPoints,
        comment: a.comment,
      })),
    };
  }

  // --- Côté formateur ---

  async grade(
    id: string,
    questionId: string,
    user: AuthUser,
    dto: GradeAnswerDto,
  ) {
    const attempt = await this.findOwned(id, user);
    this.gradingService.gradeExplain(
      attempt,
      questionId,
      dto.points,
      dto.comment,
    );
    return attempt.save();
  }

  // Le formateur doit être propriétaire du quiz de la tentative
  async findOwned(id: string, user: AuthUser) {
    const attempt = await this.findById(id);
    await this.quizzesService.findOwned(String(attempt.quiz), user);
    return attempt;
  }

  async findByQuiz(quizId: string, user: AuthUser, status?: AttemptStatus) {
    await this.quizzesService.findOwned(quizId, user);
    return this.attemptModel
      .find({ quiz: quizId, ...(status && { status }) })
      .populate('learner', 'name email');
  }

  private async findById(id: string) {
    const attempt = await this.attemptModel.findById(id);
    if (!attempt) throw new NotFoundException('Tentative introuvable');
    return attempt;
  }
}
