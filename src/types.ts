/**
 * Types for Preenchendo AI
 */

export type FieldType =
  | 'Texto'
  | 'CPF'
  | 'RG'
  | 'CNPJ'
  | 'CEP'
  | 'Telefone'
  | 'Celular'
  | 'E-mail'
  | 'Data'
  | 'Hora'
  | 'Cidade'
  | 'Estado'
  | 'País'
  | 'Valor monetário'
  | 'Número'
  | 'Placa'
  | 'Chassi'
  | 'Assinatura'
  | 'Upload de imagem'
  | 'Checkbox'
  | 'Lista suspensa';

export type TextAlignment = 'left' | 'center' | 'right';

export interface BoundingBox {
  /** Percent from left (0 to 100) */
  x: number;
  /** Percent from top (0 to 100) */
  y: number;
  /** Percent width (0 to 100) */
  width: number;
  /** Percent height (0 to 100) */
  height: number;
}

export interface DetectedField {
  id: string;
  pageNumber: number; // 1-indexed
  label: string;
  type: FieldType;
  value: string;
  box: BoundingBox;
  fontSize?: number; // default 10-12
  fontFamily?: 'Helvetica' | 'Times' | 'Courier' | 'Arial';
  align?: TextAlignment;
  color?: string; // hex color e.g. #000000
  required?: boolean;
  options?: string[]; // For 'Lista suspensa'
  confidence?: number; // 0 to 1
  isCustom?: boolean; // User created manually
}

export interface PageMetadata {
  pageNumber: number;
  originalWidth: number;
  originalHeight: number;
  aspectRatio: number;
  dataUrl?: string; // Rendered image data url for analysis
}

export interface DocumentHistoryItem {
  id: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  pageCount: number;
  fields: DetectedField[];
  pdfDataUrl?: string; // Base64 PDF data
  previewThumbnail?: string;
  user?: string;
}

export interface AutoFillResponse {
  filledFields: { id: string; value: string; fieldName: string }[];
  summary: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  storageBucket: string;
  enabled: boolean;
}
