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
import { InvitationStatus, Role } from '../common/enums.js';
import { UsersService } from '../users/users.service.js';
import { Invitation } from './invitation.schema.js';

@Injectable()
export class InvitationsService {
  constructor(
    @InjectModel(Invitation.name) private invitationModel: Model<Invitation>,
    private classesService: ClassesService,
    private usersService: UsersService,
  ) {}

  async invite(classId: string, user: AuthUser, email: string) {
    const classroom = await this.classesService.findOwned(classId, user);

    const learner = await this.usersService.findByEmail(email);
    if (!learner) throw new NotFoundException('Aucun compte avec cet e-mail');
    if (learner.role !== Role.APPRENANT) {
      throw new BadRequestException('Ce compte n’est pas un apprenant');
    }
    if (classroom.members.some((id) => String(id) === learner.id)) {
      throw new ConflictException('Cet apprenant est déjà membre');
    }

    const target = { classroom: classId, learner: learner.id as string };
    const pending = await this.invitationModel.exists({
      ...target,
      status: InvitationStatus.PENDING,
    });
    if (pending) throw new ConflictException('Une demande est déjà en attente');

    return this.invitationModel.create({ ...target, invitedBy: user.userId });
  }

  async findByClass(classId: string, user: AuthUser) {
    await this.classesService.findOwned(classId, user);
    return this.invitationModel
      .find({ classroom: classId })
      .populate('learner', 'name email');
  }

  findMine(learnerId: string, status?: InvitationStatus) {
    return this.invitationModel
      .find({ learner: learnerId, ...(status && { status }) })
      .populate('classroom', 'name description');
  }
}
