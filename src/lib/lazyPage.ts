import { lazy, type ComponentType } from "react";

export type LazyPage<P> = ReturnType<typeof lazy<ComponentType<P>>> & { preload: () => void };

/** React.lazy, plus `preload()` to fetch the chunk ahead of the click. */
export function lazyPage<P>(load: () => Promise<{ default: ComponentType<P> }>): LazyPage<P> {
  return Object.assign(lazy(load), {
    // A failed preload is harmless: the real render retries and reports it.
    preload: () => void load().catch(() => {}),
  });
}
