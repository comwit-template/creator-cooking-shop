"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/lib/components/ui/dialog";
import { Input } from "@/lib/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import { TextField } from "@/lib/components/ui/text-field";
import { Textarea } from "@/lib/components/ui/textarea";
import { ImageField } from "@/services/admin/_components";
import { ProductPicker } from "@/services/admin/page/settings/product-picker";
import type { RecipeDraft } from "@/services/admin/state/recipes";

type Step = RecipeDraft["steps"][number];
const groceriesToText = (items: RecipeDraft["groceries"]) =>
  items.map(({ name, amount }) => (amount ? `${name}, ${amount}` : name)).join("\n");
const textToGroceries = (text: string): RecipeDraft["groceries"] =>
  text
    .split("\n")
    .map((line) => line.split(/[,\t]/).map((cell) => cell.trim()))
    .filter(([name]) => name)
    .map(([name, amount = ""]) => ({ name, amount }));

export function RecipeEditor({
  open,
  draft,
  busy,
  error,
  onChange,
  onSave,
  onClose,
}: {
  open: boolean;
  draft: RecipeDraft;
  busy: boolean;
  error: string | null;
  onChange(draft: RecipeDraft): void;
  onSave(): void;
  onClose(): void;
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{draft.id ? "레시피 수정" : "레시피 등록"}</DialogTitle>
          <DialogDescription className="sr-only">
            완성 사진과 영상 주소, 단계마다 쓰는 상품을 적으세요.
          </DialogDescription>
        </DialogHeader>
        <Form
          key={draft.id ?? "new"}
          draft={draft}
          busy={busy}
          error={error}
          onChange={onChange}
          onSave={onSave}
        />
      </DialogContent>
    </Dialog>
  );
}

function Form({
  draft,
  busy,
  error,
  onChange,
  onSave,
}: {
  draft: RecipeDraft;
  busy: boolean;
  error: string | null;
  onChange(draft: RecipeDraft): void;
  onSave(): void;
}) {
  const [groceries, setGroceries] = useState(() =>
    groceriesToText(draft.groceries),
  );
  const [picking, setPicking] = useState<number | null>(null);
  const update = (patch: Partial<RecipeDraft>) =>
    onChange({ ...draft, ...patch });
  const step = (index: number, patch: Partial<Step>) =>
    update({
      steps: draft.steps.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    });
  return (
    <form
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <TextField label="요리 이름" required>
          <Input
            value={draft.title}
            maxLength={40}
            required
            onChange={(event) => update({ title: event.target.value })}
          />
        </TextField>
        <TextField
          label="레시피 주소"
          helperText="영문 소문자, 숫자, 하이픈"
          required
        >
          <Input
            value={draft.slug}
            required
            onChange={(event) => update({ slug: event.target.value })}
          />
        </TextField>
        <TextField label="한 줄 소개" className="col-span-2">
          <Input
            value={draft.summary}
            maxLength={160}
            onChange={(event) => update({ summary: event.target.value })}
          />
        </TextField>
        <TextField label="걸리는 시간 (분)" required>
          <Input
            type="number"
            min={1}
            max={1440}
            required
            value={draft.minutes}
            onChange={(event) => update({ minutes: Number(event.target.value) })}
          />
        </TextField>
        <TextField label="몇 인분" required>
          <Input
            type="number"
            min={1}
            max={50}
            required
            value={draft.servings}
            onChange={(event) =>
              update({ servings: Number(event.target.value) })
            }
          />
        </TextField>
        <TextField
          label="순서"
          helperText="작은 수가 먼저 나옵니다. 앞의 여섯 개가 홈 첫 화면에 섭니다."
        >
          <Input
            type="number"
            min={0}
            max={9999}
            value={draft.position}
            onChange={(event) =>
              update({ position: Number(event.target.value) })
            }
          />
        </TextField>
        <TextField label="상태">
          <Select
            value={draft.status}
            onValueChange={(value) =>
              update({ status: value as RecipeDraft["status"] })
            }
          >
            <SelectTrigger className="w-full" aria-label="상태">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">초안</SelectItem>
              <SelectItem value="active">공개</SelectItem>
            </SelectContent>
          </Select>
        </TextField>
      </div>

      <div className="flex items-end gap-4">
        {draft.cover && (
          <img
            src={draft.cover.thumb ?? draft.cover.url}
            width={draft.cover.width}
            height={draft.cover.height}
            alt="완성한 접시"
            className="h-40 w-auto"
          />
        )}
        <div className="flex-1 space-y-4">
          <ImageField
            label={draft.cover ? "완성 사진 바꾸기" : "완성 사진"}
            helperText="9:16 세로 사진. 접시를 가운데에 두면 목록에서도 잘리지 않습니다."
            onImage={(cover) => update({ cover })}
          />
          <TextField
            label="영상 주소"
            helperText="유튜브 주소나 mp4 주소를 넣으면 레시피 화면에서 바로 재생합니다. 비우면 단계 사진을 이어서 보여 줍니다."
          >
            <Input
              type="url"
              value={draft.video}
              placeholder="https://www.youtube.com/shorts/..."
              onChange={(event) => update({ video: event.target.value })}
            />
          </TextField>
        </div>
      </div>

      <section className="space-y-4">
        <h3 className="text-title-md">단계</h3>
        {draft.steps.map((item, index) => (
          <div
            key={index}
            className="flex gap-4 rounded-card border border-border p-3"
          >
            <div className="w-24 shrink-0 space-y-2">
              <img
                src={item.image.thumb ?? item.image.url}
                width={item.image.width}
                height={item.image.height}
                alt={`${index + 1}단계 사진`}
                className="aspect-[9/16] w-full object-cover"
              />
              <ImageField
                label={`${index + 1}단계 사진 바꾸기`}
                onImage={(image) => step(index, { image })}
              />
            </div>
            <div className="flex-1 space-y-3">
              <div className="grid grid-cols-[96px_1fr_auto] items-end gap-3">
                <TextField label="시작 (초)" required>
                  <Input
                    type="number"
                    min={0}
                    max={36000}
                    required
                    value={item.at}
                    onChange={(event) =>
                      step(index, { at: Number(event.target.value) })
                    }
                  />
                </TextField>
                <TextField label={`${index + 1}단계 제목`} required>
                  <Input
                    value={item.title}
                    maxLength={40}
                    required
                    onChange={(event) =>
                      step(index, { title: event.target.value })
                    }
                  />
                </TextField>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={`${index + 1}단계 지우기`}
                  onClick={() => {
                    setPicking(null);
                    update({ steps: draft.steps.filter((_, i) => i !== index) });
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
              <Textarea
                aria-label={`${index + 1}단계 글`}
                rows={2}
                maxLength={300}
                value={item.text}
                onChange={(event) => step(index, { text: event.target.value })}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-expanded={picking === index}
                onClick={() => setPicking(picking === index ? null : index)}
              >
                쓰는 상품 {item.productIds.length}개
              </Button>
              {picking === index && (
                <ProductPicker
                  title={`${index + 1}단계`}
                  limit={12}
                  selected={item.productIds}
                  onChange={(productIds) => step(index, { productIds })}
                />
              )}
            </div>
          </div>
        ))}
        <ImageField
          label="단계 추가"
          helperText="그 단계의 9:16 사진을 고르면 새 단계가 생깁니다. 최대 20단계입니다."
          disabled={draft.steps.length >= 20}
          onImage={(image) =>
            update({
              steps: [
                ...draft.steps,
                {
                  at: (draft.steps.at(-1)?.at ?? -30) + 30,
                  title: "",
                  text: "",
                  image,
                  productIds: [],
                },
              ],
            })
          }
        />
      </section>

      <TextField
        label="장 볼 것"
        helperText="가게에서 팔지 않는 재료입니다. 한 줄에 하나씩, 쉼표 뒤에 양을 적으세요."
      >
        <Textarea
          rows={5}
          placeholder={"달걀, 4개\n양파, 반 개"}
          value={groceries}
          onChange={(event) => {
            setGroceries(event.target.value);
            update({ groceries: textToGroceries(event.target.value) });
          }}
        />
      </TextField>
      {error ? <Alert tone="destructive">{error}</Alert> : null}
      <DialogFooter>
        <Button type="submit" disabled={busy}>
          <Plus className="size-4" aria-hidden="true" />
          레시피 저장
        </Button>
      </DialogFooter>
    </form>
  );
}
