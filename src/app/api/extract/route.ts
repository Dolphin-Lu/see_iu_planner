import { Container } from '~/backend/container';
import { withErrorHandler } from '~/backend/infra/http/withErrorHandler';

export const maxDuration = 60;

export const GET = withErrorHandler(async (request) => {
  return Container.get().extractController.handle(request);
});

export const POST = withErrorHandler(async (request) => {
  return Container.get().extractController.handle(request);
});

export const OPTIONS = withErrorHandler(async (request) => {
  return Container.get().extractController.handleOptions(request);
});
