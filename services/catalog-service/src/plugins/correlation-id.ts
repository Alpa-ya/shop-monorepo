import type { FastifyInstance } from 'fastify';

/**
 * Fastify reads `x-correlation-id` from the request (see requestIdHeader in app.ts) or generates
 * one. This hook echoes it back so callers and logs can be matched up.
 */
export function registerCorrelationId(app: FastifyInstance): void {
  app.addHook('onSend', async (request, reply) => {
    reply.header('x-correlation-id', request.id);
  });
}
