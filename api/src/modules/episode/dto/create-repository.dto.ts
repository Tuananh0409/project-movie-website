import { IsNumber, IsString, IsOptional } from "class-validator";

export class CreateEpisodeDto{
    @IsNumber()
    movie_id: number;

    @IsNumber()
    episode_no: number;

    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsString()
    video_url?: string;

    @IsString()
    @IsOptional()
    video_url_vip?: string;
}