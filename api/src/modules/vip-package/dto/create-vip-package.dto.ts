import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateVipPackageDto {
  @IsString()
  @IsNotEmpty({ message: 'Tên gói không được trống' })
  @MaxLength(100)
  name: string;

  @IsInt()
  @Min(1, { message: 'Số ngày tối thiểu là 1' })
  @Max(36500, { message: 'Số ngày tối đa là 36500 (100 năm)' })
  days: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0, { message: 'Giá không được âm' })
  price: number;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  savings_label?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsInt()
  sort_order?: number;
}
