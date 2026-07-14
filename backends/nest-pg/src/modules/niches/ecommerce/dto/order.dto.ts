import { IsString, IsNumber, IsOptional, IsArray, ValidateNested, IsPositive, Min } from "class-validator";
import { Type } from "class-transformer";

export class OrderItemDto {
  @IsString()  productId!: string;
  @IsString()  name!: string;
  @IsNumber()  @Min(1) qty!: number;
  @IsNumber()  @IsPositive() price!: number;
}

export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @IsOptional() @IsString() shippingLine1?:   string;
  @IsOptional() @IsString() shippingCity?:    string;
  @IsOptional() @IsString() shippingState?:   string;
  @IsOptional() @IsString() shippingZip?:     string;
  @IsOptional() @IsString() shippingCountry?: string;
  @IsOptional() @IsString() notes?:           string;
  @IsOptional() @IsString() vendorId?:        string;
}

export class UpdateOrderStatusDto {
  @IsString()            status!: string;
  @IsOptional() @IsString() trackingNumber?: string;
  @IsOptional() @IsString() notes?: string;
}
