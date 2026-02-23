import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { Role } from '../enums/role.enum';

@Injectable()
export class MockAuthMiddleware implements NestMiddleware {
  use(req: any, res: Response, next: NextFunction) {
    // 🔥 แก้ไขข้อมูลตรงนี้เพื่อเปลี่ยนร่างทดสอบ (SUPER_ADMIN, MANAGER, EMPLOYEE)
    req.user = {
      userId: '699c0aa99a8d4c1e341ca4ea', // สมมติ ID ตัวเอง
      role: Role.SUPER_ADMIN, // ลองเปลี่ยนเป็น MANAGER หรือ EMPLOYEE ดูตอนเทสต์
      departmentId: '65d1a2b3c4d5e6f7a8b9c0d9', // สมมติ ID แผนก
    };
    next();
  }
}