import type { ProductView } from "../types";

const priceFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const categoryTint: Record<string, string> = {
  C1: "from-indigo-100 to-sky-100 text-indigo-600",
  C2: "from-rose-100 to-amber-100 text-rose-600",
};

export function ProductCard({ product }: { product: ProductView }) {
  const tint = categoryTint[product.category.id] ?? "from-slate-100 to-slate-200 text-slate-600";
  const initials = product.brand.name.slice(0, 2).toUpperCase();

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div
        className={`flex aspect-[4/3] items-center justify-center bg-gradient-to-br text-3xl font-bold tracking-wider ${tint}`}
        aria-hidden="true"
      >
        {initials}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap gap-1.5 text-xs">
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{product.subCategory.name}</span>
          <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-indigo-700">{product.brand.name}</span>
        </div>
        <h3 className="font-semibold text-slate-900">{product.name}</h3>
        <p className="mt-auto text-lg font-bold text-slate-900">{priceFormatter.format(product.price)}</p>
      </div>
    </article>
  );
}
