"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useT } from "@/src/lib/i18n";
import styles from "./explorer.module.css";

export default function BatchLookup({ initialCode = "" }: { initialCode?: string }) {
  const { t } = useT();
  const router = useRouter();
  const id = useId();
  const [query, setQuery] = useState(initialCode);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = query.trim();
    if (!code) return;

    const href = `/explorer/${encodeURIComponent(code)}`;
    if (code === initialCode) {
      router.refresh();
    } else {
      router.push(href);
    }
  }

  return (
    <form onSubmit={handleSearch} role="search" className={styles.lookupForm}>
      <label htmlFor={id}>{t.trace.search.codeLabel}</label>
      <div className={styles.lookupControls}>
        <input
          id={id}
          type="search"
          enterKeyHint="search"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder={t.trace.search.placeholder}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          required
        />
        <button type="submit">
          {t.trace.search.submit}<ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
