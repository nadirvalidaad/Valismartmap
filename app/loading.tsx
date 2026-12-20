export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-3xl space-y-4 pt-8">
      <div className="h-8 w-1/2 animate-pulse rounded-md bg-midnight-800" />
      <div className="h-24 animate-pulse rounded-lg bg-midnight-800" />
      <div className="h-24 animate-pulse rounded-lg bg-midnight-800" />
    </div>
  );
}
