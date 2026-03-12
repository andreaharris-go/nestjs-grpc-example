import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Enable global validation using class-validator decorators on DTOs.
  // `whitelist: true`  strips any properties not declared in the DTO.
  // `forbidNonWhitelisted` returns a 400 error when extra properties are sent.
  // `transform: true`  automatically converts plain JSON to DTO class instances.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  await app.listen(3001);
  console.log('REST API is running on http://localhost:3001');
}

bootstrap();
