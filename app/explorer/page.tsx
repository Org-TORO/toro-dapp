"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useT } from "@/src/lib/i18n";
type LiveBatch = { batchCode: string; fishType: string; committedAt: number };

export default function ExplorerPage() {
  const { t } = useT();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  // Batches co-signed in the Toro field app, read live from devnet (app/api/field-batches).
  // The old program's mock lots (TORO-01…) are no longer listed here; their pages still open by code.
  const [live, setLive] = useState<LiveBatch[] | null>(null);
  const [liveFailed, setLiveFailed] = useState(false);

  useEffect(() => {
    fetch("/api/field-batches")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<LiveBatch[]>;
      })
      .then(setLive)
      .catch(() => {
        setLive([]);
        setLiveFailed(true);
      });
  }, []);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/explorer/${searchQuery.trim()}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="font-mono-data text-xs tracking-[0.35em] uppercase text-ocean mb-6">
              {t.trace.search.kicker}
            </p>
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-light text-white mb-4 leading-[1.05]">
              {t.trace.search.title}
            </h1>
            <p className="text-lg md:text-xl text-white/50 mb-12">
              {t.trace.search.subtitle}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div
              className={`relative max-w-2xl mx-auto transition-all duration-300 ${
                isFocused ? "scale-105" : "scale-100"
              }`}
            >
              <div className="relative flex items-center gap-4 px-6 py-4 rounded-2xl bg-white/[0.03] border border-white/[0.1] hover:border-white/[0.2] transition-all duration-300 backdrop-blur-sm">
                <button
                  onClick={handleSearch}
                  className="flex-shrink-0 text-ocean hover:text-white transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  placeholder={t.trace.search.placeholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  className="flex-1 bg-transparent text-white placeholder-white/40 focus:outline-none text-lg"
                />
              </div>
            </div>

            <div className="mt-8">
              <p className="font-mono-data text-[11px] tracking-[0.25em] uppercase text-gold/70 mb-3">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-gold mr-2 align-middle animate-pulse" />
                {t.trace.search.liveLabel}
              </p>
              {live === null ? (
                <p className="text-white/40 text-sm">{t.trace.search.liveLoading}</p>
              ) : live.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-2">
                  {live.map((batch) => (
                    <button
                      key={batch.batchCode}
                      onClick={() => router.push(`/explorer/${batch.batchCode}`)}
                      title={batch.fishType}
                      className="font-mono-data text-xs px-4 py-2 rounded-full border border-gold/25 text-white/60 hover:text-white hover:border-gold/60 hover:bg-gold/10 transition-all"
                    >
                      {batch.batchCode}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">
                  {liveFailed ? t.trace.search.liveError : t.trace.search.liveEmpty}{" "}
                  <a href="/sandbox" className="text-ocean hover:text-white underline underline-offset-4">
                    {t.trace.search.trySandbox}
                  </a>
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
