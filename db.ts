import Dexie, { Table } from 'dexie';
import { Product, Sale, Purchase } from './types';

// Define the database shape extending Dexie
type RomosDatabase = Dexie & {
  products: Table<Product>;
  sales: Table<Sale>;
  purchases: Table<Purchase>;
};

// Initialize Dexie and cast to our defined type to ensure TypeScript recognizes Dexie methods
const db = new Dexie('RomosDB') as RomosDatabase;

// Define schema version and stores
db.version(1).stores({
  products: '++id, name, category, quantity, lowStockLimit',
  sales: '++id, productId, date',
  purchases: '++id, productId, date'
});

// Seed initial data if empty
db.on('populate', () => {
  db.products.bulkAdd([
    {
      name: 'iPhone 13 Pro',
      category: 'Mobile',
      quantity: 5,
      purchasePrice: 900,
      sellingPrice: 1100,
      location: 'Rack A1',
      lowStockLimit: 2,
      lastUpdated: new Date()
    },
    {
      name: 'Samsung S23 Ultra',
      category: 'Mobile',
      quantity: 3,
      purchasePrice: 850,
      sellingPrice: 1200,
      location: 'Rack A2',
      lowStockLimit: 2,
      lastUpdated: new Date()
    },
    {
      name: 'Clear Case iPhone 13',
      category: 'Case',
      quantity: 20,
      purchasePrice: 2,
      sellingPrice: 15,
      location: 'Shelf B1',
      lowStockLimit: 10,
      lastUpdated: new Date()
    }
  ]);
});

export { db };
