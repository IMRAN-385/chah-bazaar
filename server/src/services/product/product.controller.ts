import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import pick from '../../utils/pick';
import sendResponse from '../../utils/sendResponse';
import { ProductService, TProductQuery } from './product.service';

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.createProduct(req.body);
  sendResponse(res, {
    statusCode: 201,
    message: 'Product created successfully',
    data: result,
  });
});

const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query as Record<string, string>, [
    'searchTerm',
    'categoryId',
    'status',
    'minPrice',
    'maxPrice',
    'page',
    'limit',
    'sortBy',
    'sortOrder',
  ]);

  const result = await ProductService.getAllProducts(filters as TProductQuery);

  sendResponse(res, {
    statusCode: 200,
    message: 'Products retrieved successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getSingleProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getSingleProduct(req.params.id);
  sendResponse(res, {
    statusCode: 200,
    message: 'Product retrieved successfully',
    data: result,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.updateProduct(req.params.id, req.body);
  sendResponse(res, {
    statusCode: 200,
    message: 'Product updated successfully',
    data: result,
  });
});

const softDeleteProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.softDeleteProduct(req.params.id);
  sendResponse(res, {
    statusCode: 200,
    message: 'Product deleted successfully',
    data: result,
  });
});

export const ProductController = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  softDeleteProduct,
};
