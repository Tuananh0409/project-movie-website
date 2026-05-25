import { IsInt, Min, Max } from 'class-validator';

export class CreateMovieRatingDto {
  @IsInt()
  @Min(0)
  @Max(10)
  rating: number;
}
