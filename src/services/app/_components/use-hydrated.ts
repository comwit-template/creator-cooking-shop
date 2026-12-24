"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * 서버가 그린 화면을 이어받은 뒤에 true 가 된다. 장바구니는 머리글의 개수가 먼저 불러올 수 있어,
 * 이 값을 보고 그려야 서버 화면과 첫 화면이 어긋나지 않는다.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
