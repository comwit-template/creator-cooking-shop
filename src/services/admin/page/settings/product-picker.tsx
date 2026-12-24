"use client";
import { Alert } from "@/lib/components/ui/alert";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { Input } from "@/lib/components/ui/input";
import { Pager } from "@/lib/components/ui/pager";
import { useAdminCatalog } from "@/services/admin/state/catalog";

/** 단계에 넣을 상품을 고른다. 고른 순서대로 나온다. */
export function ProductPicker({
  title,
  limit,
  selected,
  onChange,
}: {
  title: string;
  limit: number;
  selected: string[];
  onChange(productIds: string[]): void;
}) {
  const catalog = useAdminCatalog((s) => ({
    list: s.list.load({
      filter: s.filter,
      pageable: { page: s.page, limit: 20 },
    }),
    filter: s.filter,
    actions: s.actions,
  }));
  return (
    <section className="space-y-3">
      <h3 className="text-title-md">{title}에 넣을 상품</h3>
      <Input
        aria-label={`${title} 상품 검색`}
        value={catalog.filter.search}
        placeholder="상품명 검색"
        onChange={(event) =>
          catalog.actions.setFilter({ search: event.target.value })
        }
      />
      {catalog.list.isError && (
        <Alert tone="destructive">상품을 불러오지 못했습니다.</Alert>
      )}
      {catalog.list.data.items.map((product) => {
        const checked = selected.includes(product.id);
        return (
          <label key={product.id} className="flex items-center gap-3 py-2">
            <Checkbox
              checked={checked}
              disabled={!checked && selected.length >= limit}
              onCheckedChange={(next) =>
                onChange(
                  next
                    ? [...new Set([...selected, product.id])]
                    : selected.filter((id) => id !== product.id),
                )
              }
            />
            {product.name}
            <span className="text-caption text-muted-foreground">
              {product.statusLabel}
            </span>
          </label>
        );
      })}
      <Pager
        page={catalog.list.data.page}
        totalPages={catalog.list.data.totalPages}
        onChange={(page) => catalog.actions.setPage(page)}
      />
    </section>
  );
}
