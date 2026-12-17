/** RetailLens catalog contract types shared by the UI and the app's API client. */
export type Retailer = 'walmart' | 'amazon' | 'target';
export type Product = {
  id: string;
  name: string;
  retailer: Retailer;
  brand: string;
  category: string;
  department: string;
  priceCents: number;
  currency: string;
  imageUrl: string;
  productUrl: string | null;
  sourceType: 'synthetic' | 'authorized';
  schemaVersion?: 2;
  sourceAdapter?: 'mock-walmart-opd' | 'mock-amazon-creators' | 'mock-target-proposed';
  sourceContractVersion?: '0.1.0';
  inStock: boolean;
  description?: string;
  color?: string;
  updatedAt?: string;
  provider?: string;
  offerScope?: string;
  sourceCheckedAt?: string;
  sourceExpiresAt?: string;
};
export type Preferences = {
  displayName: string;
  departments: string[];
  interests: string[];
  styles: string[];
  brands: string[];
  colors: string[];
  minPriceCents: number | null;
  maxPriceCents: number | null;
};
export type Profile = { id: string; revision: number; preferences: Preferences };
export const retailerLabel = (retailer: Retailer) =>
  ({ walmart: 'Walmart', amazon: 'Amazon', target: 'Target' })[retailer];
