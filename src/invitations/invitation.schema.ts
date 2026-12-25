import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { SchemaTypes, Types } from 'mongoose';
import { Classroom } from '../classes/class.schema.js';
import { InvitationStatus } from '../common/enums.js';
import { User } from '../users/user.schema.js';

@Schema({ timestamps: true })
export class Invitation {
  @Prop({ type: SchemaTypes.ObjectId, ref: Classroom.name, required: true })
  classroom: Types.ObjectId;

  @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true })
  learner: Types.ObjectId;

  @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true })
  invitedBy: Types.ObjectId;

  @Prop({
    type: String,
    enum: InvitationStatus,
    default: InvitationStatus.PENDING,
  })
  status: InvitationStatus;

  @Prop({ type: Date })
  respondedAt?: Date;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);

// Index unique partiel : une seule demande EN ATTENTE par couple classe/apprenant
InvitationSchema.index(
  { classroom: 1, learner: 1 },
  {
    unique: true,
    partialFilterExpression: { status: InvitationStatus.PENDING },
  },
);
