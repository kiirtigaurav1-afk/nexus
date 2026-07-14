import { IsString, IsNumber, IsOptional, Min, IsIn } from "class-validator";

const LOAN_STATUSES = ["PENDING", "APPROVED", "FUNDED", "CLOSED", "REJECTED"] as const;
const DRAW_STATUSES = ["PENDING", "APPROVED", "FUNDED"] as const;

export class CreateLoanDto {
  @IsNumber()
  @Min(1000)
  amount!: number;

  @IsString()
  purpose!: string;

  @IsOptional()
  @IsString()
  borrowerUserId?: string;

  @IsOptional()
  @IsNumber()
  interestRate?: number;

  @IsOptional()
  @IsNumber()
  termMonths?: number;
}

export class UpdateLoanStatusDto {
  @IsIn(LOAN_STATUSES)
  status!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateDrawStatusDto {
  @IsIn(DRAW_STATUSES)
  status!: string;
}