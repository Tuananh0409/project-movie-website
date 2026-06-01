import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { FollowService } from './follow.service';
import { CreateFollowDto } from './dto/create-follow.dto';

@Controller('follow')
export class FollowController {
  constructor(private readonly followService: FollowService) {}
  
  @Get(':idUser')
  async getFollowByUser(@Param('idUser') idUser: number) {
    const items = await this.followService.getFollowByUser(Number(idUser));
    return { success: true, items };
  }

  @Post('toggle')
  async toggleFollow(@Body() createFollowDto: CreateFollowDto) {
    return this.followService.toggleFollowMovie(createFollowDto);
  }

  
}
