export default function Loading() {
  return (
    <main className="min-h-screen bg-[#F5F1EC] px-4 py-8">
      <div
        role="status"
        aria-label="Loading product"
        className="mx-auto grid max-w-[1440px] gap-8 motion-safe:animate-pulse lg:grid-cols-2"
      >
        <div className="space-y-4">
          <div className="aspect-square rounded-2xl bg-[#DED9D3]" />

          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-square w-1/4 max-w-24 rounded-xl bg-[#DED9D3]"
              />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="h-4 w-1/4 rounded bg-[#DED9D3]" />

          <div className="h-10 w-full rounded bg-[#DED9D3]" />

          <div className="h-5 w-1/2 rounded bg-[#DED9D3]" />

          <div className="h-12 w-1/3 rounded bg-[#DED9D3]" />

          <div className="h-24 w-full rounded bg-[#DED9D3]" />

          <div className="h-12 w-36 rounded-xl bg-[#DED9D3]" />

          <div className="h-14 w-full rounded-xl bg-[#DED9D3]" />

          <div className="h-14 w-full rounded-xl bg-[#DED9D3]" />
        </div>
      </div>
    </main>
  );
}
