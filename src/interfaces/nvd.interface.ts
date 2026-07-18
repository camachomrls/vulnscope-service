export interface CveQueryParams {
  keyword?: string;
  cvssV3Severity?: string;
  resultsPerPage?: number;
  startIndex?: number;
  pubStartDate?: string;
  pubEndDate?: string;
}

export interface NvdApiResponse {
  resultsPerPage: number;
  startIndex: number;
  totalResults: number;
  format: string;
  version: string;
  timestamp: string;
  vulnerabilities: Array<{
    cve: CveItem;
  }>;
}

export interface CveItem {
  id: string;
  sourceIdentifier: string;
  published: string;
  lastModified: string;
  vulnStatus: string;
  descriptions: Array<{
    lang: string;
    value: string;
  }>;
  references?: Array<{
    url: string;
    source: string;
  }>;
  metrics?: {
    cvssMetricV31?: Array<{
      cvssData: {
        version: string;
        vectorString: string;
        baseScore: number;
        baseSeverity: string;
      };
    }>;
    cvssMetricV30?: Array<{
      cvssData: {
        version: string;
        vectorString: string;
        baseScore: number;
        baseSeverity: string;
      };
    }>;
  };
  configurations?: Array<{
    nodes: Array<{
      cpeMatch: Array<{
        vulnerable: boolean;
        criteria: string;
        matchCriteriaId: string;
      }>;
    }>;
  }>;
}

export interface StatisticsResponse {
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
  averageCvss: number;
  trendByYear: Array<{
    year: string;
    count: number;
  }>;
}

export interface TopProduct {
  product: string;
  count: number;
}
