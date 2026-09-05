import { NextFunction, Request, Response } from 'express';

type AsyncRouteHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

// جایگزین سبک express-async-handler: خطاهای async را خودکار به errorMiddleware می‌فرستد
// تا کنترلرها نیازی به try/catch تکراری نداشته باشند.
export function asyncHandler(handler: AsyncRouteHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
