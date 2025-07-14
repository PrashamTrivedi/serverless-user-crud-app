import { APIResponse } from '../types';

const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export const createResponse = <T>(
  statusCode: number,
  body: T,
  headers: Record<string, string> = {}
): APIResponse<T> => ({
  statusCode,
  headers: { ...CORS_HEADERS, ...headers },
  body: JSON.stringify(body),
});

export const successResponse = <T>(data: T) => createResponse(200, { success: true, data });

export const errorResponse = (message: string, statusCode = 400) =>
  createResponse(statusCode, { success: false, error: message });

export const notFoundResponse = (message = 'Resource not found') =>
  createResponse(404, { success: false, error: message });

export const unauthorizedResponse = (message = 'Unauthorized') =>
  createResponse(401, { success: false, error: message });