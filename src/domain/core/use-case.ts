/**
 * Generic Use Case interface.
 * @template TInput The input Data Transfer Object (DTO).
 * @template TOutput The output Data Transfer Object (DTO).
 */
export interface UseCase<TInput, TOutput> {
  execute(input: TInput): Promise<TOutput> | TOutput;
}
