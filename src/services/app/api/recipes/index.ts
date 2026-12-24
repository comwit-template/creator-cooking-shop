import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { find } from "./actions/find";
import { findByProduct } from "./actions/find-by-product";
export const recipes = resolveActions({ findAll, find, findByProduct });
