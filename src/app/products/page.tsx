import type { Metadata } from "next";
import { Suspense } from "react";

import { getCatalog } from "@/lib/catalog/source";
import { CatalogBrowser } from "@/components/catalog/catalog-browser";
import { Container } from "@/components/layout/container";

export const metadata: Metadata = {
  title: "Cameras & Lenses",
  description: "Filter camera bodies, lenses and accessories by brand, mount, sensor size, focal length, aperture and price.",
};

export default function ProductsPage() {
  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-8">
        <p className="spec-figure text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Catalog</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Cameras &amp; Lenses</h1>
      </header>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog />
      </Suspense>
    </Container>
  );
}

async function Catalog() {
  const catalog = await getCatalog();
  return <CatalogBrowser catalog={catalog} />;
}

function CatalogSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10" aria-busy>
      <div className="hidden space-y-3 lg:block">
        {Array.from({ length: 10 }, (_, i) => (
          <div key={i} className="h-6 animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-card" />
        ))}
      </div>
    </div>
  );
}
