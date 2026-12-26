"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useMobile } from "@comwit/ui";
import { HandbagIcon } from "lucide-react";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import {
  formatMoney,
  pickGoods,
  timecode,
  type RecipeView,
} from "@/lib/commerce";
import { keepPreviousKey } from "@/lib/state";
import { storefrontText as text } from "@/lib/ui-text";
import { RecipeCard } from "@/services/app/_components/recipe-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCart } from "@/services/app/state/cart";
import { RECIPES_FIRST, useRecipes } from "@/services/app/state/recipes";
import { useUser } from "@/services/app/state/user";
import { GoodRow } from "./goods";
import { Player, type PlayerHandle } from "./player";

/** 보면서 담기. 단계를 넘기면 그때 쓰는 도구와 재료가 나오고, 집에 있는 것을 끄고 나머지를 한 번에 담는다. */
export default function RecipeDetail({
  recipeId,
}: {
  recipeId: string | undefined;
}) {
  const { detail, actions } = useRecipes((s) => ({
    detail: s.detail.suspend(recipeId ?? keepPreviousKey),
    actions: s.actions,
  }));
  // 이 브라우저에 남긴 "집에 있어요"는 서버가 모르므로 화면을 이어받은 뒤에 켠다.
  useEffect(() => actions.restore(), [actions]);
  const recipe = detail.data;
  if (recipeId == null && !recipe && !detail.isSuccess) return null;
  if (!recipe)
    return (
      <main className="ls-watch-missing">
        <h1 className="shop-page-title">레시피를 찾을 수 없어요</h1>
        <Link href="/recipes" className="ls-button">
          레시피 모두 보기
        </Link>
      </main>
    );
  return <Watch key={recipe.id} recipe={recipe} />;
}

function Watch({ recipe }: { recipe: RecipeView }) {
  const { isMobile } = useMobile();
  const player = useRef<PlayerHandle>(null);
  const [step, setStep] = useState(0);
  // 영상의 글자가 뒤로 단추에 닿기 전에 단추 뒤를 채워, 내려도 글자를 가리지 않게 한다.
  const barLine = useRef<HTMLSpanElement>(null);
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!isMobile || !barLine.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0),
    );
    observer.observe(barLine.current);
    return () => observer.disconnect();
  }, [isMobile]);
  const current = recipe.steps[Math.min(step, recipe.steps.length - 1)];
  const using = recipe.goods.filter(({ id }) =>
    current.productIds.includes(id),
  );
  const others = recipe.goods.filter((good) => !using.includes(good));
  const go = (next: number) => {
    setStep(next);
    player.current?.seek(next);
  };
  const goods = recipe.goods.length > 0 && (
    <section className="ls-goods" aria-label="도구와 재료">
      {using.length > 0 && (
        <>
          <h2>
            {text.using}
            <span>{timecode(current.at)}</span>
          </h2>
          <ul className="ls-using">
            {using.map((good) => (
              <GoodRow key={good.id} good={good} />
            ))}
          </ul>
        </>
      )}
      {others.length > 0 && (
        <>
          <h2>{text.otherGoods}</h2>
          <ul>
            {others.map((good) => (
              <GoodRow key={good.id} good={good} />
            ))}
          </ul>
        </>
      )}
      {!isMobile && <AddBar recipe={recipe} />}
    </section>
  );
  return (
    <main
      className="ls-watch-page"
      data-mobile={isMobile || undefined}
      data-past={(isMobile && past) || undefined}
    >
      <div className="ls-watch">
        <Player
          ref={player}
          recipe={recipe}
          step={Math.min(step, recipe.steps.length - 1)}
          onStep={setStep}
        />
        {isMobile && (
          <>
            <span ref={barLine} className="ls-bar-line" aria-hidden="true" />
            <Link href="/cart" className="ls-watch-cart" aria-label={text.cart}>
              <HandbagIcon />
            </Link>
          </>
        )}
        {isMobile && goods}
        <section className="ls-steps">
          <h1>{recipe.title}</h1>
          <p>
            {recipe.minutes}분 · {recipe.servings}인분
          </p>
          {recipe.summary && <p>{recipe.summary}</p>}
          <ol>
            {recipe.steps.map((item, i) => (
              <li key={item.at}>
                <Button
                  variant="plain"
                  size="none"
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => go(i)}
                >
                  <b>{timecode(item.at)}</b>
                  <span>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </span>
                </Button>
              </li>
            ))}
          </ol>
          <Groceries recipe={recipe} />
        </section>
        {!isMobile && goods}
      </div>
      <Suspense fallback={null}>
        <MoreRecipes recipeId={recipe.id} />
      </Suspense>
      <ShopFooter />
      {isMobile && goods && <AddBar recipe={recipe} />}
    </main>
  );
}

function AddBar({ recipe }: { recipe: RecipeView }) {
  const { have, chosen } = useRecipes((s) => ({
    have: s.have,
    chosen: s.chosen,
  }));
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const picked = pickGoods(recipe.goods, have, chosen);
  const soldOut = recipe.goods.filter(
    (good) => !good.skus.some((sku) => sku.buyable),
  ).length;
  const key = picked.map(({ sku }) => sku.id).join();
  // 담은 뒤에 고른 것이 바뀌면 다시 담을 수 있게 돌아온다.
  const [addedKey, setAddedKey] = useState<string>();
  const added = Boolean(key) && addedKey === key;
  return (
    <div className="ls-add">
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      <p role="status">
        {added ? (
          text.added
        ) : picked.length ? (
          <>
            선택 {picked.length}개{" "}
            <b>
              {formatMoney(picked.reduce((sum, { sku }) => sum + sku.price, 0))}
            </b>
          </>
        ) : soldOut === recipe.goods.length ? (
          "모든 상품이 품절입니다."
        ) : soldOut ? (
          `집에 있어요 ${recipe.goods.length - soldOut}개 · 품절 ${soldOut}개`
        ) : (
          "모두 ‘집에 있어요’로 표시했습니다."
        )}
      </p>
      {!me && picked.length ? (
        <Button asChild className="ls-button">
          <Link href="/login">로그인하고 담기</Link>
        </Button>
      ) : added ? (
        <Button asChild className="ls-button">
          <Link href="/cart">장바구니 보기</Link>
        </Button>
      ) : (
        <Button
          className="ls-button"
          disabled={cart.busy || !picked.length}
          onClick={async () => {
            if (await cart.actions.addAll(picked.map(({ sku }) => sku.id)))
              setAddedKey(key);
          }}
        >
          {text.addAll}
        </Button>
      )}
    </div>
  );
}

function Groceries({ recipe }: { recipe: RecipeView }) {
  const [copied, setCopied] = useState(false);
  if (!recipe.groceries.length) return null;
  return (
    <section className="ls-groceries">
      <h2>
        {text.groceries}
        <Button
          variant="plain"
          size="none"
          onClick={() =>
            navigator.clipboard
              .writeText(
                [
                  recipe.title,
                  ...recipe.groceries.map((item) =>
                    `${item.name} ${item.amount}`.trim(),
                  ),
                ].join("\n"),
              )
              .then(
                () => setCopied(true),
                () => setCopied(false),
              )
          }
        >
          {copied ? text.copied : text.copyGroceries}
        </Button>
      </h2>
      <dl>
        {recipe.groceries.map(({ name, amount }) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{amount}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function MoreRecipes({ recipeId }: { recipeId: string }) {
  const list = useRecipes((s) => s.list.suspend(RECIPES_FIRST));
  const others = list.data.items.filter(({ id }) => id !== recipeId);
  if (!others.length) return null;
  return (
    <section className="ls-more">
      <h2>{text.moreRecipes}</h2>
      <ul>
        {others.slice(0, 5).map((recipe) => (
          <li key={recipe.id}>
            <RecipeCard recipe={recipe} />
          </li>
        ))}
      </ul>
    </section>
  );
}
