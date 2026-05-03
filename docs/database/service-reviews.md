# 服务评价数据库设计

## 集合

- 数据库：`MONGO_DB_EVALUATION`，默认 `hp_evaluation`
- 集合：`service_reviews`
- 所属服务：`evaluation-service`
- 后台入口：`/admin/orders/service-reviews`

## 文档结构

```ts
type ServiceReview = {
  reviewId: string;
  order: {
    orderId: string;
    orderNo: string;
    serviceName: string;
    serviceImage: string;
    servicePrice: number;
    durationMinutes: number;
    quantity: number;
    orderedAt: string;
  };
  escort: {
    escortId: string;
    nickname: string;
    avatar: string;
    gender: 'male' | 'female';
    age: number;
  };
  user: {
    userId: string;
    nickname: string;
    avatar: string;
    gender: 'male' | 'female';
  };
  tags: string[];
  content: string;
  score: number;
  reviewType: 'user_to_escort' | 'escort_to_user';
  auditStatus: 'pending' | 'approved' | 'rejected';
  virtual: boolean;
  rejectReason: string;
  createdAt: string;
  updatedAt: string;
};
```

## 字段说明

- `reviewId`：业务唯一 ID，后台审核、删除使用。
- `order`：后台表格订单列需要的订单快照，避免订单改名或图片变化影响历史评价展示。
- `escort`：达人快照，支持按昵称筛选和表格头像展示。
- `user`：用户快照，支持按昵称筛选和表格头像展示。
- `tags`：评价标签，例如 `很温柔`、`阳光帅气`、`非超好`。
- `reviewType`：`user_to_escort` 表示用户评价达人，`escort_to_user` 表示达人评价用户。
- `auditStatus`：后台 Tab 和审核流转字段。
- `virtual`：区分后台添加的虚拟评论和真实订单评论。

## 索引

```ts
[
  { key: { reviewId: 1 }, name: 'uniq_review_id', unique: true },
  { key: { auditStatus: 1, createdAt: -1 }, name: 'idx_audit_created' },
  { key: { reviewType: 1, auditStatus: 1, createdAt: -1 }, name: 'idx_type_audit_created' },
  { key: { 'order.orderNo': 1 }, name: 'idx_order_no' },
  { key: { 'order.orderId': 1 }, name: 'idx_order_id' },
  { key: { 'user.nickname': 1, 'escort.nickname': 1 }, name: 'idx_user_escort_name' },
  { key: { tags: 1 }, name: 'idx_tags' },
]
```

## 查询模式

- 列表默认按 `createdAt desc` 排序。
- 审核 Tab 使用 `auditStatus` 过滤。
- 评论类型筛选使用 `reviewType + auditStatus + createdAt` 复合索引。
- 用户、达人筛选使用昵称前置字段，后续如需手机号筛选，应存储 `phoneHash` 而不是明文手机号。

## 写入规则

- 真实订单评价由业务端写入 `virtual = false`，并默认进入 `pending` 审核。
- 后台虚拟评价由后台接口写入 `virtual = true`，同样默认进入 `pending` 审核。
- 审核通过只更新 `auditStatus = approved`。
- 驳回必须写入 `rejectReason`。
- 删除接口执行物理删除；如果后续需要审计，可改为 `deletedAt` 软删除并扩展索引。
