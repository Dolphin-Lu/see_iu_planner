import { Container } from '~/backend/container';
import { withErrorHandler } from '~/backend/infra/http/withErrorHandler';

export const GET = withErrorHandler(async (request) => {
  return Container.get().progressRouter.handle(request);
});

export const POST = withErrorHandler(async (request) => {
  return Container.get().progressRouter.handle(request);
});

export const OPTIONS = withErrorHandler(async (request) => {
  return Container.get().progressRouter.handleOptions(request);
});
