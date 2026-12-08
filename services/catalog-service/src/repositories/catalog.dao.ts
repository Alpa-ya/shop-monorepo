import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Category, Product } from '@shop/contracts';

export interface CatalogDaoConfig {
  dataFile: string;
}

interface CatalogFile {
  categories: Category[];
  products: Product[];
}

/** Loads the catalog JSON once at startup. Swap for a real database later. */
export class CatalogDao {
  private readonly categories: Category[];

  private readonly products: Product[];

  constructor(config: CatalogDaoConfig) {
    const path = resolve(process.cwd(), config.dataFile);
    const data = JSON.parse(readFileSync(path, 'utf8')) as CatalogFile;
    this.categories = data.categories;
    this.products = data.products;
  }

  public findCategories(): Category[] {
    return this.categories;
  }

  public findProducts(): Product[] {
    return this.products;
  }
}
