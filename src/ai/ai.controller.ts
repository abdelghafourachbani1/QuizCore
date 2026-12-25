import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { IsObjectIdPipe } from '@nestjs/mongoose';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/current-user.js';
import type { AuthUser } from '../common/current-user.js';
import { Role } from '../common/enums.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { Roles, RolesGuard } from '../common/roles.js';
import { ApiErrors } from '../common/api-errors.js';
import { AiService } from './ai.service.js';
import { GenerateQuizDto } from './dto/generate-quiz.dto.js';

@ApiTags('IA (optionnel)')
@ApiBearerAuth()
@ApiErrors(400, 401, 403, 404)
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.FORMATEUR)
@Controller()
export class AiController {
  constructor(private aiService: AiService) {}

  @ApiOperation({ summary: 'Générer un quiz brouillon par IA' })
  @Post('classes/:id/quizzes/ai-generate')
  generateQuiz(
    @Param('id', IsObjectIdPipe) classId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: GenerateQuizDto,
  ) {
    return this.aiService.generateQuiz(classId, user, dto);
  }

  @ApiOperation({
    summary: 'Proposer une note pour une réponse Explain',
    description:
      'Simple suggestion : le formateur valide ou modifie avec PATCH /attempts/:id/answers/:questionId/grade.',
  })
  @ApiErrors(409)
  @Post('attempts/:id/answers/:questionId/ai-suggest')
  suggestGrade(
    @Param('id', IsObjectIdPipe) id: string,
    @Param('questionId', IsObjectIdPipe) questionId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.aiService.suggestGrade(id, questionId, user);
  }
}
