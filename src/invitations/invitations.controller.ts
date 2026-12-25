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
import { InvitationStatus, Role } from '../common/enums.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { Roles, RolesGuard } from '../common/roles.js';
import { ApiErrors } from '../common/api-errors.js';
import { InviteDto } from './dto/invite.dto.js';
import { InvitationsService } from './invitations.service.js';

@ApiTags('Invitations')
@ApiBearerAuth()
@ApiErrors(401, 403)
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class InvitationsController {
  constructor(private invitationsService: InvitationsService) {}

  @ApiOperation({ summary: 'Inviter un apprenant existant par e-mail' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.FORMATEUR)
  @Post('classes/:id/invitations')
  invite(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: InviteDto,
  ) {
    return this.invitationsService.invite(id, user, dto.email);
  }

  @ApiOperation({ summary: 'Invitations envoyées pour une classe' })
  @ApiErrors(400, 404)
  @Roles(Role.FORMATEUR)
  @Get('classes/:id/invitations')
  findByClass(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.findByClass(id, user);
  }

  @ApiOperation({ summary: 'Mes invitations reçues (apprenant)' })
  @ApiQuery({ name: 'status', enum: InvitationStatus, required: false })
  @ApiErrors(400)
  @Roles(Role.APPRENANT)
  @Get('me/invitations')
  findMine(
    @CurrentUser() user: AuthUser,
    @Query('status', new ParseEnumPipe(InvitationStatus, { optional: true }))
    status?: InvitationStatus,
  ) {
    return this.invitationsService.findMine(user.userId, status);
  }

  @ApiOperation({ summary: 'Accepter une invitation' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.APPRENANT)
  @Patch('invitations/:id/accept')
  accept(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.accept(id, user);
  }

  @ApiOperation({ summary: 'Refuser une invitation' })
  @ApiErrors(400, 404, 409)
  @Roles(Role.APPRENANT)
  @Patch('invitations/:id/reject')
  reject(
    @Param('id', IsObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.invitationsService.reject(id, user);
  }
}
