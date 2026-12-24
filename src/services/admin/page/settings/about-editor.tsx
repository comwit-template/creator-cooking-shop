"use client";
import { Trash2 } from "lucide-react";
import type { StorefrontInput } from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import { TextField } from "@/lib/components/ui/text-field";
import { ImageField } from "@/services/admin/_components";

type About = StorefrontInput["about"];

/** 홈 맨 아래의 소개. 제목과 글을 모두 비우면 나오지 않는다. */
export function AboutEditor({
  about,
  onChange,
}: {
  about: About;
  onChange(about: About): void;
}) {
  const update = (patch: Partial<About>) => onChange({ ...about, ...patch });
  const link = (index: number, patch: Partial<About["links"][number]>) =>
    update({
      links: about.links.map((item, i) =>
        i === index ? { ...item, ...patch } : item,
      ),
    });
  return (
    <section className="space-y-3 rounded-card border border-border p-4">
      <h3 className="text-title-md">소개</h3>
      <TextField label="제목">
        <Input
          value={about.title}
          maxLength={60}
          onChange={(event) => update({ title: event.target.value })}
        />
      </TextField>
      <TextField label="글">
        <Textarea
          rows={4}
          value={about.text}
          maxLength={600}
          onChange={(event) => update({ text: event.target.value })}
        />
      </TextField>
      <div className="flex flex-wrap items-end gap-3">
        {about.images.map((image, index) => (
          <div key={image.url} className="space-y-1">
            <img
              src={image.thumb ?? image.url}
              width={image.width}
              height={image.height}
              alt={`소개 사진 ${index + 1}`}
              className="h-28 w-auto"
            />
            <Button
              size="sm"
              variant="ghost"
              onClick={() =>
                update({ images: about.images.filter((_, i) => i !== index) })
              }
            >
              사진 제거
            </Button>
          </div>
        ))}
        <ImageField
          label="소개 사진"
          helperText="4:5 세로 사진 두 장까지 나옵니다."
          disabled={about.images.length >= 2}
          onImage={(image) => update({ images: [...about.images, image] })}
        />
      </div>
      {about.links.map((item, index) => (
        <div key={index} className="grid grid-cols-[1fr_2fr_auto] gap-3">
          <Input
            aria-label={`채널 ${index + 1} 이름`}
            placeholder="유튜브"
            maxLength={20}
            value={item.label}
            onChange={(event) => link(index, { label: event.target.value })}
          />
          <Input
            aria-label={`채널 ${index + 1} 주소`}
            placeholder="https://"
            value={item.url}
            onChange={(event) => link(index, { url: event.target.value })}
          />
          <Button
            size="icon"
            variant="ghost"
            aria-label={`채널 ${index + 1} 제거`}
            onClick={() =>
              update({ links: about.links.filter((_, i) => i !== index) })
            }
          >
            <Trash2 />
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        variant="outline"
        disabled={about.links.length >= 4}
        onClick={() =>
          update({ links: [...about.links, { label: "", url: "" }] })
        }
      >
        채널 주소 추가
      </Button>
    </section>
  );
}
