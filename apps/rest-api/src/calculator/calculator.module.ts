import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { join } from 'path';
import { CalculatorController } from './calculator.controller';
import { CalculatorService } from './calculator.service';

@Module({
  imports: [
    /**
     * ClientsModule.register() creates a named gRPC client that can be injected
     * anywhere in this module using the token 'CALCULATOR_PACKAGE'.
     *
     * Important: the `package`, `protoPath`, and service names must all match
     * the definitions in calculator.proto and the grpc-server configuration.
     */
    ClientsModule.register([
      {
        name: 'CALCULATOR_PACKAGE',
        transport: Transport.GRPC,
        options: {
          package: 'calculator',
          protoPath: join(__dirname, '..', '..', '..', '..', 'proto', 'calculator.proto'),
          url: 'localhost:3002',
        },
      },
    ]),
  ],
  controllers: [CalculatorController],
  providers: [CalculatorService],
})
export class CalculatorModule {}
