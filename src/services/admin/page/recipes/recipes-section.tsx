"use client";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/lib/components/ui/button";
import { recipeProductIds } from "@/lib/commerce";
import { AdminPage, AdminPageHeader } from "@/services/admin/_components";
import {
  CommerceTable,
  CommerceToolbar,
  FilterSelect,
  IconAction,
  NumberValue,
  StatusBadge,
  type ListQuery,
} from "@/services/admin/_components/commerce";
import type { ListFilter, SavedRecipe } from "@/services/admin/state/recipes";

export type RecipesSectionProps = {
  query: ListQuery<SavedRecipe>;
  filter: ListFilter;
  busy?: boolean;
  onFilter(filter: Partial<ListFilter>): void;
  onPage(page: number): void;
  onRefresh(): void;
  onCreate(): void;
  onEdit(recipe: SavedRecipe): void;
  onRemove(recipe: SavedRecipe): void;
};

export function RecipesSection(props: RecipesSectionProps) {
  const columns: ColumnDef<SavedRecipe>[] = [
    {
      accessorKey: "position",
      header: "순서",
      cell: ({ row }) => <NumberValue>{row.original.position}</NumberValue>,
    },
    {
      accessorKey: "title",
      header: "레시피",
      cell: ({ row: { original: recipe } }) => (
        <div className="flex items-center gap-3">
          <img
            className="h-14 w-9 object-cover"
            src={recipe.cover.thumb ?? recipe.cover.url}
            width={recipe.cover.width}
            height={recipe.cover.height}
            alt=""
          />
          <p className="max-w-72 truncate font-medium">{recipe.title}</p>
        </div>
      ),
    },
    {
      id: "steps",
      header: "단계",
      cell: ({ row }) => `${row.original.steps.length}단계`,
    },
    {
      id: "goods",
      header: "쓰는 상품",
      cell: ({ row }) => `${recipeProductIds(row.original.steps).length}개`,
    },
    {
      id: "video",
      header: "영상",
      cell: ({ row }) => (row.original.video ? "연결함" : "단계 사진"),
    },
    {
      accessorKey: "status",
      header: "상태",
      cell: ({ row }) => (
        <StatusBadge
          status={row.original.status}
          label={row.original.status === "active" ? "공개" : "초안"}
        />
      ),
    },
    {
      id: "actions",
      header: "관리",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <IconAction
            icon={Pencil}
            label={`${row.original.title} 수정`}
            onClick={() => props.onEdit(row.original)}
            disabled={props.busy}
          />
          <IconAction
            icon={Trash2}
            label={`${row.original.title} 지우기`}
            onClick={() => props.onRemove(row.original)}
            disabled={props.busy}
          />
        </div>
      ),
    },
  ];
  return (
    <AdminPage width="6xl">
      <AdminPageHeader
        title="레시피"
        action={
          <Button onClick={props.onCreate}>
            <Plus className="size-4" aria-hidden="true" />
            레시피 등록
          </Button>
        }
      />
      <CommerceTable
        query={props.query}
        columns={columns}
        onPageChange={props.onPage}
        toolbar={
          <CommerceToolbar
            search={props.filter.search}
            onSearch={(search) => props.onFilter({ search })}
            onRefresh={props.onRefresh}
          >
            <FilterSelect
              value={props.filter.status}
              onChange={(status) => props.onFilter({ status })}
              options={[
                { value: "active", label: "공개" },
                { value: "draft", label: "초안" },
              ]}
            />
          </CommerceToolbar>
        }
      />
    </AdminPage>
  );
}
