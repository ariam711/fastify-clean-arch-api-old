import type { FastifyReply, FastifyRequest } from 'fastify';
import type { CreateLabelDTO, UpdateLabelDTO } from '../../../application/dtos/label-dtos.js';
import type { CreateLabelUseCase } from '../../../application/use-cases/label/create-label.js';
import type { DeleteLabelUseCase } from '../../../application/use-cases/label/delete-label.js';
import type { GetLabelUseCase } from '../../../application/use-cases/label/get-label.js';
import type { ListLabelsUseCase } from '../../../application/use-cases/label/list-labels.js';
import type { UpdateLabelUseCase } from '../../../application/use-cases/label/update-label.js';

export class LabelController {
  constructor(
    private readonly createLabel: CreateLabelUseCase,
    private readonly listLabels: ListLabelsUseCase,
    private readonly getLabel: GetLabelUseCase,
    private readonly updateLabel: UpdateLabelUseCase,
    private readonly deleteLabel: DeleteLabelUseCase,
  ) {}

  async create(request: FastifyRequest<{ Body: CreateLabelDTO }>, reply: FastifyReply) {
    const label = await this.createLabel.execute(request.body);
    reply.status(201).send({ ...label, createdAt: label.createdAt.toISOString() });
  }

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
      items: result.items.map((item) => ({ ...item, createdAt: item.createdAt.toISOString() })),
    };
  }

  async get(request: FastifyRequest<{ Params: { id: string } }>) {
    const { id } = request.params;
    const label = await this.getLabel.execute(id);
    return { ...label, createdAt: label.createdAt.toISOString() };
  }

  async update(request: FastifyRequest<{ Params: { id: string }; Body: UpdateLabelDTO }>) {
    const { id } = request.params;
    const label = await this.updateLabel.execute(id, request.body);
    return { ...label, createdAt: label.createdAt.toISOString() };
  }

  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const { id } = request.params;
    await this.deleteLabel.execute(id);
    reply.status(204).send(null);
  }
}
