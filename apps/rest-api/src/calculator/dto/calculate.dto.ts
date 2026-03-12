import { IsNumber } from 'class-validator';

/**
 * Data Transfer Object for the POST /cal endpoint.
 *
 * class-validator decorators are used to validate the incoming request body.
 * NestJS's ValidationPipe (registered in main.ts) automatically runs these
 * checks and returns a 400 Bad Request when validation fails.
 */
export class CalculateDto {
  @IsNumber({}, { message: 'num must be a number' })
  num: number;
}
