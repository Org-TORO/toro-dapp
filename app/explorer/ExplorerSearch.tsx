"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { useT } from "@/src/lib/i18n";

export default function ExplorerSearch({ demoLots }: { demoLots: string[] }) {
  const { t } = useT();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  // Batches just co-signed in the Toro field app, read live from devnet (app/api/field-batches).
  const [liveBatches, setLiveBatches] = useState<{ batchCode: string; fishType: string }[]>([]);

  useEffect(() => {
    fetch("/api/field-batches")
      .then((response) => (response.ok ? response.json() : []))
      .then(setLiveBatches)
      .catch(() => setLiveBatches([]));
  }, []);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explorer/${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <div className="flex flex-col bg-[#0a1628] pt-20">
      <section className="relative px-6 md:px-10 py-24 md:py-32 bg-gradient-to-b from-[#0c1f3a] to-[#0a1628]">
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-20 right-0 w-96 h-96 bg-ocean/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <div>
            <p className="font-mono-data text-xs tracking-[0.35em] uppercase text-ocean mb-6">
              {t.trace.search.kicker}
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-light text-white mb-4 leading-[1.05]">
              {t.trace.search.title}
            </h1>
            <p className="text-lg md:text-xl text-white/50 mb-12">
              {t.trace.search.subtitle}
            </p>
          </div>

          <div>
            <div
              className={`relative max-w-2xl mx-auto transition-all duration-300 ${
                isFocused ? "scale-105" : "scale-100"
              }`}
            >
              <form onSubmit={handleSearch} className="relative flex items-center gap-4 px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.1] hover:border-white/[0.2] transition-all duration-300 backdrop-blur-sm">
                <button
                  type="submit"
                  aria-label={t.trace.search.title}
                  className="flex-shrink-0 text-ocean hover:text-white transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  placeholder={t.trace.search.placeholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label={t.trace.search.placeholder}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  className="min-w-0 flex-1 bg-transparent text-white placeholder-white/40 focus:outline-none text-lg"
                />
              </form>
            </div>

            {liveBatches.length > 0 && (
              <div className="mt-8">
                <p className="font-mono-data text-[11px] tracking-[0.25em] uppercase text-gold/70 mb-3">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-gold mr-2 align-middle animate-pulse" />
                  {t.trace.search.liveLabel}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {liveBatches.map((batch) => (
                    <Link
                      key={batch.batchCode}
                      href={`/explorer/${encodeURIComponent(batch.batchCode)}`}
                      prefetch={false}
                      title={batch.fishType}
                      className="font-mono-data text-xs px-4 py-2 rounded-full border border-gold/25 text-white/60 hover:text-white hover:border-gold/60 hover:bg-gold/10 transition-all"
                    >
                      {batch.batchCode}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {demoLots.length > 0 && (
              <div className="mt-8">
                <p className="font-mono-data text-[11px] tracking-[0.25em] uppercase text-white/30 mb-3">
                  {t.trace.search.demoLabel}
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {demoLots.map((code) => (
                    <Link
                      key={code}
                      href={`/explorer/${encodeURIComponent(code)}`}
                      prefetch={false}
                      className="font-mono-data text-xs px-4 py-2 rounded-full border border-white/10 text-white/50 hover:text-white hover:border-ocean/50 hover:bg-ocean/10 transition-all"
                    >
                      {code}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
