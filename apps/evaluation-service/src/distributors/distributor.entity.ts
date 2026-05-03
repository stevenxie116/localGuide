import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type DistributorGender = 'male' | 'female' | 'unknown';
export type DistributorAuditStatus = 'pending' | 'approved' | 'rejected';

export type DistributorBoundUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: DistributorGender;
};

export type DistributorParent = {
  distributorId: string;
  nickname: string;
};

export type DistributorAgency = {
  agencyId: string;
  name: string;
};

export type DistributorRewardSettings = {
  directUserRewardRate: number;
  directEscortRewardRate: number;
  indirectUserRewardRate: number;
  indirectEscortRewardRate: number;
  directGroupRewardRate: number;
  indirectGroupRewardRate: number;
};

export type DistributorSubordinateEscort = {
  escortId: string;
  nickname: string;
  gender: DistributorGender;
  performanceAmount: number;
  orderCount: number;
  commissionIncome: number;
};

export type DistributorSubordinateUser = {
  userId: string;
  nickname: string;
  gender: DistributorGender;
  consumptionOrderCount: number;
  consumptionAmount: number;
  registeredAt: string;
};

export type DistributorDocument = HydratedDocument<Distributor>;

@Schema({ collection: 'distributors' })
export class Distributor {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  distributorId!: string;

  @Prop({ type: String, required: true, index: true })
  displayName!: string;

  @Prop({ type: String, default: '' })
  realName!: string;

  @Prop({ type: String, default: '' })
  avatar!: string;

  @Prop({ type: String, required: true, index: true })
  phone!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, default: '' },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  boundUser!: DistributorBoundUser;

  @Prop({ type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' })
  gender!: DistributorGender;

  @Prop({ type: String, default: '' })
  birthday!: string;

  @Prop({ type: String, default: '' })
  idCardNo!: string;

  @Prop({ type: String, default: '', index: true })
  city!: string;

  @Prop({ type: String, default: '' })
  province!: string;

  @Prop({
    type: {
      distributorId: { type: String, default: '' },
      nickname: { type: String, default: '' },
    },
    required: false,
    default: undefined,
  })
  parentDistributor?: DistributorParent;

  @Prop({
    type: {
      agencyId: { type: String, default: '' },
      name: { type: String, default: '' },
    },
    required: false,
    default: undefined,
  })
  agency?: DistributorAgency;

  @Prop({ type: Number, default: 0 })
  balance!: number;

  @Prop({ type: Boolean, default: false, index: true })
  disabled!: boolean;

  @Prop({ type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' })
  auditStatus!: DistributorAuditStatus;

  @Prop({ type: Number, default: 0 })
  totalOrderCount!: number;

  @Prop({ type: Number, default: 0 })
  userCount!: number;

  @Prop({ type: Number, default: 0 })
  escortCount!: number;

  @Prop({ type: Number, default: 0 })
  totalIncome!: number;

  @Prop({ type: Number, default: 0 })
  totalWithdrawAmount!: number;

  @Prop({ type: String, default: '', index: true })
  cooperationStartedAt!: string;

  @Prop({ type: String, default: '' })
  auditedAt!: string;

  @Prop({ type: String, default: '' })
  latestLoginIp!: string;

  @Prop({ type: String, default: '' })
  latestLoginAt!: string;

  @Prop({
    type: {
      directUserRewardRate: { type: Number, default: 0 },
      directEscortRewardRate: { type: Number, default: 0 },
      indirectUserRewardRate: { type: Number, default: 0 },
      indirectEscortRewardRate: { type: Number, default: 0 },
      directGroupRewardRate: { type: Number, default: 0 },
      indirectGroupRewardRate: { type: Number, default: 0 },
    },
    required: true,
  })
  rewardSettings!: DistributorRewardSettings;

  @Prop({
    type: {
      escorts: { type: [Object], default: [] },
      users: { type: [Object], default: [] },
    },
    required: true,
  })
  subordinates!: {
    escorts: DistributorSubordinateEscort[];
    users: DistributorSubordinateUser[];
  };

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const DistributorSchema = SchemaFactory.createForClass(Distributor);

DistributorSchema.index({ displayName: 1, phone: 1 });
DistributorSchema.index({ city: 1, disabled: 1, cooperationStartedAt: -1 });
