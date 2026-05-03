import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type TaskListingGender = 'male' | 'female' | 'unknown';
export type TaskListingTaskType = 'grab' | 'bid';
export type TaskListingStatus = 'pending_grab' | 'paid' | 'bidding';

export type TaskListingPublisher = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: TaskListingGender;
  phone: string;
};

export type TaskListingEscort = {
  escortId?: string;
  nickname: string;
  avatar: string;
  gender: TaskListingGender;
};

export type TaskListingDocument = HydratedDocument<TaskListing>;

@Schema({ collection: 'task_listings' })
export class TaskListing {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  taskId!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, required: true, index: true },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
      phone: { type: String, default: '' },
    },
    required: true,
  })
  publisher!: TaskListingPublisher;

  @Prop({ type: String, enum: ['grab', 'bid'], required: true, index: true })
  taskType!: TaskListingTaskType;

  @Prop({ type: String, required: true, index: true })
  title!: string;

  @Prop({ type: String, default: '' })
  content!: string;

  @Prop({ type: String, required: true, index: true })
  appointmentAt!: string;

  @Prop({ type: String, default: '' })
  contactPhone!: string;

  @Prop({ type: String, default: '' })
  location!: string;

  @Prop({ type: [String], default: [] })
  photos!: string[];

  @Prop({ type: Number, default: 0 })
  price!: number;

  @Prop({
    type: {
      escortId: { type: String, default: '' },
      nickname: { type: String, default: '' },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: false,
    default: undefined,
  })
  assignedEscort?: TaskListingEscort;

  @Prop({ type: String, enum: ['pending_grab', 'paid', 'bidding'], required: true, index: true })
  status!: TaskListingStatus;

  @Prop({ type: String, required: true, index: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const TaskListingSchema = SchemaFactory.createForClass(TaskListing);

TaskListingSchema.index({ taskType: 1, createdAt: -1 });
TaskListingSchema.index({ status: 1, createdAt: -1 });
