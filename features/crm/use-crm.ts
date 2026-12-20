"use client";

import { createLocalStore } from "@/lib/local/create-store";
import { CRM_KEY, EMPTY_CRM, parseCrm, serializeCrm } from "./crm-store";

const store = createLocalStore({ key: CRM_KEY, empty: EMPTY_CRM, parse: parseCrm, serialize: serializeCrm });

export const useCrm = store.useStore;
export const mutateCrm = store.mutate;
