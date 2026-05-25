import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/entities/category.entity';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoryService {
    constructor(@InjectRepository(Category) private readonly categoryRepository: Repository<Category>){}

    create(dto: CreateCategoryDto){
        const category = this.categoryRepository.create(dto);
        return this.categoryRepository.save(category)
    }

    findAll(){
        return this.categoryRepository.find();
    }

    async findAllPaginated(page = 1, limit = 20, search?: string) {
        const safePage = Math.max(1, page);
        const safeLimit = Math.min(100, Math.max(1, limit));
        const offset = (safePage - 1) * safeLimit;

        const qb = this.categoryRepository
            .createQueryBuilder('category')
            .orderBy('category.name', 'ASC');

        if (search?.trim()) {
            const keyword = `%${search.trim()}%`;
            qb.where('category.name LIKE :keyword OR category.slug LIKE :keyword', {
                keyword,
            });
        }

        const [data, total] = await qb.skip(offset).take(safeLimit).getManyAndCount();

        return {
            data,
            pagination: {
                page: safePage,
                limit: safeLimit,
                total,
                totalPages: Math.max(1, Math.ceil(total / safeLimit)),
            },
        };
    }

    findOne(id: number){
        return this.categoryRepository.findOne({
            where: {id}
        })
    }

    async update(id: number, dto: CreateCategoryDto){
        await this.categoryRepository.update(id, dto);
        return this.categoryRepository.findOne({
            where: {id}
        })
    }

    async remove(id: number){
        await this.categoryRepository.delete(id);
        return {
            message: "Delete successfully"
        }
    }
}
