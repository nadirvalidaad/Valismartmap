"use client";

import { createLocalStore } from "@/lib/local/create-store";
import { EMPTY_MARKET, MARKET_KEY, parseMarket, serializeMarket } from "./marketplace-store";

const store = createLocalStore({ key: MARKET_KEY, empty: EMPTY_MARKET, parse: parseMarket, serialize: serializeMarket });
export const useMarket = store.useStore;
export const mutateMarket = store.mutate;
