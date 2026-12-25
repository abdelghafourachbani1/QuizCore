import {
  Body,
  Controller,
  Delete,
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
import { QuestionDto } from './dto/question.dto.js';
import { QuestionsService } from './questions.service.js';

@ApiTags('Questions')
@ApiBearerAuth()
@ApiErrors(400, 401, 403, 404, 409)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.FORMATEUR)
@Controller('quizzes/:id/questions')
export class QuestionsController {
  constructor(private questionsService: QuestionsService) {}

  @ApiOperation({ summary: 'Ajouter une question (brouillon uniquement)' })
  @Post()
  add(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: QuestionDto,
  ) {
    return this.questionsService.add(id, user, dto);
  }

  @ApiOperation({
    summary: 'Modifier une question (brouillon uniquement)',
    description: 'Envoyer la question complète : elle remplace l’ancienne.',
  })
  @Patch(':qid')
  update(
    @Param('id', IsObjectIdPipe) id: string,
    @Param('qid', IsObjectIdPipe) qid: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: QuestionDto,
  ) {
    return this.questionsService.update(id, qid, user, dto);
  }

  @ApiOperation({ summary: 'Retirer une question (brouillon uniquement)' })
  @Delete(':qid')
  remove(
    @Param('id', IsObjectIdPipe) id: string,
    @Param('qid', IsObjectIdPipe) qid: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.questionsService.remove(id, qid, user);
  }
}
