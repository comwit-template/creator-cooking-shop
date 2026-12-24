import type { Query } from "@comwit/state";
import type { CartView } from "@/lib/commerce";
export type * from "@/lib/commerce";
export type CartState = {
  cart: Query<CartView | null, string>;
  isSaving: boolean;
  error: string | null;
};
export type CartActions = {
  add(skuId: string, quantity: number): Promise<boolean>;
  /** 여러 상품을 하나씩 담는다. 이미 담은 것은 그대로 둔다. 담겨 있는 것까지 모두 되면 true. */
  addAll(skuIds: string[]): Promise<boolean>;
  setQuantity(skuId: string, quantity: number): Promise<void>;
  refresh(): Promise<void>;
};
