import { ProgressController } from '~/backend/controllers/ProgressController';

export async function GET(request: Request): Promise<Response> {
  const controller = ProgressController.create();
  return controller.handle(request);
}

export async function POST(request: Request): Promise<Response> {
  const controller = ProgressController.create();
  return controller.handle(request);
}

export async function OPTIONS(): Promise<Response> {
  const controller = ProgressController.create();
  return controller.handleOptions();
}
