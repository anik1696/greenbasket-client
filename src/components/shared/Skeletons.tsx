export function ProductCardSkeleton() {
  return (
    <div className="card-surface flex h-full flex-col overflow-hidden">
      <div className="skeleton aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="skeleton h-3.5 w-1/3" />
        <div className="skeleton h-5 w-4/5" />
        <div className="skeleton h-3.5 w-1/2" />
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="skeleton h-6 w-20" />
          <div className="skeleton h-9 w-24 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card-surface p-5">
      <div className="flex items-center justify-between">
        <div className="skeleton h-4 w-24" />
        <div className="skeleton h-9 w-9 rounded-xl" />
      </div>
      <div className="skeleton mt-4 h-7 w-20" />
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, idx) => (
        <td key={idx} className="px-4 py-3.5">
          <div className="skeleton h-4 w-full max-w-[140px]" />
        </td>
      ))}
    </tr>
  );
}
