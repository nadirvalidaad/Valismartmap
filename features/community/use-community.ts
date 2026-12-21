"use client";

import { createLocalStore } from "@/lib/local/create-store";
import { COMMUNITY_KEY, EMPTY_COMMUNITY, parseCommunity, serializeCommunity } from "./community-store";

const store = createLocalStore({ key: COMMUNITY_KEY, empty: EMPTY_COMMUNITY, parse: parseCommunity, serialize: serializeCommunity });

export const useCommunity = store.useStore;
export const mutateCommunity = store.mutate;
