import axios, { AxiosInstance } from 'axios';
import { AppError } from '../errors/AppError';
import {
  CveQueryParams,
  NvdApiResponse,
  StatisticsResponse,
  TopProduct,
} from '../interfaces/nvd.interface';

export class NvdService {
  private apiClient: AxiosInstance;

  constructor() {
    this.apiClient = axios.create({
      baseURL: process.env.NVD_BASE_URL || 'https://services.nvd.nist.gov/rest/json/cves/2.0',
      timeout: 10000,
    });
  }

  public async getCves(params: CveQueryParams): Promise<NvdApiResponse> {
    try {
      const response = await this.apiClient.get<NvdApiResponse>('', { params });
      return response.data;
    } catch (error: any) {
      this.handleError(error);
    }
  }

  public async getCveById(id: string): Promise<NvdApiResponse> {
    try {
      const response = await this.apiClient.get<NvdApiResponse>('', {
        params: { cveId: id },
      });
      if (!response.data.vulnerabilities || response.data.vulnerabilities.length === 0) {
        throw new AppError('CVE not found', 404);
      }
      return response.data;
    } catch (error: any) {
      this.handleError(error);
    }
  }

  public async getStatistics(): Promise<StatisticsResponse> {
    try {
      const data = await this.getCves({ resultsPerPage: 2000 });
      const stats: StatisticsResponse = {
        total: data.totalResults,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
        averageCvss: 0,
        trendByYear: [],
      };

      let totalScore = 0;
      let countWithScore = 0;
      const yearMap = new Map<string, number>();

      data.vulnerabilities.forEach((item) => {
        const cve = item.cve;
        let severity = 'UNKNOWN';
        let score = 0;

        if (cve.metrics?.cvssMetricV31 && cve.metrics.cvssMetricV31.length > 0) {
          severity = cve.metrics.cvssMetricV31[0].cvssData.baseSeverity;
          score = cve.metrics.cvssMetricV31[0].cvssData.baseScore;
        } else if (cve.metrics?.cvssMetricV30 && cve.metrics.cvssMetricV30.length > 0) {
          severity = cve.metrics.cvssMetricV30[0].cvssData.baseSeverity;
          score = cve.metrics.cvssMetricV30[0].cvssData.baseScore;
        }

        severity = severity.toUpperCase();

        if (severity === 'CRITICAL') stats.critical++;
        else if (severity === 'HIGH') stats.high++;
        else if (severity === 'MEDIUM') stats.medium++;
        else if (severity === 'LOW') stats.low++;

        if (score > 0) {
          totalScore += score;
          countWithScore++;
        }

        if (cve.published) {
          const year = new Date(cve.published).getFullYear().toString();
          yearMap.set(year, (yearMap.get(year) || 0) + 1);
        }
      });

      stats.averageCvss = countWithScore > 0 ? Number((totalScore / countWithScore).toFixed(2)) : 0;

      stats.trendByYear = Array.from(yearMap.entries())
        .map(([year, count]) => ({ year, count }))
        .sort((a, b) => a.year.localeCompare(b.year));

      return stats;
    } catch (error: any) {
      this.handleError(error);
    }
  }

  public async getTopProducts(): Promise<TopProduct[]> {
    try {
      const data = await this.getCves({ resultsPerPage: 2000 });
      const productMap = new Map<string, number>();

      data.vulnerabilities.forEach((item) => {
        const cve = item.cve;
        cve.configurations?.forEach((config) => {
          config.nodes.forEach((node) => {
            node.cpeMatch.forEach((match) => {
              if (match.vulnerable) {
                const parts = match.criteria.split(':');
                if (parts.length >= 5) {
                  const product = parts[4];
                  if (product && product !== '*') {
                    productMap.set(product, (productMap.get(product) || 0) + 1);
                  }
                }
              }
            });
          });
        });
      });

      const topProducts: TopProduct[] = Array.from(productMap.entries())
        .map(([product, count]) => ({ product, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      return topProducts;
    } catch (error: any) {
      this.handleError(error);
    }
  }

  private handleError(error: any): never {
    if (error instanceof AppError) {
      throw error;
    }
    if (axios.isAxiosError(error)) {
      const status = error.response?.status || 500;
      const message = error.response?.data?.message || error.message || 'Error communicating with NVD API';
      throw new AppError(message, status);
    }
    throw new AppError('Internal Server Error', 500);
  }
}
