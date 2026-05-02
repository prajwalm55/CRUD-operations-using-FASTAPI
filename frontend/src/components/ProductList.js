import ProductRow from "./ProductRow";
import Spinner from "./Spinner";

function SkeletonRow() {
  return (
    <li className="border-b border-slate-900/5 last:border-b-0 px-1.5 py-3">
      <div className="grid grid-cols-[1fr_auto_auto_auto] gap-3 items-center">
        <span className="h-4 w-1/2 rounded bg-slate-900/10 animate-pulse" />
        <span className="h-4 w-14 rounded bg-slate-900/10 animate-pulse" />
        <span className="h-5 w-10 rounded-full bg-indigo-500/15 animate-pulse" />
        <span className="h-7 w-20 rounded-lg bg-slate-900/10 animate-pulse" />
      </div>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center text-center py-8">
      <span
        className="inline-flex h-14 w-14 items-center justify-center
                   rounded-full bg-indigo-500/10 text-2xl mb-3"
        aria-hidden="true"
      >
        📭
      </span>
      <p className="text-slate-700 font-semibold">No products yet</p>
      <p className="text-slate-500 text-sm">
        Add your first product using the form above.
      </p>
    </div>
  );
}

export default function ProductList({
  items,
  loading,
  onRefresh,
  onUpdate,
  onAskDelete,
  onError,
}) {
  return (
    <section className="card">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold tracking-tight m-0">
            All products
          </h2>
          {!loading && items.length > 0 && (
            <span className="qty-pill">{items.length}</span>
          )}
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? (
            <>
              <Spinner className="mr-2" />
              Refreshing…
            </>
          ) : (
            "Refresh"
          )}
        </button>
      </div>

      {loading ? (
        <ul className="m-0 p-0 list-none">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </ul>
      ) : items.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="m-0 p-0 list-none">
          {items.map((row, i) => (
            <ProductRow
              key={row.id}
              row={row}
              index={i}
              onUpdate={onUpdate}
              onAskDelete={onAskDelete}
              onError={onError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
