"use client";

import { useEffect, useRef, useState } from "react";
import type { ProductLot } from "@/src/lib/trace";
import TraceDetailClient from "./TraceDetailClient";

type Passport = { product: ProductLot; qrUrl: string };

// The field API treats committed batch records as immutable. A missing or
// unavailable record must stay retryable.
const passports = new Map<string, Passport>();
const requests = new Map<string, Promise<Passport | null>>();

function loadPassport(id: string) {
  const pending = requests.get(id);
  if (pending) return pending;

  const request = fetch(`/api/field-batches/${encodeURIComponent(id)}`)
    .then(async (response) => {
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(String(response.status));

      const product = await response.json() as ProductLot;
      const qrUrl = await import("../passport-qr")
        .then(({ passportQr }) => passportQr(product.lotCode))
        .catch(() => "");
      const passport = { product, qrUrl };
      passports.set(id, passport);
      return passport;
    })
    .finally(() => requests.delete(id));

  requests.set(id, request);
  return request;
}

export default function FieldBatchPassport({ id, initialResult, checkedAt }: {
  id: string;
  initialResult: "missing" | "failed";
  checkedAt: number;
}) {
  const [passport, setPassport] = useState(() => passports.get(id));
  const [result, setResult] = useState(initialResult);
  const [checking, setChecking] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const lastCheck = useRef({ attempt: 0, checkedAt });

  useEffect(() => {
    if (passport) return;
    // Cached route payloads can contain an earlier miss or RPC error.
    if (lastCheck.current.attempt === attempt && Date.now() - lastCheck.current.checkedAt < 5000) return;
    let active = true;
    setChecking(true);

    const cached = passports.get(id);
    (cached ? Promise.resolve(cached) : loadPassport(id))
      .then((next) => {
        if (!active) return;
        if (next) setPassport(next);
        else setResult("missing");
      })
      .catch(() => {
        if (active) setResult("failed");
      })
      .finally(() => {
        if (!active) return;
        lastCheck.current = { attempt, checkedAt: Date.now() };
        setChecking(false);
      });

    return () => { active = false; };
  }, [id, passport, attempt]);

  return (
    <TraceDetailClient
      id={id}
      product={passport?.product ?? null}
      qrUrl={passport?.qrUrl ?? ""}
      lookupFailed={result === "failed"}
      checking={checking}
      onRetry={() => {
        if (checking) return;
        setChecking(true);
        setAttempt((current) => current + 1);
      }}
    />
  );
}
