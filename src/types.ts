export type Category = { id: string; name: string };
export type SubCategory = { id: string; categoryId: string; name: string };
export type Brand = { id: string; subCategoryId: string; name: string };
export type Product = { id: string; brandId: string; name: string; price: number };

export type Catalog = {
  categories: Category[];
  subCategories: SubCategory[];
  brands: Brand[];
  products: Product[];
};

/** A product joined with its brand, sub-category and category for display. */
export type ProductView = Product & {
  brand: Brand;
  subCategory: SubCategory;
  category: Category;
};
