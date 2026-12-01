import { redirect, type LoaderFunctionArgs } from "react-router-dom";
import { fetchCatalog } from "../api";
import type { Brand, Category, ProductView, SubCategory } from "../types";

export type CatalogLoaderData = {
  categories: Category[];
  subCategories: SubCategory[];
  brands: Brand[];
  products: ProductView[];
  selected: {
    category: Category | null;
    subCategory: SubCategory | null;
    brand: Brand | null;
  };
};

export async function catalogLoader({ request }: LoaderFunctionArgs): Promise<CatalogLoaderData> {
  const url = new URL(request.url);
  const params = url.searchParams;
  const catalog = await fetchCatalog(request.signal);

  // Resolve each level only if it is valid for the level above it, so a
  // hand-edited URL like ?category=C1&subcategory=S3 cannot produce a broken state.
  const category = catalog.categories.find((c) => c.id === params.get("category")) ?? null;
  const subCategory =
    (category &&
      catalog.subCategories.find((s) => s.id === params.get("subcategory") && s.categoryId === category.id)) ??
    null;
  const brand =
    (subCategory &&
      catalog.brands.find((b) => b.id === params.get("brand") && b.subCategoryId === subCategory.id)) ??
    null;

  // Normalise the URL when it contains unknown or inconsistent filters.
  const canonical = new URLSearchParams();
  if (category) canonical.set("category", category.id);
  if (subCategory) canonical.set("subcategory", subCategory.id);
  if (brand) canonical.set("brand", brand.id);
  if (canonical.toString() !== params.toString()) {
    const search = canonical.toString();
    throw redirect(search ? `${url.pathname}?${search}` : url.pathname);
  }

  const subCategories = category ? catalog.subCategories.filter((s) => s.categoryId === category.id) : [];
  const brands = subCategory ? catalog.brands.filter((b) => b.subCategoryId === subCategory.id) : [];

  const products: ProductView[] = catalog.products
    .map((product) => {
      const productBrand = catalog.brands.find((b) => b.id === product.brandId)!;
      const productSub = catalog.subCategories.find((s) => s.id === productBrand.subCategoryId)!;
      const productCat = catalog.categories.find((c) => c.id === productSub.categoryId)!;
      return { ...product, brand: productBrand, subCategory: productSub, category: productCat };
    })
    .filter(
      (p) =>
        (!category || p.category.id === category.id) &&
        (!subCategory || p.subCategory.id === subCategory.id) &&
        (!brand || p.brand.id === brand.id),
    );

  return {
    categories: catalog.categories,
    subCategories,
    brands,
    products,
    selected: { category, subCategory, brand },
  };
}
