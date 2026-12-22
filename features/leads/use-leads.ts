"use client";

import { createLocalStore } from "@/lib/local/create-store";
import { EMPTY_LEADS, LEADS_KEY, parseLeads, serializeLeads } from "./leads";

const store = createLocalStore({ key: LEADS_KEY, empty: EMPTY_LEADS, parse: parseLeads, serialize: serializeLeads });
export const useLeads = store.useStore;
export const mutateLeads = store.mutate;
