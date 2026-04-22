import { FilterQuery, Model, QueryOptions, Types, UpdateQuery } from 'mongoose';

export abstract class BaseRepository<T extends { _id?: Types.ObjectId }> {
  constructor(protected readonly model: Model<T>) {}

  async create(doc: Partial<T>): Promise<T> {
    const created = await this.model.create(doc as T);
    return created.toObject({ versionKey: false }) as unknown as T;
  }

  async findById(id: string | Types.ObjectId): Promise<T | null> {
    const found = await this.model.findById(id).lean<T>().exec();
    return (found as T | null) ?? null;
  }

  async findOne(filter: FilterQuery<T>, options?: QueryOptions<T>): Promise<T | null> {
    const found = await this.model.findOne(filter, null, options).lean<T>().exec();
    return (found as T | null) ?? null;
  }

  async updateOne(filter: FilterQuery<T>, update: UpdateQuery<T>): Promise<T | null> {
    const updated = await this.model
      .findOneAndUpdate(filter, update, { new: true })
      .lean<T>()
      .exec();
    return (updated as T | null) ?? null;
  }

  async deleteOne(filter: FilterQuery<T>): Promise<boolean> {
    const result = await this.model.deleteOne(filter).exec();
    return (result.deletedCount ?? 0) > 0;
  }

  async count(filter: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filter).exec();
  }
}
