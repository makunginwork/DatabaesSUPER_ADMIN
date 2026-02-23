// src/modules/audit/schemas/audit-log.schema.ts

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AuditLogDocument = AuditLog & Document;

@Schema({ timestamps: true })
export class AuditLog {

  @Prop({ required: true })
  action: string; // CREATE / UPDATE / DELETE

  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true })
  performedBy: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Employee', required: true })
  targetEmployee: Types.ObjectId;

  @Prop()
  description: string;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);