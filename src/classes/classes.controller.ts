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
import { ClassesService } from './classes.service.js';
import { CreateClassDto } from './dto/class.dto.js';
import { UpdateClassDto } from './dto/class.dto.js';

@ApiTags('Classes')
@ApiBearerAuth()
@ApiErrors(401, 403)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class ClassesController {
  constructor(private classesService: ClassesService) {}

  @ApiOperation({ summary: 'Créer une classe' })
  @ApiErrors(400)
  @Roles(Role.FORMATEUR)
  @Post('classes')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateClassDto) {
    return this.classesService.create(user, dto);
  }

  @ApiOperation({ summary: 'Mes classes (formateur)' })
  @Roles(Role.FORMATEUR)
  @Get('classes')
  findMine(@CurrentUser() user: AuthUser) {
    return this.classesService.findMine(user);
  }

  @ApiOperation({ summary: 'Détail d’une de mes classes' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('classes/:id')
  findOne(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.findOwned(id, user);
  }

  @ApiOperation({ summary: 'Modifier le nom ou la description' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Patch('classes/:id')
  update(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateClassDto,
  ) {
    return this.classesService.update(id, user, dto);
  }

  @ApiOperation({ summary: 'Membres d’une de mes classes' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('classes/:id/members')
  findMembers(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.classesService.findMembers(id, user);
  }

  @ApiOperation({ summary: 'Classes que j’ai rejointes (apprenant)' })
  @Roles(Role.APPRENANT)
  @Get('me/classes')
  findJoined(@CurrentUser() user: AuthUser) {
    return this.classesService.findJoined(user.userId);
  }
}
