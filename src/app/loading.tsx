export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="space-y-6 animate-pulse">
        <div className="h-3 w-28 rounded-sm bg-muted" />
        <div className="h-12 w-3/4 max-w-xl rounded-sm bg-muted" />
        <div className="h-4 w-2/3 max-w-lg rounded-sm bg-muted" />
        <div className="grid grid-cols-1 gap-4 pt-8 md:grid-cols-2">
          <div className="h-48 rounded-md bg-muted" />
          <div className="h-48 rounded-md bg-muted" />
        </div>
      </div>
    </div>
  );
}
