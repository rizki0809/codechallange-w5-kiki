import { Link } from "react-router-dom";
import type { Brand, Category, SubCategory } from "../types";

type BreadcrumbProps = {
  category: Category | null;
  subCategory: SubCategory | null;
  brand: Brand | null;
};

type Crumb = { label: string; to: string };

export function Breadcrumb({ category, subCategory, brand }: BreadcrumbProps) {
  const crumbs: Crumb[] = [{ label: "All Products", to: "/" }];
  const params = new URLSearchParams();

  if (category) {
    params.set("category", category.id);
    crumbs.push({ label: category.name, to: `/?${params}` });
  }
  if (subCategory) {
    params.set("subcategory", subCategory.id);
    crumbs.push({ label: subCategory.name, to: `/?${params}` });
  }
  if (brand) {
    params.set("brand", brand.id);
    crumbs.push({ label: brand.name, to: `/?${params}` });
  }

  return (
    <nav className="product-breadcrumb" aria-label="breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li key={crumb.to} className="flex items-center gap-1.5">
              {isLast ? (
                <span aria-current="page" className="font-semibold text-slate-900">
                  {crumb.label}
                </span>
              ) : (
                <>
                  <Link to={crumb.to} className="transition hover:text-indigo-600 hover:underline">
                    {crumb.label}
                  </Link>
                  <span aria-hidden="true" className="text-slate-300">
                    /
                  </span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
