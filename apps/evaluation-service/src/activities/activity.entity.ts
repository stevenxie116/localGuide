import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ActivityDocument = HydratedDocument<Activity>;

export type ActivityStatus = 'not_started' | 'in_progress' | 'ended' | 'cancelled';
export type ActivityParticipationType = 'unlimited' | 'limited' | 'none';
export type ActivityAuditStatus = 'pending' | 'approved' | 'rejected';

@Schema({ collection: 'activities' })
export class Activity {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  activityId!: string;

  @Prop({ type: Number, required: true, unique: true, index: true })
  numericId!: number;

  @Prop({ type: String, required: true, index: true })
  title!: string;

  @Prop({ type: String, required: true, index: true })
  categoryId!: string;

  @Prop({ type: String, required: true, index: true })
  categoryName!: string;

  @Prop({ type: String, default: '' })
  photoUrl!: string;

  @Prop({
    type: String,
    enum: ['not_started', 'in_progress', 'ended', 'cancelled'],
    required: true,
    index: true,
  })
  status!: ActivityStatus;

  @Prop({ type: String, default: '', index: true })
  location!: string;

  @Prop({ type: String, enum: ['unlimited', 'limited', 'none'], required: true })
  participationType!: ActivityParticipationType;

  @Prop({ type: Number, default: 0 })
  maleLimit!: number;

  @Prop({ type: Number, default: 0 })
  femaleLimit!: number;

  @Prop({ type: Number, default: 0 })
  totalLimit!: number;

  @Prop({ type: Number, default: 0 })
  registeredTotal!: number;

  @Prop({ type: Number, default: 0 })
  registeredFemale!: number;

  @Prop({ type: Number, default: 0 })
  registeredMale!: number;

  @Prop({ type: String, enum: ['pending', 'approved', 'rejected'], required: true, index: true })
  auditStatus!: ActivityAuditStatus;

  @Prop({ type: Boolean, default: true, index: true })
  displayStatus!: boolean;

  @Prop({ type: String, required: true, index: true })
  activityDate!: string;

  @Prop({ type: String, required: true, index: true })
  startTime!: string;

  @Prop({ type: String, required: true })
  endTime!: string;

  @Prop({ type: String, default: '' })
  refundPolicy!: string;

  @Prop({ type: String, default: '' })
  userName!: string;

  @Prop({ type: String, default: '' })
  userAvatar!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const ActivitySchema = SchemaFactory.createForClass(Activity);

ActivitySchema.index({ auditStatus: 1, startTime: -1 });
ActivitySchema.index({ title: 1, categoryId: 1 });
