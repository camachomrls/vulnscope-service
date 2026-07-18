import { Request, Response, NextFunction } from 'express';
import { NvdService } from '../services/NvdService';
import { sendSuccess } from '../utils/response';

export class CveController {
  private nvdService: NvdService;

  constructor() {
    this.nvdService = new NvdService();
  }

  public getCves = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const queryParams = {
        keyword: req.query.keyword as string,
        cvssV3Severity: req.query.cvssV3Severity as string,
        resultsPerPage: req.query.resultsPerPage ? parseInt(req.query.resultsPerPage as string, 10) : undefined,
        startIndex: req.query.startIndex ? parseInt(req.query.startIndex as string, 10) : undefined,
        pubStartDate: req.query.pubStartDate as string,
        pubEndDate: req.query.pubEndDate as string,
      };

      const filteredParams = Object.fromEntries(Object.entries(queryParams).filter(([_, v]) => v !== undefined));

      const data = await this.nvdService.getCves(filteredParams);
      res.json(sendSuccess(data));
    } catch (error) {
      next(error);
    }
  };

  public getCveById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const data = await this.nvdService.getCveById(id);
      res.json(sendSuccess(data));
    } catch (error) {
      next(error);
    }
  };

  public getStatistics = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await this.nvdService.getStatistics();
      res.json(sendSuccess(stats));
    } catch (error) {
      next(error);
    }
  };

  public getTopProducts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const topProducts = await this.nvdService.getTopProducts();
      res.json(sendSuccess(topProducts));
    } catch (error) {
      next(error);
    }
  };
}
