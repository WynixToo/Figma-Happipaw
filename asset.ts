export interface Asset {
  id: string;
  name: string;
  category: string;
  purchaseDate: string;
  purchasePrice: number;
  usefulLife: number; // in years
  salvageValue: number;
  currentValue: number;
  status: 'active' | 'disposed' | 'maintenance';
  qrCode?: string; // QR code data URL
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: 'asset_added' | 'asset_updated' | 'asset_disposed' | 'depreciation_calculated';
  assetId?: string;
  assetName?: string;
  details: string;
  previousValue?: number;
  newValue?: number;
}