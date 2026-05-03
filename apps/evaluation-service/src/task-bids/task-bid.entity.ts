import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TaskBidGender = 'male' | 'female' | 'unknown';
export type TaskBidAuditStatus = 'pending' | 'approved' | 'rejected';

export type TaskBidTask = {
  taskId: string;
  title: string;
};

export type TaskBidEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: TaskBidGender;
};

export type TaskBidPublisher = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: TaskBidGender;
};

export type TaskBidDocument = HydratedDocument<TaskBid>;

@Schema({ collection: 'task_bids' })
export class TaskBid {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  bidId!: string;

  @Prop({
    type: {
      taskId: { type: String, required: true, index: true },
      title: { type: String, required: true },
    },
    required: true,
  })
  task!: TaskBidTask;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  escort!: TaskBidEscort;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  publisher!: TaskBidPublisher;

  @Prop({ type: String, default: '' })
  introduction!: string;

  @Prop({ type: [String], default: [] })
  photos!: string[];

  @Prop({ type: String, required: true, index: true })
  bidAt!: string;

  @Prop({
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
    index: true,
  })
  auditStatus!: TaskBidAuditStatus;

  @Prop({ type: String, default: '' })
  auditedAt!: string;

  @Prop({ type: String, default: '' })
  rejectReason!: string;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const TaskBidSchema = SchemaFactory.createForClass(TaskBid);

TaskBidSchema.index({ auditStatus: 1, bidAt: -1 });
