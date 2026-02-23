// employee.service.ts

import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from './schemas/employee.schema';
import { AuditLog, AuditLogDocument } from '../audit/schemas/audit-log.schema';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { Role } from 'src/common/enums/role.enum';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectModel(Employee.name)
    private employeeModel: Model<EmployeeDocument>,

    @InjectModel(AuditLog.name)
    private auditModel: Model<AuditLogDocument>,
  ) {}

  // ====== HELPER ======

  private roleHierarchy(role: Role): number {
    const map = {
      SUPER_ADMIN: 3,
      MANAGER: 2,
      EMPLOYEE: 1,
    };
    return map[role];
  }

  private async logAction(action: string, userId: string, targetId: string) {
    await this.auditModel.create({
      action,
      performedBy: userId,
      targetEmployee: targetId,
    });
  }

  // ====== CREATE ======

  async create(dto: CreateEmployeeDto, currentUser: any) {
    if (currentUser.role === Role.EMPLOYEE) {
      throw new ForbiddenException('EMPLOYEE cannot create employees');
    }

    if (currentUser.role === Role.MANAGER) {
      if (dto.department_id !== currentUser.departmentId) {
        throw new ForbiddenException('Cannot create outside your department');
      }

      if (this.roleHierarchy(dto.role) >= this.roleHierarchy(currentUser.role)) {
        throw new ForbiddenException('Cannot create same/higher role');
      }
    }

    const created = await this.employeeModel.create(dto);
    await this.logAction('CREATE', currentUser.userId, created._id.toString());

    return created;
  }

  // ====== GET ALL ======

  async findAll(currentUser: any) {
    if (currentUser.role === Role.SUPER_ADMIN) {
      return this.employeeModel.find();
    }

    if (currentUser.role === Role.MANAGER) {
      return this.employeeModel.find({
        department_id: currentUser.departmentId,
        role: Role.EMPLOYEE,
      });
    }

    return this.employeeModel.find({ _id: currentUser.userId });
  }

  // ====== GET BY ID ======

  async findOne(id: string, currentUser: any) {
    const employee = await this.employeeModel.findById(id);
    if (!employee) throw new NotFoundException();

    if (currentUser.role === Role.SUPER_ADMIN) return employee;

    if (currentUser.role === Role.MANAGER) {
      if (
        employee.department_id.toString() !== currentUser.departmentId
      ) {
        throw new ForbiddenException();
      }
      return employee;
    }

    if (currentUser.userId !== id) {
      throw new ForbiddenException();
    }

    return employee;
  }

  // ====== UPDATE ======

  async update(id: string, dto: UpdateEmployeeDto, currentUser: any) {
    const target = await this.employeeModel.findById(id);
    if (!target) throw new NotFoundException();

    if (currentUser.role === Role.SUPER_ADMIN) {
      const updated = await this.employeeModel.findByIdAndUpdate(id, dto, { new: true });
      await this.logAction('UPDATE', currentUser.userId, id);
      return updated;
    }

    if (currentUser.role === Role.MANAGER) {
      if (target.department_id.toString() !== currentUser.departmentId) {
        throw new ForbiddenException('Different department');
      }

      if (
        this.roleHierarchy(target.role) >=
        this.roleHierarchy(currentUser.role)
      ) {
        throw new ForbiddenException('Cannot update same/higher role');
      }

      const updated = await this.employeeModel.findByIdAndUpdate(id, dto, { new: true });
      await this.logAction('UPDATE', currentUser.userId, id);
      return updated;
    }

    // EMPLOYEE
    if (currentUser.userId !== id) {
      throw new ForbiddenException();
    }

    // จำกัด field ที่แก้ได้
    const allowedFields = ['name'];
    const filteredDto = Object.keys(dto)
      .filter(key => allowedFields.includes(key))
      .reduce((obj, key) => {
        obj[key] = dto[key];
        return obj;
      }, {});

    const updated = await this.employeeModel.findByIdAndUpdate(id, filteredDto, { new: true });
    await this.logAction('UPDATE', currentUser.userId, id);
    return updated;
  }

  // ====== DELETE ======

  async remove(id: string, currentUser: any) {
    const target = await this.employeeModel.findById(id);
    if (!target) throw new NotFoundException();

    if (currentUser.role === Role.SUPER_ADMIN) {
      await this.employeeModel.findByIdAndDelete(id);
      await this.logAction('DELETE', currentUser.userId, id);
      return { message: 'Deleted' };
    }

    if (currentUser.role === Role.MANAGER) {
      if (target.department_id.toString() !== currentUser.departmentId) {
        throw new ForbiddenException();
      }

      if (
        this.roleHierarchy(target.role) >=
        this.roleHierarchy(currentUser.role)
      ) {
        throw new ForbiddenException();
      }

      await this.employeeModel.findByIdAndDelete(id);
      await this.logAction('DELETE', currentUser.userId, id);
      return { message: 'Deleted' };
    }

    throw new ForbiddenException('EMPLOYEE cannot delete');
  }
}