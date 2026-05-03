import { Injectable, NotFoundException } from '@nestjs/common';

import { ActivitiesRepository } from './activities.repository';
import { Activity } from './activity.entity';
import { ActivityQueryDto } from './dto/activity-query.dto';
import { CreateActivityRequestDto } from './dto/create-activity.request.dto';
import { UpdateActivityRequestDto } from './dto/update-activity.request.dto';

export type ActivityList = {
  activities: Activity[];
};

function nowText(): string {
  return new Date().toISOString().slice(0, 19).replace('T', ' ');
}

function buildActivityId(): string {
  return `activity_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

@Injectable()
export class ActivitiesService {
  constructor(private readonly repository: ActivitiesRepository) {}

  async adminList(query: ActivityQueryDto): Promise<ActivityList> {
    const activities = await this.repository.findForAdmin({
      title: query.title,
      categoryId: query.categoryId,
      auditStatus: query.auditStatus,
    });
    return { activities };
  }

  async create(input: CreateActivityRequestDto): Promise<Activity> {
    const createdAt = nowText();
    return this.repository.createActivity({
      activityId: buildActivityId(),
      numericId: await this.repository.nextNumericId(),
      title: input.title,
      categoryId: input.categoryId,
      categoryName: input.categoryName,
      photoUrl: input.photoUrl,
      status: input.status,
      location: input.location,
      participationType: input.participationType,
      maleLimit: input.maleLimit,
      femaleLimit: input.femaleLimit,
      totalLimit: input.totalLimit,
      registeredTotal: input.registeredTotal,
      registeredFemale: input.registeredFemale,
      registeredMale: input.registeredMale,
      auditStatus: input.auditStatus,
      displayStatus: input.displayStatus,
      activityDate: input.activityDate,
      startTime: input.startTime,
      endTime: input.endTime,
      refundPolicy: input.refundPolicy,
      userName: input.userName,
      userAvatar: input.userAvatar,
      createdAt,
      updatedAt: createdAt,
    });
  }

  async update(activityId: string, input: UpdateActivityRequestDto): Promise<Activity> {
    const updated = await this.repository.updateByActivityId(activityId, input);
    if (!updated) throw new NotFoundException('Activity not found');
    return updated;
  }

  async delete(activityId: string): Promise<{ deleted: true }> {
    const deleted = await this.repository.deleteByActivityId(activityId);
    if (!deleted) throw new NotFoundException('Activity not found');
    return { deleted: true };
  }
}
