import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, SchemaTypes, Types } from 'mongoose';
import { User } from '../users/user.schema.js';

// "Classroom" et pas "Class" : class est un mot réservé en TypeScript
@Schema({ timestamps: true })
export class Classroom {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: String })
  description?: string;

  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true })
  owner: Types.ObjectId;

  @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: User.name }] })
  members: Types.ObjectId[];
}

export type ClassroomDocument = HydratedDocument<Classroom>;
export const ClassroomSchema = SchemaFactory.createForClass(Classroom);
