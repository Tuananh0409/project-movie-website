import { IsNotEmpty, IsNumber, IsString, IsOptional } from "class-validator";

export class CreateEpisodeDto{
    @IsNumber()
    movie_id: number;

    @IsNumber()
    episode_no: number;

    @IsString()
    title: string;

    @IsString()
    @IsNotEmpty()
    video_url: string;

    @IsString()
    @IsOptional()
    video_url_vip?: string;
}