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
import { CreateQuizDto } from './dto/quiz.dto.js';
import { QuizzesService } from './quizzes.service.js';

@ApiTags('Quizzes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class QuizzesController {
  constructor(private quizzesService: QuizzesService) {}

  @ApiOperation({ summary: 'Créer un quiz brouillon dans une classe' })
  @Roles(Role.FORMATEUR)
  @Post('classes/:id/quizzes')
  create(
    @Param('id', IsObjectIdPipe) classId: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateQuizDto,
  ) {
    return this.quizzesService.create(classId, user, dto);
  }
}
