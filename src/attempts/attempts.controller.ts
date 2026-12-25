import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { IsObjectIdPipe } from '@nestjs/mongoose';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../common/current-user.js';
import type { AuthUser } from '../common/current-user.js';
import { AttemptStatus, Role } from '../common/enums.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { Roles, RolesGuard } from '../common/roles.js';
import { ApiErrors } from '../common/api-errors.js';
import { AttemptsService } from './attempts.service.js';
import { GradeAnswerDto } from './dto/grade-answer.dto.js';
import { SubmitAttemptDto } from './dto/submit-attempt.dto.js';

// Aucune route ne permet à l'apprenant de modifier une tentative : elle est immuable
@ApiTags('Attempts')
@ApiBearerAuth()
@ApiErrors(401, 403)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AttemptsController {
  constructor(private attemptsService: AttemptsService) {}

  @ApiOperation({ summary: 'Soumettre ma tentative unique (apprenant)' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.APPRENANT)
  @Post('quizzes/:id/attempts')
  submit(
    @Param('id', IsObjectIdPipe) quizId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: SubmitAttemptDto,
  ) {
    return this.attemptsService.submit(quizId, user, dto);
  }

  @ApiOperation({ summary: 'Mes tentatives (apprenant)' })
  @Roles(Role.APPRENANT)
  @Get('me/attempts')
  findMine(@CurrentUser() user: AuthUser) {
    return this.attemptsService.findMine(user.userId);
  }

  @ApiOperation({ summary: 'Mon résultat, détaillé une fois finalisé' })
  @ApiErrors(400, 404)
  @Roles(Role.APPRENANT)
  @Get('me/attempts/:id')
  findOneMine(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attemptsService.findOneMine(id, user);
  }

  @ApiOperation({ summary: 'Tentatives d’un de mes quiz (formateur)' })
  @ApiQuery({ name: 'status', enum: AttemptStatus, required: false })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('quizzes/:id/attempts')
  findByQuiz(
    @Param('id', IsObjectIdPipe) quizId: string,
    @CurrentUser() user: AuthUser,
    @Query('status', new ParseEnumPipe(AttemptStatus, { optional: true }))
    status?: AttemptStatus,
  ) {
    return this.attemptsService.findByQuiz(quizId, user, status);
  }

  @ApiOperation({ summary: 'Détail d’une tentative (formateur)' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('attempts/:id')
  findOne(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attemptsService.findOwned(id, user);
  }

  @ApiOperation({ summary: 'Noter une réponse Explain (formateur)' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.FORMATEUR)
  @Patch('attempts/:id/answers/:questionId/grade')
  grade(
    @Param('id', IsObjectIdPipe) id: string,
    @Param('questionId', IsObjectIdPipe) questionId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: GradeAnswerDto,
  ) {
    return this.attemptsService.grade(id, questionId, user, dto);
  }
}
