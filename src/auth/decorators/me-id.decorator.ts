import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const MeId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): number =>
    context.switchToHttp().getRequest().meId,
);
