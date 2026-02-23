// create-employee.dto.ts
import { IsString, IsNumber, IsEnum, IsMongoId } from 'class-validator';
import { Role } from 'src/common/enums/role.enum';

export class CreateEmployeeDto {

  @IsString()
  name: string;

  @IsNumber()
  salary: number;

  @IsString()
  position_name: string;

  @IsMongoId()
  department_id: string;

  @IsEnum(Role)
  role: Role;
}