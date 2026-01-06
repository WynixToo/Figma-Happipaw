import { Asset } from '../types/asset';

/**
 * Calculate depreciation using the straight-line method
 * Formula: (Purchase Price - Salvage Value) / Useful Life
 */
export function calculateStraightLineDepreciation(
  purchasePrice: number,
  salvageValue: number,
  usefulLife: number,
  yearsElapsed: number
): number {
  const annualDepreciation = (purchasePrice - salvageValue) / usefulLife;
  const totalDepreciation = annualDepreciation * yearsElapsed;
  const currentValue = purchasePrice - totalDepreciation;
  
  // Ensure value doesn't go below salvage value
  return Math.max(currentValue, salvageValue);
}

/**
 * Calculate years elapsed since purchase date
 */
export function calculateYearsElapsed(purchaseDate: string): number {
  const purchase = new Date(purchaseDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - purchase.getTime());
  const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
  return diffYears;
}

/**
 * Update asset current value based on depreciation
 */
export function updateAssetValue(asset: Asset): Asset {
  const yearsElapsed = calculateYearsElapsed(asset.purchaseDate);
  const currentValue = calculateStraightLineDepreciation(
    asset.purchasePrice,
    asset.salvageValue,
    asset.usefulLife,
    yearsElapsed
  );
  
  return {
    ...asset,
    currentValue: Math.round(currentValue * 100) / 100, // Round to 2 decimal places
  };
}
