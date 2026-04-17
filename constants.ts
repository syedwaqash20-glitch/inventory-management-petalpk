
import { UnitCosts, InventoryItem } from './types';

export const DEFAULT_COSTS: UnitCosts = {
  pot: 120,
  plant: 250,
  box: 45,
  packagingMaterial: 20,
  sticker: 5,
  advertising: 150,
  shipping: 200,
  usdRate: 280 // Default PKR/USD rate
};

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: 'p1', name: 'Red Self-Watering Pot', type: 'pot', color: 'Red', stock: 100, sku: 'POT-RED', cost: 120, reorderThreshold: 20, targetStock: 150 },
  { id: 'p2', name: 'Blue Self-Watering Pot', type: 'pot', color: 'Blue', stock: 100, sku: 'POT-BLUE', cost: 120, reorderThreshold: 20, targetStock: 150 },
  { id: 'p3', name: 'Green Self-Watering Pot', type: 'pot', color: 'Green', stock: 100, sku: 'POT-GREEN', cost: 120, reorderThreshold: 20, targetStock: 150 },
  { id: 'pl1', name: 'Peace Lily', type: 'plant', stock: 50, sku: 'PLANT-PEACE-LILY', cost: 250, reorderThreshold: 10, targetStock: 60 },
  { id: 'pl2', name: 'Snake Plant', type: 'plant', stock: 40, sku: 'PLANT-SNAKE', cost: 280, reorderThreshold: 10, targetStock: 50 },
  { id: 'pl3', name: 'Spider Plant', type: 'plant', stock: 60, sku: 'PLANT-SPIDER', cost: 210, reorderThreshold: 15, targetStock: 80 }
];

export const APP_THEME = {
  primary: '#16a34a',
  secondary: '#f8fafc',
  accent: '#f59e0b'
};
