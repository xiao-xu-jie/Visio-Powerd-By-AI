export interface AppSettings {
  model: string;
  baseUrl: string;
  apiKey: string;
}

export interface DiagramState {
  vbaCode: string;
  svgContent: string | null;
  error: string | null;
  isLoading: boolean;
}

export interface GeneratedResponse {
  svg: string;
  vba: string;
}