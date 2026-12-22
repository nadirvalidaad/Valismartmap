"use client";

import { createLocalStore } from "@/lib/local/create-store";
import { EMPTY_WORLD, WORLD_KEY, parseWorld, serializeWorld } from "./worldlink";

const store = createLocalStore({ key: WORLD_KEY, empty: EMPTY_WORLD, parse: parseWorld, serialize: serializeWorld });
export const useWorld = store.useStore;
export const mutateWorld = store.mutate;
