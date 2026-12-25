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
import { AttemptsService } from './attempts.service.js';
import { GradeAnswerDto } from './dto/grade-answer.dto.js';
import { SubmitAttemptDto } from './dto/submit-attempt.dto.js';

// Aucune route ne permet à l'apprenant de modifier une tentative : elle est immuable
@ApiTags('Attempts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class AttemptsController {
  constructor(private attemptsService: AttemptsService) {}

  @ApiOperation({ summary: 'Soumettre ma tentative unique (apprenant)' })
  @Roles(Role.APPRENANT)
  @Post('quizzes/:id/attempts')
  submit(
    @Param('id', IsObjectIdPipe) quizId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: SubmitAttemptDto,
  ) {
    return this.attemptsService.submit(quizId, user, dto);
  }

  @ApiOperation({ summary: 'Noter une réponse Explain (formateur)' })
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
