import { randomBytes } from 'node:crypto';
import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthUser } from '../common/current-user.js';
import { Classroom } from './class.schema.js';
import { CreateClassDto } from './dto/class.dto.js';
import { UpdateClassDto } from './dto/class.dto.js';

@Injectable()
export class ClassesService {
  constructor(
    @InjectModel(Classroom.name) private classModel: Model<Classroom>,
  ) {}

  async create(user: AuthUser, dto: CreateClassDto) {
    let code: string;
    do {
      code = randomBytes(3).toString('hex').toUpperCase();
    } while (await this.classModel.exists({ code }));

    return this.classModel.create({ ...dto, code, owner: user.userId });
  }

  findMine(user: AuthUser) {
    return this.classModel.find({ owner: user.userId });
  }

  // Utilisé partout où il faut être propriétaire de la classe
  async findOwned(id: string, user: AuthUser) {
    const classroom = await this.classModel.findById(id);
    if (!classroom) throw new NotFoundException('Classe introuvable');
    if (String(classroom.owner) !== user.userId) {
      throw new ForbiddenException('Cette classe ne vous appartient pas');
    }
    return classroom;
  }

  async update(id: string, user: AuthUser, dto: UpdateClassDto) {
    const classroom = await this.findOwned(id, user);
    if (dto.name !== undefined) classroom.name = dto.name;
    if (dto.description !== undefined) classroom.description = dto.description;
    return classroom.save();
  }

  async findMembers(id: string, user: AuthUser) {
    const classroom = await this.findOwned(id, user);
    await classroom.populate('members', 'name email');
    return classroom.members;
  }

  // Classes dont l'apprenant est membre (sans la liste des autres membres)
  findJoined(learnerId: string) {
    return this.classModel.find({ members: learnerId }).select('-members');
  }

  // $addToSet n'ajoute rien si l'apprenant est déjà dans le tableau
  addMember(classId: string, learnerId: string) {
    return this.classModel.updateOne(
      { _id: classId },
      { $addToSet: { members: learnerId } },
    );
  }

  async checkMember(classId: string, learnerId: string) {
    const isMember = await this.classModel.exists({
      _id: classId,
      members: learnerId,
    });
    if (!isMember) {
      throw new ForbiddenException('Vous n’êtes pas membre de cette classe');
    }
  }
}
