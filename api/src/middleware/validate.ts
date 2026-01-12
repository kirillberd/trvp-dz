import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";
import { ApiError } from "../utils/apiError";

export function validate(schema: ZodSchema) {
    return (req: Request, _res: Response, next: NextFunction) => {
        const result = schema.safeParse({
            params: req.params,
            query: req.query,
            body: req.body
        });

        if (!result.success) {
            return next(
                new ApiError(400, "VALIDATION_ERROR", "Некорректные входные данные.", result.error.flatten())
            );
        }

        (req as any).validated = result.data;
        next();
    };
}
