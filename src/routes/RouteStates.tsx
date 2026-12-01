import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";

export function CatalogSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 p-6" role="status" aria-label="Loading catalog">
      <div className="mx-auto flex max-w-6xl animate-pulse flex-col gap-6">
        <div className="h-8 w-48 rounded bg-slate-200" />
        <div className="h-24 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="h-64 rounded-xl bg-slate-200" />
          ))}
        </div>
      </div>
    </div>
  );
}

export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Something went wrong.";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 p-6 text-center">
      <h1 className="text-2xl font-bold text-slate-900">Oops!</h1>
      <p className="text-slate-600">{message}</p>
      <Link to="/" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
        Back to catalog
      </Link>
    </div>
  );
}
