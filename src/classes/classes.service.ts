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
}
