"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import type { StorefrontView } from "@/lib/storefront";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { RECIPES_FIRST, useRecipes } from "@/services/app/state/recipes";
import { storefrontText as text } from "@/lib/ui-text";
import { Film } from "./film";

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  const recipes = useRecipes((s) => s.list.suspend(RECIPES_FIRST)).data.items;
  if (!home) return null;
  const { banners, collections, about } = home;
  return (
    <main className="shop-home">
      {recipes.length > 0 && <Film recipes={recipes.slice(0, 6)} />}
      <section className="ls-section">
        <div className="ls-section-head">
          <h2>{text.newArrivals}</h2>
          <nav aria-label={text.categories} className="shop-categories">
            <Link href="/products">{text.allCategories}</Link>
            {home.categories.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
              >
                {category.name}
              </Link>
            ))}
          </nav>
        </div>
        {newArrivals}
      </section>
      {banners.map((banner, index) => (
        <Banner key={banner.image.url + index} banner={banner} />
      ))}
      {collections.map((collection, index) => (
        <section key={collection.title + index} className="ls-section">
          <div className="ls-section-head">
            <h2>{collection.title}</h2>
          </div>
          <ul className="shop-product-grid" data-few="">
            {collection.image && (
              <li className="shop-section-photo">
                <img
                  src={collection.image.url}
                  width={collection.image.width}
                  height={collection.image.height}
                  alt=""
                  loading="lazy"
                />
              </li>
            )}
            {collection.products.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <About about={about} />
      <ShopFooter />
    </main>
  );
}

function Banner({ banner }: { banner: StorefrontView["banners"][number] }) {
  return (
    <Link
      href={banner.href}
      className="ls-banner"
      style={{ background: banner.color }}
    >
      <picture>
        {banner.mobileImage && (
          <source
            media="(max-width: 768px)"
            srcSet={banner.mobileImage.url}
            width={banner.mobileImage.width}
            height={banner.mobileImage.height}
          />
        )}
        <img
          src={banner.image.url}
          width={banner.image.width}
          height={banner.image.height}
          alt={banner.title ? "" : banner.alt}
          loading="lazy"
        />
      </picture>
      {banner.title && (
        <span>
          <strong>{banner.title}</strong>
          {banner.text && <em>{banner.text}</em>}
        </span>
      )}
    </Link>
  );
}

function About({ about }: { about: StorefrontView["about"] }) {
  if (!about.title && !about.text) return null;
  return (
    <section className="ls-about">
      <div>
        {about.title && <h2>{about.title}</h2>}
        {about.text && <p>{about.text}</p>}
        {about.links.length > 0 && (
          <nav aria-label="채널">
            {about.links.map(({ label, url }) => (
              <Link key={url} href={url} target="_blank" rel="noreferrer">
                {label}
              </Link>
            ))}
          </nav>
        )}
      </div>
      {[0, 1].map((slot) => {
        const image = about.images[slot];
        return image ? (
          <img
            key={slot}
            src={image.url}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
          />
        ) : (
          <span key={slot} className="ls-photo-slot" aria-hidden="true" />
        );
      })}
    </section>
  );
}
