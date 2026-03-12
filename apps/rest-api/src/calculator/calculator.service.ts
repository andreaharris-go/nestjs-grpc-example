import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { Observable } from 'rxjs';

// These interfaces describe the gRPC service contract as seen by the client.
// They must match the service and message definitions in calculator.proto.
interface SquareRequest {
  num: number;
}

interface SquareResponse {
  result: number;
}

interface CalculatorGrpcService {
  square(data: SquareRequest): Observable<SquareResponse>;
}

@Injectable()
export class CalculatorService implements OnModuleInit {
  private calculatorGrpcService: CalculatorGrpcService;

  // The injection token 'CALCULATOR_PACKAGE' is registered in CalculatorModule
  // via ClientsModule.  NestJS injects the ClientGrpc proxy here.
  constructor(@Inject('CALCULATOR_PACKAGE') private readonly client: ClientGrpc) {}

  /**
   * Called automatically by NestJS after all modules are initialised.
   * We retrieve the typed gRPC service stub from the client proxy.
   * The string 'CalculatorService' must match the service name in the proto file.
   */
  onModuleInit() {
    this.calculatorGrpcService =
      this.client.getService<CalculatorGrpcService>('CalculatorService');
  }

  /**
   * Sends a Square RPC call to the grpc-server and returns a Promise that
   * resolves to the response payload.
   */
  async square(num: number): Promise<{ num: number; result: number }> {
    // The gRPC stub returns an Observable; we convert it to a Promise for
    // idiomatic async/await usage in the controller.
    const response = await new Promise<SquareResponse>((resolve, reject) => {
      this.calculatorGrpcService.square({ num }).subscribe({
        next: (data) => resolve(data),
        error: (err) => reject(err),
      });
    });

    return { num, result: response.result };
  }
}
