
export interface UnitCosts {
  pot: number;
  plant: number;
  box: number;
  packagingMaterial: number;
  sticker: number;
  advertising: number;
  shipping: number;
  usdRate: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  type: 'pot' | 'plant' | 'bundle';
  color?: string;
  stock: number;
  sku: string;
  cost: number;
  reorderThreshold: number;
  targetStock: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  customer: string;
  lineItems: OrderLineItem[];
  totalRevenue: number;
  totalCost: number;
  netProfit: number;
  status: string;
  notes?: string;
}

export interface OrderLineItem {
  name: string;
  sku: string;
  quantity: number;
  price: number;
  calculatedCost: number;
}

export interface DashboardStats {
  totalRevenue: number;
  totalProfit: number;
  orderCount: number;
  topPlants: { name: string; count: number }[];
  totalAdSpend: number;
  avgOrderValue: number;
}

export interface Campaign {
  id: string;
  name: string;
  spend: number;
  impressions: number;
  clicks: number;
  purchases: number;
  date: string;
}

export interface Partner {
  id: string;
  name: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  partnerId: string;
  category: string;
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  FINANCE = 'FINANCE',
  ORDERS = 'ORDERS',
  INVENTORY = 'INVENTORY',
  RESTOCK = 'RESTOCK',
  CAMPAIGNS = 'CAMPAIGNS',
  SETTINGS = 'SETTINGS',
  AI_INSIGHTS = 'AI_INSIGHTS'
}

export enum FinanceSubView {
  OVERVIEW = 'OVERVIEW',
  EQUITY = 'EQUITY',
  TRANSACTIONS = 'TRANSACTIONS',
  PL_STATEMENT = 'PL_STATEMENT'
}
