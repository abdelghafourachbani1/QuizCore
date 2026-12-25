import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { IsObjectIdPipe } from '@nestjs/mongoose';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/current-user.js';
import type { AuthUser } from '../common/current-user.js';
import { Role } from '../common/enums.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { Roles, RolesGuard } from '../common/roles.js';
import { ApiErrors } from '../common/api-errors.js';
import { CreateQuizDto } from './dto/quiz.dto.js';
import { UpdateQuizDto } from './dto/quiz.dto.js';
import { QuizzesService } from './quizzes.service.js';

@ApiTags('Quizzes')
@ApiBearerAuth()
@ApiErrors(401, 403)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class QuizzesController {
  constructor(private quizzesService: QuizzesService) {}

  @ApiOperation({ summary: 'Créer un quiz brouillon dans une classe' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Post('classes/:id/quizzes')
  create(
    @Param('id', IsObjectIdPipe) classId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateQuizDto,
  ) {
    return this.quizzesService.create(classId, user, dto);
  }

  @ApiOperation({ summary: 'Quiz d’une de mes classes' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('classes/:id/quizzes')
  findByClass(
    @Param('id', IsObjectIdPipe) classId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.quizzesService.findByClass(classId, user);
  }

  @ApiOperation({ summary: 'Détail complet d’un de mes quiz' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('quizzes/:id')
  findOne(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.quizzesService.findOwned(id, user);
  }

  @ApiOperation({ summary: 'Modifier titre/description (brouillon)' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.FORMATEUR)
  @Patch('quizzes/:id')
  update(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateQuizDto,
  ) {
    return this.quizzesService.update(id, user, dto);
  }

  @ApiOperation({ summary: 'Publier : le contenu est ensuite figé' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.FORMATEUR)
  @Patch('quizzes/:id/publish')
  publish(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.quizzesService.publish(id, user);
  }

  @ApiOperation({ summary: 'Clôturer : plus de nouvelles soumissions' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.FORMATEUR)
  @Patch('quizzes/:id/close')
  close(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.quizzesService.close(id, user);
  }

  @ApiOperation({ summary: 'Quiz publiés de mes classes (apprenant)' })
  @Roles(Role.APPRENANT)
  @Get('me/quizzes')
  findForLearner(@CurrentUser() user: AuthUser) {
    return this.quizzesService.findForLearner(user.userId);
  }

  @ApiOperation({ summary: 'Détail d’un quiz, sans les bonnes réponses' })
  @ApiErrors(400, 404)
  @Roles(Role.APPRENANT)
  @Get('me/quizzes/:id')
  async findOneForLearner(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    const quiz = await this.quizzesService.findVisible(id, user.userId);
    return this.quizzesService.toLearnerView(quiz);
  }
}
