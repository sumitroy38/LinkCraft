export interface ShortenedLink {
  id: string;
  originalUrl: string;
  shortUrl: string;
  qrCodeData: string;
  createdAt: number;
  title?: string;
  description?: string;
}

export interface LinkAnalysis {
  title: string;
  description: string;
  safetyScore: number;
  tags: string[];
}