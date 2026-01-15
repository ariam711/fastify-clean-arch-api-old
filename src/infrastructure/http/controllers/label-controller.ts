import type { CreateLabelDTO, LabelOutputDTO, UpdateLabelDTO } from '@app/dtos/label-dtos.js';
import type { CreateLabelUseCase } from '@app/use-cases/label/create-label.js';
import type { DeleteLabelUseCase } from '@app/use-cases/label/delete-label.js';
import type { GetLabelUseCase } from '@app/use-cases/label/get-label.js';
import type { ListLabelsUseCase } from '@app/use-cases/label/list-labels.js';
import type { UpdateLabelUseCase } from '@app/use-cases/label/update-label.js';
import type { FastifyReply, FastifyRequest } from 'fastify';

/**
 * Controller for handling Label-related HTTP requests.
 * Delegates business logic to the appropriate Use Cases.
 */
export class LabelController {
  constructor(
    private readonly createLabel: CreateLabelUseCase,
    private readonly listLabels: ListLabelsUseCase,
    private readonly getLabel: GetLabelUseCase,
    private readonly updateLabel: UpdateLabelUseCase,
    private readonly deleteLabel: DeleteLabelUseCase,
  ) {}

  /**
   * Creates a new label.
   *
   * @param request - The Fastify request containing the label data in the body.
   * @param reply - The Fastify reply object.
   * @returns The created label with a 201 status code.
   */
  async create(request: FastifyRequest<{ Body: CreateLabelDTO }>, reply: FastifyReply) {
    const label = await this.createLabel.execute(request.body);
    reply.status(201).send({ ...label, createdAt: label.createdAt.toISOString() });
  }

  /**
   * Lists labels with pagination.
   *
   * @param request - The Fastify request containing query parameters for pagination.
   * @returns A paginated list of labels.
   */
  async list(
    request: FastifyRequest<{
      Querystring: {
        limit?: number;
        offset?: number;
      };
    }>,
  ) {
    const { limit, offset } = request.query;
    const result = await this.listLabels.execute({ limit: limit ?? 20, offset: offset ?? 0 });
    return {
      ...result,
      items: result.items.map((item: LabelOutputDTO) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    };
  }

  /**
   * Retrieves a single label by its ID.
   *
   * @param request - The Fastify request containing the label ID in the params.
   * @returns The requested label.
   */
  async get(request: FastifyRequest<{ Params: { id: string } }>) {
    const { id } = request.params;
    const label = await this.getLabel.execute(id);
    return { ...label, createdAt: label.createdAt.toISOString() };
  }

  /**
   * Updates an existing label.
   *
   * @param request - The Fastify request containing the label ID in params and update data in body.
   * @returns The updated label.
   */
  async update(request: FastifyRequest<{ Params: { id: string }; Body: UpdateLabelDTO }>) {
    const { id } = request.params;
    const label = await this.updateLabel.execute(id, request.body);
    return { ...label, createdAt: label.createdAt.toISOString() };
  }

  /**
   * Deletes a label by its ID.
   *
   * @param request - The Fastify request containing the label ID in the params.
   * @param reply - The Fastify reply object.
   * @returns A 204 No Content status.
   */
  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    await this.deleteLabel.execute(id);
    reply.status(204).send(null);
  }
}
