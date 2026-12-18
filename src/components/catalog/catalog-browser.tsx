"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";

import { activeFilterCount, buildFacets, clearFilters, filterProducts, filtersHref, parseFilters } from "@/lib/catalog/filters";
import { evfReadout } from "@/lib/catalog/present";
import type { ProductWithSpecs } from "@/types/catalog";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { FilterPanel } from "@/components/catalog/filter-panel";
import { SearchForm } from "@/components/catalog/search-form";
import { SortLinks } from "@/components/catalog/sort-links";
import { FocusPullGroup, FocusPullItem } from "@/components/motion/focus-pull";
import { ProductCard } from "@/components/product/product-card";
import { Button } from "@/components/ui/button";

/** Repeated keys (`?brand=a&brand=b`) become arrays, as in a page's `searchParams`. */
function toRecord(params: URLSearchParams) {
  const record: Record<string, string | string[]> = {};
  for (const [key, value] of params) {
    const existing = record[key];
    record[key] = existing === undefined ? value : [...(Array.isArray(existing) ? existing : [existing]), value];
  }
  return record;
}

/**
 * Filters, sorts and lists the catalog in the browser. The query string is read on the
 * client so /products stays a static page: any filter URL is served from the CDN
 * instead of rendering on a Function for every request (crawlers and scripts can
 * produce endless filter combinations).
 */
export function CatalogBrowser({ catalog }: { catalog: ProductWithSpecs[] }) {
  const searchParams = useSearchParams();
  const filters = parseFilters(toRecord(searchParams));
  const products = filterProducts(catalog, filters);
  const facets = buildFacets(catalog, filters);
  const activeCount = activeFilterCount(filters);

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block" aria-label="Filters">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto pr-2">
          <FilterPanel facets={facets} filters={filters} />
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchForm key={filters.q} filters={filters} />
          <SortLinks filters={filters} />
        </div>

        {/* Mobile filters */}
        <details className="group rounded-2xl border border-border bg-card lg:hidden">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="size-4" />
            Filters
            {activeCount > 0 && <span className="spec-figure text-primary">({activeCount})</span>}
            <span className="ml-auto text-xs text-muted-foreground group-open:hidden">Show</span>
            <span className="ml-auto hidden text-xs text-muted-foreground group-open:inline">Hide</span>
          </summary>
          <div className="border-t border-border p-4">
            <FilterPanel facets={facets} filters={filters} />
          </div>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            <span className="spec-figure text-foreground">{products.length}</span>{" "}
            {products.length === 1 ? "product" : "products"}
          </p>
        </div>
        <ActiveFilters filters={filters} />

        {products.length > 0 ? (
          <FocusPullGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <FocusPullItem key={product.id} id={product.id} readout={evfReadout(product)} className="flex">
                <ProductCard product={product} className="w-full" />
              </FocusPullItem>
            ))}
          </FocusPullGroup>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border-strong px-6 py-16 text-center">
            <p className="font-medium">Nothing in frame.</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              No products match these filters. Try removing one, or start over.
            </p>
            <Button variant="secondary" asChild>
              <Link href={filtersHref(clearFilters(filters))}>Clear filters</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
