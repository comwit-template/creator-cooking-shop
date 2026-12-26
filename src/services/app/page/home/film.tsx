"use client";

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { timecode, type RecipeView } from "@/lib/commerce";
import { storefrontText as text } from "@/lib/ui-text";

/** 완성한 접시를 먼저 보여 주고 만드는 단계를 이어 붙인다. 마지막 단계는 완성 사진과 같아 뺀다. */
const framesOf = ({ cover, steps }: RecipeView) => [
  { image: cover, step: null },
  ...steps
    .filter((step) => step.image.url !== cover.url)
    .map((step) => ({ image: step.image, step })),
];
const forRoom = ({ image }: { image: RecipeView["cover"] }) =>
  image.thumb ?? image.url;

/**
 * 홈 첫 화면. 세로 영상 세 칸이 필름처럼 이어지고 가운데 칸만 재생한다.
 * 칸을 넘기면 아래의 상품 네 개도 그 요리에 쓴 것으로 바뀌고, 단계가 지나가면 그때 쓰는 상품이 밝아진다.
 */
export function Film({ recipes }: { recipes: RecipeView[] }) {
  const count = recipes.length;
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(true);
  const recipe = recipes[index];
  const frames = framesOf(recipe);
  const { step } = frames[frame];

  const show = (next: number) => {
    setIndex((next + count) % count);
    setFrame(0);
  };
  const advance = () =>
    frame + 1 < frames.length ? setFrame(frame + 1) : show(index + 1);
  /** 가운데에서 몇 칸 떨어졌는지. 끝과 처음이 이어진다. */
  const place = (i: number) => {
    const away = (i - index + count) % count;
    return away > count / 2 ? away - count : away;
  };
  return (
    <section
      className="ls-film ls-night"
      aria-label={text.film}
      data-playing={playing || undefined}
    >
      <div
        className="ls-reel"
        onTouchStart={({ touches }) => {
          touch.current = { x: touches[0].clientX, y: touches[0].clientY };
        }}
        onTouchEnd={({ changedTouches }) => {
          if (!touch.current || count < 2) return;
          const x = changedTouches[0].clientX - touch.current.x;
          const y = changedTouches[0].clientY - touch.current.y;
          if (Math.abs(x) > 40 && Math.abs(x) > Math.abs(y) * 1.5)
            show(index + (x < 0 ? 1 : -1));
        }}
      >
        {recipes.map((item, i) => {
          const away = place(i);
          const current = away === 0;
          const near = Math.abs(away) <= 1;
          const shown = current ? frames : framesOf(item).slice(0, 1);
          return (
            <Link
              key={item.id}
              href={`/recipes/${item.id}`}
              className="ls-cell"
              style={{ "--away": away } as CSSProperties}
              data-current={current || undefined}
              data-near={near || undefined}
              aria-label={current ? `${item.title} ${text.watch}` : item.title}
              aria-hidden={near ? undefined : true}
              tabIndex={near ? undefined : -1}
              onClick={(event) => {
                if (current) return;
                event.preventDefault();
                show(i);
              }}
            >
              {shown.map(({ image }, n) => (
                <img
                  key={image.url}
                  src={current ? image.url : forRoom({ image })}
                  width={image.width}
                  height={image.height}
                  alt=""
                  data-shown={!current || n === frame || undefined}
                  fetchPriority={current && n === 0 ? "high" : "low"}
                />
              ))}
            </Link>
          );
        })}
        <div className="ls-reel-bar">
          <span className="ls-ticks" aria-hidden="true">
            {frames.map((item, n) => (
              <i
                key={item.image.url}
                data-state={
                  n < frame ? "past" : n === frame ? "current" : undefined
                }
              >
                <b onAnimationEnd={advance} />
              </i>
            ))}
          </span>
          <Button
            variant="plain"
            size="none"
            aria-label={playing ? text.pause : text.play}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </Button>
        </div>
      </div>

      <div className="ls-film-title">
        <h1 key={recipe.id}>{recipe.title}</h1>
        <p className="ls-film-meta">
          총 {recipe.minutes}분 · {recipe.servings}인분
        </p>
        {recipe.summary && <p className="ls-film-summary">{recipe.summary}</p>}
        <Link href={`/recipes/${recipe.id}`} className="ls-button">
          {text.watch}
        </Link>
      </div>

      <div className="ls-film-now">
        <p className="ls-count" key={recipe.id + frame}>
          {step ? (
            timecode(step.at)
          ) : (
            <>
              {recipe.steps.length}
              <small>단계</small>
            </>
          )}
        </p>
        {step && <p>{step.title}</p>}
        {count > 1 && (
          <div className="ls-film-turn">
            <Button
              variant="plain"
              size="none"
              aria-label={text.previousRecipe}
              onClick={() => show(index - 1)}
            >
              <ChevronLeftIcon />
            </Button>
            <Button
              variant="plain"
              size="none"
              aria-label={text.nextRecipe}
              onClick={() => show(index + 1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        )}
      </div>

      <ul
        className="ls-film-goods"
        aria-label={`${recipe.title}에 쓴 도구와 재료`}
      >
        {recipe.goods.slice(0, 4).map((good) => (
          <li
            key={recipe.id + good.id}
            data-using={
              !step || step.productIds.includes(good.id) ? "" : undefined
            }
          >
            <Link href={`/products/${good.id}`}>
              {good.image && (
                <img
                  src={good.image.thumb ?? good.image.url}
                  width={good.image.width}
                  height={good.image.height}
                  alt=""
                />
              )}
              <span>
                <b>{good.name}</b>
                <span>{good.priceLabel}</span>
                {good.sponsor && <small>{good.sponsor}</small>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
