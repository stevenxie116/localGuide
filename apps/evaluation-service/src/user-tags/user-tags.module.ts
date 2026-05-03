import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { UserTag, UserTagSchema } from './user-tag.entity';
import { UserTagsController } from './user-tags.controller';
import { UserTagsRepository } from './user-tags.repository';
import { UserTagsService } from './user-tags.service';

@Module({
  imports: [MongooseModule.forFeature([{ name: UserTag.name, schema: UserTagSchema }])],
  controllers: [UserTagsController],
  providers: [UserTagsRepository, UserTagsService],
})
export class UserTagsModule {}
