"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useOptimistic, useTransition, type ComponentProps, type ReactNode } from "react";
import { useSmoothScroll } from "@/components/useSmoothScroll";
import { useT } from "@/src/lib/i18n";
import PageChange from "./PageChange";
import ContactLoading from "./contact/loading";
import PassportSkeleton from "./explorer/[id]/PassportSkeleton";
import styles from "./route-transition.module.css";

type Navigate = (href: string, options?: { replace?: boolean; scroll?: boolean }) => void;

const RouteNavigation = createContext<Navigate | null>(null);

type RoutePreview = { page: "contact" } | { page: "passport"; id: string };

export function RouteTransition({ children, header, footer }: {
  children: ReactNode;
  header: ReactNode;
  footer: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale } = useT();
  const [pending, startTransition] = useTransition();
  const [preview, showPreview] = useOptimistic<RoutePreview | null>(null);
  const showProgress = pending && preview === null;
  useSmoothScroll(pathname, pending);

  const navigate: Navigate = useCallback((href, options) => {
    const pathname = new URL(href, window.location.href).pathname;
    const match = pathname.match(/^\/explorer\/([^/]+)\/?$/);
    startTransition(() => {
      if (pathname === "/contact") showPreview({ page: "contact" });
      else showPreview(match ? { page: "passport", id: decodeURIComponent(match[1]) } : null);
      if (options?.replace) router.replace(href, options);
      else router.push(href, options);
    });
  }, [router, showPreview, startTransition]);

  return (
    <RouteNavigation.Provider value={navigate}>
      {header}
      <main className="flex-1">
        <div className="contents" inert={preview !== null}>{children}</div>
        {preview && (
          <div className={styles.routePreview}>
            {preview.page === "contact" ? <ContactLoading /> : <PassportSkeleton id={preview.id} />}
          </div>
        )}
      </main>
      {footer}
      <PageChange navigate={navigate} />
      <div className={styles.progress} data-pending={showProgress} aria-hidden="true" />
      <span className="sr-only" role="status">
        {showProgress && (locale === "vi" ? "Đang tải trang" : "Loading page")}
      </span>
    </RouteNavigation.Provider>
  );
}

export function useRouteNavigation() {
  return useContext(RouteNavigation)!;
}

export function RouteLink({
  href, replace, scroll, prefetchOnIntent, onMouseEnter, onFocus, ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string; prefetchOnIntent?: boolean }) {
  const navigate = useRouteNavigation();
  const router = useRouter();

  return (
    <Link
      {...props}
      href={href}
      replace={replace}
      scroll={scroll}
      onMouseEnter={(event) => {
        onMouseEnter?.(event);
        if (prefetchOnIntent && !event.defaultPrevented) router.prefetch(href);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (prefetchOnIntent && !event.defaultPrevented) router.prefetch(href);
      }}
      onNavigate={(event) => {
        const destination = new URL(href, window.location.href);
        if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;

        event.preventDefault();
        navigate(href, { replace, scroll });
      }}
    />
  );
}
