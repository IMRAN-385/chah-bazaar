import { Request, Response } from 'express';

/** 404 handler for routes that do not exist. */
const notFound = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: 'API not found',
    error: {
      path: req.originalUrl,
      message: 'Your requested route does not exist on this server',
    },
  });
};

export default notFound;
