'use client';
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md p-8 text-center">
      <h2 className="mb-2 text-lg font-bold">Hitilafu imetokea</h2>
      <p className="mb-4 text-sm text-muted">{error.message}</p>
      <button onClick={reset} className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white">Jaribu tena</button>
    </div>
  );
}
