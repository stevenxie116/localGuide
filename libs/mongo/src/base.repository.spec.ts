import { BaseRepository } from './base.repository';

class DummyRepo extends BaseRepository<{
  _id?: import('mongoose').Types.ObjectId;
  name?: string;
}> {}

describe('BaseRepository', () => {
  const buildModel = () => {
    const lean = jest.fn().mockReturnThis();
    const exec = jest.fn();
    const chain = { lean, exec };
    const model: Record<string, jest.Mock> = {
      create: jest.fn(),
      findById: jest.fn(() => chain),
      findOne: jest.fn(() => chain),
      findOneAndUpdate: jest.fn(() => chain),
      deleteOne: jest.fn(() => ({ exec: jest.fn().mockResolvedValue({ deletedCount: 1 }) })),
      countDocuments: jest.fn(() => ({ exec: jest.fn().mockResolvedValue(3) })),
    };
    return { model, chain, exec };
  };

  it('create 调用 model.create 并返回 plain object', async () => {
    const { model } = buildModel();
    (model['create'] as jest.Mock).mockResolvedValue({ toObject: () => ({ _id: '1', name: 'a' }) });
    const repo = new DummyRepo(model as never);
    const result = await repo.create({ name: 'a' });
    expect(result).toEqual({ _id: '1', name: 'a' });
  });

  it('findById 返回 null 当不存在', async () => {
    const { model, chain } = buildModel();
    chain.exec.mockResolvedValue(null);
    const repo = new DummyRepo(model as never);
    const result = await repo.findById('abc');
    expect(result).toBeNull();
  });

  it('count 返回数值', async () => {
    const { model } = buildModel();
    const repo = new DummyRepo(model as never);
    await expect(repo.count({})).resolves.toBe(3);
  });
});
