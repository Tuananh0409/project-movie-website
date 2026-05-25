import { IsArray, IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { Transform } from "class-transformer";

export class CreateMovieDto {
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsNotEmpty() description!: string;
  @IsDateString() @IsNotEmpty() release_date!: string;
  @IsString() @IsOptional() type?: string;
  @IsString() @IsOptional() status?: string;
  @IsString() @IsOptional() studio?: string;
  @Transform(({ value }) => value ? parseFloat(value) : undefined)
  @IsNumber() @IsOptional() rating?: number;
  @IsString() @IsOptional() img_url?: string;
  @IsString() @IsOptional() duration?: string;
  @IsString() @IsOptional() quality?: string;
  @IsString() @IsOptional() original_title?: string;

  @IsOptional()
  @IsArray()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value);
      } catch {
        return value.split(',').map((id: string) => parseInt(id, 10)).filter((id: number) => !isNaN(id));
      }
    }
    return value;
  })
  categoryIds?: number[];
}