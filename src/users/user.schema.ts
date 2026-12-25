import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { Role } from '../common/enums.js';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, trim: true })
  name!: string;

  // lowercase + trim => l'e-mail est toujours enregistré normalisé
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;

  // select: false => le mot de passe n'est jamais renvoyé par défaut
  @Prop({ required: true, select: false })
  password!: string;

  @Prop({ type: String, required: true, enum: Role })
  role!: Role;
}

export type UserDocument = HydratedDocument<User>;
export const UserSchema = SchemaFactory.createForClass(User);
