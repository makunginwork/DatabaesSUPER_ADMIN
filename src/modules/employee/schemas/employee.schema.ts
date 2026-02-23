// src/modules/employee/schemas/employee.schema.ts

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Role } from 'src/common/enums/role.enum';

export type EmployeeDocument = Employee & Document;

@Schema({ timestamps: true })
export class Employee {

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  salary: number;

  @Prop({ required: true })
  position_name: string;

  @Prop({ type: Types.ObjectId, ref: 'Department', required: true })
  department_id: Types.ObjectId;

  @Prop({ enum: Role, required: true })
  role: Role;
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);