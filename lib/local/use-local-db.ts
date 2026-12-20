"use client";

import { createLocalStore, browserCtx } from "./create-store";
import { EMPTY_DB, STORAGE_KEY, parseDb, serializeDb } from "./store";

const store = createLocalStore({ key: STORAGE_KEY, empty: EMPTY_DB, parse: parseDb, serialize: serializeDb });

export const useLocalDb = store.useStore;
export const mutateLocalDb = store.mutate;
export { browserCtx };
