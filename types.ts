export interface Product {
  id?: number;
  name: string;
  category: 'Mobile' | 'Case' | 'Accessory' | 'Other';
  quantity: number;
  purchasePrice: number;
  sellingPrice: number;
  location: string;
  lowStockLimit: number;
  lastUpdated: Date;
}

export interface Sale {
  id?: number;
  productId: number;
  productName: string;
  quantity: number;
  sellingPrice: number;
  totalAmount: number;
  profit: number;
  date: Date;
}

export interface Purchase {
  id?: number;
  productId: number;
  productName: string;
  quantity: number;
  purchasePrice: number;
  totalCost: number;
  paymentMode: 'Cash' | 'Online' | 'Credit';
  date: Date;
}

export interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  todaySales: number;
  totalProfit: number;
  lowStockCount: number;
}
