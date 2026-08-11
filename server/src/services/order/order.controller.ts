import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import pick from '../../utils/pick';
import sendResponse from '../../utils/sendResponse';
import { OrderService, TOrderQuery } from './order.service';

const createOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.createOrder(req.user!.id, req.body);
  sendResponse(res, {
    statusCode: 201,
    message: 'Order placed successfully',
    data: result,
  });
});

const getAllOrders = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query as Record<string, string>, [
    'status',
    'userId',
    'page',
    'limit',
    'sortBy',
    'sortOrder',
  ]);

  const result = await OrderService.getAllOrders(filters as TOrderQuery, req.user!);

  sendResponse(res, {
    statusCode: 200,
    message: 'Orders retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.getSingleOrder(req.params.id, req.user!);
  sendResponse(res, {
    statusCode: 200,
    message: 'Order retrieved successfully',
    data: result,
  });
});

const updateOrderStatus = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.updateOrderStatus(req.params.id, req.body);
  sendResponse(res, {
    statusCode: 200,
    message: 'Order status updated successfully',
    data: result,
  });
});

const softDeleteOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.softDeleteOrder(req.params.id, req.user!);
  sendResponse(res, {
    statusCode: 200,
    message: 'Order deleted successfully',
    data: result,
  });
});

export const OrderController = {
  createOrder,
  getAllOrders,
  getSingleOrder,
  updateOrderStatus,
  softDeleteOrder,
};
