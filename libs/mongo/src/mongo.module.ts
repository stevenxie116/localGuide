import { DynamicModule, Module } from '@nestjs/common';
import { MongooseModule, MongooseModuleOptions } from '@nestjs/mongoose';

@Module({})
export class AppMongoModule {
  static forService(databaseName: string): DynamicModule {
    return {
      module: AppMongoModule,
      imports: [
        MongooseModule.forRootAsync({
          useFactory: (): MongooseModuleOptions => ({
            uri: process.env.MONGO_URI ?? 'mongodb://localhost:27017',
            dbName: databaseName,
            maxPoolSize: 50,
            minPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
          }),
        }),
      ],
      exports: [MongooseModule],
    };
  }
}
