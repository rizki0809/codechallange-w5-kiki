import { useLoaderData, useNavigation, useSearchParams } from "react-router-dom";
import { Breadcrumb } from "../components/Breadcrumb";
import { FilterSelect } from "../components/FilterSelect";
import { ProductCard } from "../components/ProductCard";
import type { CatalogLoaderData } from "./catalog-loader";

export function CatalogPage() {
  const { categories, subCategories, brands, products, selected } = useLoaderData() as CatalogLoaderData;
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const isLoading = navigation.state === "loading";

  // While the loader runs, show the value the user just picked instead of the stale one.
  const pendingParams = navigation.location ? new URLSearchParams(navigation.location.search) : searchParams;
  const categoryValue = pendingParams.get("category") ?? "";
  const subCategoryValue = pendingParams.get("subcategory") ?? "";
  const brandValue = pendingParams.get("brand") ?? "";

  // A child select is only enabled once the loader has delivered options for its parent.
  const subCategoryDisabled = !categoryValue || categoryValue !== selected.category?.id;
  const brandDisabled = subCategoryDisabled || !subCategoryValue || subCategoryValue !== selected.subCategory?.id;

  const hasFilters = Boolean(categoryValue);

  // Changing a parent always clears its children so the cascade stays consistent.
  const handleCategoryChange = (category: string) => {
    setSearchParams(category ? { category } : {});
  };

  const handleSubCategoryChange = (subcategory: string) => {
    setSearchParams(subcategory ? { category: categoryValue, subcategory } : { category: categoryValue });
  };

  const handleBrandChange = (brand: string) => {
    const next: Record<string, string> = { category: categoryValue, subcategory: subCategoryValue };
    if (brand) next.brand = brand;
    setSearchParams(next);
  };

  const handleReset = () => {
    setSearchParams({});
  };

  const heading = selected.brand?.name ?? selected.subCategory?.name ?? selected.category?.name ?? "All Products";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Product Catalog</h1>
          {isLoading && (
            <span role="status" className="flex items-center gap-2 text-sm text-slate-500">
              <span className="size-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600" />
              Loading…
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6">
        <form
          role="search"
          aria-label="Product filters"
          onSubmit={(e) => e.preventDefault()}
          className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
        >
          <FilterSelect
            id="filter-category"
            name="category"
            label="Main Category"
            placeholder="Select category"
            options={categories}
            value={categoryValue}
            onChange={handleCategoryChange}
          />
          <FilterSelect
            id="filter-subcategory"
            name="subcategory"
            label="Sub-Category"
            placeholder="Select sub-category"
            options={subCategoryDisabled ? [] : subCategories}
            value={subCategoryValue}
            disabled={subCategoryDisabled}
            onChange={handleSubCategoryChange}
          />
          <FilterSelect
            id="filter-brand"
            name="brand"
            label="Brand"
            placeholder="Select brand"
            options={brandDisabled ? [] : brands}
            value={brandValue}
            disabled={brandDisabled}
            onChange={handleBrandChange}
          />
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none disabled:opacity-50 data-[active=true]:border-indigo-600 data-[active=true]:bg-indigo-600 data-[active=true]:text-white data-[active=true]:hover:bg-indigo-700"
            data-active={hasFilters}
          >
            Reset Filter
          </button>
        </form>

        <Breadcrumb category={selected.category} subCategory={selected.subCategory} brand={selected.brand} />

        <section
          aria-labelledby="product-list-heading"
          aria-busy={isLoading}
          className={`flex flex-col gap-4 transition-opacity ${isLoading ? "opacity-60" : "opacity-100"}`}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="product-list-heading" className="text-lg font-semibold">
              {heading}
            </h2>
            <p className="text-sm text-slate-500">
              {products.length} {products.length === 1 ? "product" : "products"}
            </p>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              No products match these filters.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
