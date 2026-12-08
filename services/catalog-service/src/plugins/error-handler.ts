import type { FastifyInstance } from 'fastify';
import { AppError } from '../utils/errors';

export function registerErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler((err: Error & { statusCode?: number }, request, reply) => {
    if (err instanceof AppError) {
      return reply
        .status(err.status)
        .send({ code: err.code, message: err.message, details: err.details });
    }
    const status = err.statusCode ?? 500;
    if (status >= 500) request.log.error({ err }, 'Unhandled error');
    return reply.status(status).send({
      code: status >= 500 ? 'INTERNAL_SERVER_ERROR' : 'BAD_REQUEST',
      message: status >= 500 ? 'Internal Server Error' : err.message,
    });
  });

  app.setNotFoundHandler((_request, reply) =>
    reply.status(404).send({ code: 'NOT_FOUND', message: 'Route not found' }),
  );
}
