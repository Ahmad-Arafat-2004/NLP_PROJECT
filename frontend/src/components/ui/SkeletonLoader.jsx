export function SkeletonLine({ width = 'w-full', height = 'h-4' }) {
  return <div className={`skeleton rounded-lg ${width} ${height}`} />;
}

export function SkeletonCard() {
  return (
    <div className="glass rounded-2xl p-6 space-y-3">
      <SkeletonLine width="w-1/3" height="h-3" />
      <SkeletonLine width="w-full" height="h-8" />
      <SkeletonLine width="w-2/3" height="h-3" />
    </div>
  );
}

export function SkeletonMessage({ isUser = false }) {
  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className="skeleton w-8 h-8 rounded-full flex-shrink-0" />
      <div className={`space-y-2 ${isUser ? 'items-end flex flex-col' : ''}`} style={{ maxWidth: '60%' }}>
        <div className="skeleton rounded-2xl h-16 w-64" />
        <SkeletonLine width="w-20" height="h-3" />
      </div>
    </div>
  );
}

export default function SkeletonLoader({ type = 'card', count = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          {type === 'card' && <SkeletonCard />}
          {type === 'line' && <SkeletonLine />}
          {type === 'message' && <SkeletonMessage isUser={i % 2 === 0} />}
        </div>
      ))}
    </div>
  );
}
