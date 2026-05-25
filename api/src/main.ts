import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express'; // 1. Thêm import này
import { join } from 'path';

async function bootstrap() {
  // 2. Thêm <NestExpressApplication> vào sau hàm create
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const uploadPath = join(process.cwd(), 'uploads');
  console.log('--- THƯ MỤC UPLOAD ĐANG ĐƯỢC SERVE TẠI: ---', uploadPath);

  app.useStaticAssets(uploadPath, {
    prefix: '/uploads/', 
  });

  app.useGlobalPipes(new ValidationPipe({ 
    transform: true,
  }));

  app.enableCors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();