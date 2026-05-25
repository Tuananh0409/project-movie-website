import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from '../../entities/comment.entity';
import { User } from '../../entities/user.entity';
import { Movie } from '../../entities/movie.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentRepo: Repository<Comment>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,

    @InjectRepository(Movie)
    private readonly movieRepo: Repository<Movie>,
  ) {}

  async findAll(): Promise<any[]> {
    const comments = await this.commentRepo.find({
      relations: ['user', 'movie'],
      where: { is_deleted: false },
      order: { created_at: 'DESC' }
    });

    return comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      created_at: comment.created_at,
      update_at: comment.update_at,
      edited: comment.edited,
      user: { id: comment.user.id, username: comment.user.username },
      movie: { id: comment.movie.id, title: comment.movie.title },
    }));
  }

  async findDeleted(): Promise<any[]> {
    const comments = await this.commentRepo.find({
      relations: ['user', 'movie'],
      where: { is_deleted: true },
      order: { deleted_at: 'DESC' }
    });

    return comments.map((comment) => ({
      id: comment.id,
      content: comment.content,
      created_at: comment.created_at,
      update_at: comment.update_at,
      edited: comment.edited,
      is_deleted: comment.is_deleted,
      deleted_at: comment.deleted_at,
      user: { id: comment.user.id, username: comment.user.username },
      movie: { id: comment.movie.id, title: comment.movie.title },
    }));
  }

  async findOne(id: number): Promise<any> {
    const comment = await this.commentRepo.findOne({
      where: { id },
      relations: ['user', 'movie'],
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    return {
      id: comment.id,
      content: comment.content,
      created_at: comment.created_at,
      update_at: comment.update_at,
      edited: comment.edited,
      user: { id: comment.user.id, username: comment.user.username },
      movie: { id: comment.movie.id, title: comment.movie.title },
    };
  }
  
  async create(data: CreateCommentDto, userId: number): Promise<any> {
    const user = await this.userRepo.findOne({ where: { id: userId  } });
    const movie = await this.movieRepo.findOne({ where: { id: data.movie_id } });

    if (!user) throw new NotFoundException('User not found');
    if (!movie) throw new NotFoundException('Movie not found');

    const comment = this.commentRepo.create({
      content: data.content,
      created_at: new Date(),
      user,
      movie,
    });

    const saved = await this.commentRepo.save(comment);

    return {
      id: saved.id,
      content: saved.content,
      created_at: saved.created_at,
      user: { id: user.id, username: user.username },
      movie: { id: movie.id, title: movie.title },
    };
  }

  async delete(id: number, userId: number) {
  const comment = await this.commentRepo.findOne({
    where: { id },
    relations: ['user'],
  });

  if (!comment) {
    throw new NotFoundException('Comment not found');
  }

  // Lấy thông tin user để kiểm tra role
  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) {
    throw new NotFoundException('User not found');
  }

  // Cho phép xóa nếu là chủ comment hoặc là admin
  if (comment.user.id !== userId && user.role !== 'admin') {
    throw new ForbiddenException('Not allowed to delete this comment');
  }

  // Soft delete
  comment.is_deleted = true;
  comment.deleted_at = new Date();
  await this.commentRepo.save(comment);
  return { message: 'Comment deleted successfully' };
  }

  async permanentDelete(id: number, userId: number) {
  const comment = await this.commentRepo.findOne({
    where: { id },
    relations: ['user'],
  });

  if (!comment) {
    throw new NotFoundException('Comment not found');
  }

  // Lấy thông tin user để kiểm tra role
  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) {
    throw new NotFoundException('User not found');
  }

  // Chỉ admin mới được xóa vĩnh viễn
  if (user.role !== 'admin') {
    throw new ForbiddenException('Only admin can permanently delete comments');
  }

  await this.commentRepo.delete(id);
  return { message: 'Comment permanently deleted' };
  }
  

  // comment.service.ts
async update(id: number, userId: number, updateDto: UpdateCommentDto) {
  const comment = await this.commentRepo.findOne({
    where: { id },
    relations: ["user"],
  });

  if (!comment) {
    throw new NotFoundException("Comment not found");
  }

  // Lấy thông tin user để kiểm tra role
  const user = await this.userRepo.findOne({ where: { id: userId } });
  if (!user) {
    throw new NotFoundException("User not found");
  }

  // Cho phép cập nhật nếu là chủ comment hoặc là admin
  if (comment.user.id !== userId && user.role !== 'admin') {
    throw new ForbiddenException("You can only edit your own comment");
  }

  comment.content = updateDto.content;
  comment.update_at = new Date()
  comment.edited = true;
  return this.commentRepo.save(comment);
}


}
