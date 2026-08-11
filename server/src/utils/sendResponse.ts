import { Response } from 'express';

type TResponseMeta = {
  page: number;
  limit: number;
  total: number;
  totalPage: number;
};

type TSendResponse<T> = {
  statusCode: number;
  success?: boolean;
  message: string;
  data?: T;
  meta?: TResponseMeta;
};

/**
 * Every API response shares one consistent shape:
 * { "success": boolean, "message": string, "meta"?: {...}, "data": ... }
 */
const sendResponse = <T>(res: Response, payload: TSendResponse<T>): void => {
  const body: Record<string, unknown> = {
    success: payload.success ?? true,
    message: payload.message,
    data: payload.data ?? null,
  };
  if (payload.meta) {
    body.meta = payload.meta;
  }
  res.status(payload.statusCode).json(body);
};

export default sendResponse;
