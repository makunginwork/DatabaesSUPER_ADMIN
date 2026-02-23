import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmployeeModule } from './modules/employee/employee.module';
import { MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { MockAuthMiddleware } from './common/middlewares/mock-auth.middleware';

@Module({
  imports: [
    // เปลี่ยน URL ตรงนี้เป็นของเครื่องคุณ หรือ MongoDB Atlas ก็ได้
    MongooseModule.forRoot('mongodb+srv://makungwork1_db_user:markma076@makung.hl5nvig.mongodb.net/'), 
    EmployeeModule,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    // บังคับให้ทุก API วิ่งผ่าน MockAuth ของเราก่อน
    consumer.apply(MockAuthMiddleware).forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}