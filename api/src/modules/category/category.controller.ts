import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Controller('category')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Get()
  findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    if (page || limit || search) {
      const pageNum = Math.max(1, parseInt(page || '1', 10) || 1);
      const limitNum = Math.min(100, Math.max(1, parseInt(limit || '20', 10) || 20));
      return this.categoryService.findAllPaginated(
        pageNum,
        limitNum,
        search?.trim() || undefined,
      );
    }
    return this.categoryService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number){
    return this.categoryService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCategoryDto){
    return this.categoryService.create(dto)
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() dto: CreateCategoryDto){
    return this.categoryService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: number){
    return this.categoryService.remove(id);
  }
}
