export function DishSkeletonGrid({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="animate-pulse border border-[#F6F0E7]/10 bg-[#2A1A2B]/40">
          <div className="h-64 w-full bg-[#2A1A2B]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 bg-[#95879A]/25" />
            <div className="h-6 w-3/4 bg-[#F6F0E7]/15" />
            <div className="h-4 w-full bg-[#95879A]/20" />
            <div className="h-4 w-2/3 bg-[#95879A]/20" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PanelSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-16 animate-pulse border border-[#F6F0E7]/10 bg-[#2A1A2B]/50"
        />
      ))}
    </div>
  );
}
