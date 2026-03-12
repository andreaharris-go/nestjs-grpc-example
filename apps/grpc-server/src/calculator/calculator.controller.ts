import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';

// These interfaces mirror the message types defined in calculator.proto
interface SquareRequest {
  num: number;
}

interface SquareResponse {
  result: number;
}

@Controller()
export class CalculatorController {
  /**
   * Handles the `Square` RPC method defined in CalculatorService.
   *
   * The @GrpcMethod decorator binds this method to the gRPC service/method
   * identified by the service name ('CalculatorService') and the method name
   * ('Square'), which must match the names in calculator.proto exactly.
   */
  @GrpcMethod('CalculatorService', 'Square')
  square(data: SquareRequest): SquareResponse {
    const result = data.num * data.num;
    console.log(`[gRPC] Square(${data.num}) = ${result}`);
    return { result };
  }
}
