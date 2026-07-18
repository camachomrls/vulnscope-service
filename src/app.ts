import express from 'express';
import cors from 'cors';
import { logger } from './middlewares/logger';
import { errorHandler } from './middlewares/errorHandler';
import cveRoutes from './routes/cveRoutes';
import healthRoutes from './routes/healthRoutes';
import { AppError } from './errors/AppError';

const app = express();

app.use(cors());
app.use(express.json());
app.use(logger);

app.use('/health', healthRoutes);
app.use('/api/v1', cveRoutes);

app.use((req, res, next) => {
  next(new AppError(`Not Found - ${req.originalUrl}`, 404));
});
app.use(errorHandler);

export default app;
