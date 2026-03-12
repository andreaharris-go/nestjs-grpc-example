import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { CalculatorService } from './calculator.service';
import { CalculateDto } from './dto/calculate.dto';

@Controller()
export class CalculatorController {
  constructor(private readonly calculatorService: CalculatorService) {}

  /**
   * POST /cal
   *
   * Receives a JSON body `{ "num": <number> }`, calls the gRPC server to
   * compute the square, and returns `{ "num": <number>, "result": <squared> }`.
   *
   * The ValidationPipe (registered globally in main.ts) validates the DTO
   * before this method is called, so `dto.num` is guaranteed to be a number.
   */
  @Post('cal')
  async calculate(@Body() dto: CalculateDto): Promise<{ num: number; result: number }> {
    try {
      return await this.calculatorService.square(dto.num);
    } catch (err) {
      // Wrap gRPC errors in an HTTP 502 so the caller receives a meaningful
      // status code rather than a raw 500 internal error.
      throw new HttpException(
        `gRPC call failed: ${err?.message ?? 'unknown error'}`,
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
