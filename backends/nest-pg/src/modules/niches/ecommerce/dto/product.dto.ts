import { IsString, IsNumber, IsOptional, IsPositive, Min } from "class-validator";

export class CreateProductDto {
  @IsString()  name!: string;
  @IsOptional() @IsString()  description?: string;
  @IsOptional() @IsString()  sku?: string;
  @IsNumber()  @IsPositive() price!: number;
  @IsOptional() @IsNumber()  comparePrice?: number;
  @IsOptional() @IsNumber()  @Min(0) stock?: number;
  @IsOptional() @IsString()  category?: string;
}

export class UpdateProductStatusDto {
  @IsString() status!: string;
}
