import { zValidator } from '@hono/zod-validator';
import type { Context } from 'hono';
import type { ZodTypeAny } from 'zod';

const formatValidationError = (result: unknown, c: Context) => {
  const validationResult = result as {
    success: boolean;
    error?: {
      issues?: Array<{
        path: Array<string | number>;
        message: string;
      }>;
    };
  };

  if (!validationResult.success && validationResult.error) {
    const issues =
      validationResult.error.issues?.map(issue => ({
        path: issue.path,
        message: issue.message,
      })) || [];
    return c.json({ error: 'Invalid request', issues }, 400);
  }
  return undefined;
};

export const validateJson = <T extends ZodTypeAny>(schema: T) =>
  zValidator('json', schema, formatValidationError);

export const validateQuery = <T extends ZodTypeAny>(schema: T) =>
  zValidator('query', schema, formatValidationError);

export const validateParam = <T extends ZodTypeAny>(schema: T) =>
  zValidator('param', schema, formatValidationError);

export default { validateJson, validateQuery, validateParam };
