import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  // Create a NestJS microservice that listens for gRPC connections.
  // The proto file defines the service contract that both server and client must follow.
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      // The package name must match the `package` statement in calculator.proto
      package: 'calculator',
      // Path to the proto file — resolved relative to this file at runtime
      protoPath: join(__dirname, '..', '..', '..', 'proto', 'calculator.proto'),
      // The gRPC server will listen on all interfaces on port 3002
      url: '0.0.0.0:3002',
    },
  });

  await app.listen();
  console.log('gRPC server is listening on port 3002');
}

bootstrap();
