import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type AgencyGender = 'male' | 'female' | 'unknown';

export type AgencyBoundUser = {
  userId?: string;
  nickname: string;
  avatar: string;
  gender: AgencyGender;
};

export type AgencySubordinateEscort = {
  escortId: string;
  nickname: string;
  gender: AgencyGender;
  performanceAmount: number;
  orderCount: number;
  commissionIncome: number;
};

export type AgencySubordinateUser = {
  userId: string;
  nickname: string;
  gender: AgencyGender;
  consumptionOrderCount: number;
  consumptionAmount: number;
  registeredAt: string;
};

export type AgencySubordinateMerchant = {
  merchantId: string;
  shopName: string;
  salesAmount: number;
  orderCount: number;
  refundAmount: number;
  joinedAt: string;
};

export type AgencySubordinateDistributor = {
  distributorId: string;
  nickname: string;
  gender: AgencyGender;
  orderCount: number;
  performanceAmount: number;
  commissionIncome: number;
  joinedAt: string;
};

export type AgencySubordinates = {
  escorts: AgencySubordinateEscort[];
  users: AgencySubordinateUser[];
  merchants: AgencySubordinateMerchant[];
  distributors: AgencySubordinateDistributor[];
};

export type AgencyDocument = HydratedDocument<Agency>;

@Schema({ collection: 'agencies' })
export class Agency {
  _id?: Types.ObjectId;

  @Prop({ type: String, required: true, unique: true, index: true })
  agencyId!: string;

  @Prop({ type: String, required: true, index: true })
  name!: string;

  @Prop({ type: String, default: '' })
  avatar!: string;

  @Prop({ type: String, required: true, index: true })
  phone!: string;

  @Prop({ type: String, default: '' })
  passwordHint!: string;

  @Prop({
    type: {
      userId: { type: String, default: '' },
      nickname: { type: String, default: '' },
      avatar: { type: String, default: '' },
      gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    },
    required: true,
  })
  boundUser!: AgencyBoundUser;

  @Prop({ type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' })
  gender!: AgencyGender;

  @Prop({ type: String, default: '' })
  serviceProvince!: string;

  @Prop({ type: String, default: '', index: true })
  serviceCity!: string;

  @Prop({ type: String, default: '' })
  idCardNo!: string;

  @Prop({ type: Number, default: 0 })
  commissionRate!: number;

  @Prop({ type: Number, default: 0 })
  pendingSettlementAmount!: number;

  @Prop({ type: Number, default: 0 })
  totalOrderCount!: number;

  @Prop({ type: Number, default: 0 })
  distributorCount!: number;

  @Prop({ type: Number, default: 0 })
  userCount!: number;

  @Prop({ type: Number, default: 0 })
  escortCount!: number;

  @Prop({ type: Number, default: 0 })
  totalIncome!: number;

  @Prop({ type: Number, default: 0 })
  totalWithdrawAmount!: number;

  @Prop({ type: Boolean, default: false, index: true })
  disabled!: boolean;

  @Prop({ type: String, default: '', index: true })
  cooperationStartedAt!: string;

  @Prop({ type: String, default: '' })
  registeredAt!: string;

  @Prop({ type: String, default: '' })
  latestLoginIp!: string;

  @Prop({ type: String, default: '' })
  latestLoginAt!: string;

  @Prop({
    type: {
      escorts: { type: [Object], default: [] },
      users: { type: [Object], default: [] },
      merchants: { type: [Object], default: [] },
      distributors: { type: [Object], default: [] },
    },
    required: true,
  })
  subordinates!: AgencySubordinates;

  @Prop({ type: String, required: true })
  createdAt!: string;

  @Prop({ type: String, required: true })
  updatedAt!: string;
}

export const AgencySchema = SchemaFactory.createForClass(Agency);

AgencySchema.index({ name: 1, phone: 1 });
AgencySchema.index({ serviceCity: 1, disabled: 1, cooperationStartedAt: -1 });
