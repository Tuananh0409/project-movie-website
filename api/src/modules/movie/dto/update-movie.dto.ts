import { IsArray, IsDateString, IsNumber, IsOptional, IsString } from "class-validator";

export class UpdateMovieDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsDateString()
  @IsOptional()
  release_date?: string; // lưu ý: kiểu string để nhận ISO 8601

  @IsString()
  @IsOptional()
  type?: string;

  @IsString()
  @IsOptional()
  status?: string;

  @IsString()
  @IsOptional()
  studio?: string;

  @IsNumber()
  @IsOptional()
  rating?: number;

  @IsString()
  @IsOptional()
  img_url?: string;

  @IsString()
  @IsOptional()
  duration?: string;

  @IsString()
  @IsOptional()
  quality?: string;

  @IsOptional()
  @IsArray()
  categoryIds?: number[];
}
