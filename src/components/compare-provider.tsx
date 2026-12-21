"use client";

import React, { createContext, useContext, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, GitCompare, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface CompareItem {
  id: string;
  slug: string;
  shortName: string;
  name: string;
}

interface CompareContextValue {
  items: CompareItem[];
  toggleCompare: (item: CompareItem) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  isCompared: (id: string) => boolean;
}

const CompareContext = createContext<CompareContextValue>({
  items: [],
  toggleCompare: () => {},
  removeCompare: () => {},
  clearCompare: () => {},
  isCompared: () => false,
});

const STORAGE_KEY = "priorityacadamy_compare_colleges_v1";
const EMPTY_ITEMS: CompareItem[] = [];
let cachedRaw: string | null = null;
let cachedParsed: CompareItem[] = EMPTY_ITEMS;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): CompareItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw) as CompareItem[];
    cachedParsed = Array.isArray(parsed) ? parsed.slice(0, 4) : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): CompareItem[] {
  return EMPTY_ITEMS;
}

function writeCompareItems(next: CompareItem[]) {
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedParsed = next;
    localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Ignore storage error
  }
  listeners.forEach((l) => l());
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const toggleCompare = (item: CompareItem) => {
    const exists = items.some((i) => i.id === item.id);
    if (exists) {
      writeCompareItems(items.filter((i) => i.id !== item.id));
    } else if (items.length < 4) {
      writeCompareItems([...items, item]);
    } else {
      writeCompareItems([...items.slice(1), item]);
    }
  };

  const removeCompare = (id: string) => {
    writeCompareItems(items.filter((i) => i.id !== id));
  };

  const clearCompare = () => {
    writeCompareItems([]);
  };

  const isCompared = (id: string) => items.some((i) => i.id === id);

  return (
    <CompareContext.Provider
      value={{ items, toggleCompare, removeCompare, clearCompare, isCompared }}
    >
      {children}
      {items.length > 0 && (
        <div className="fixed inset-x-6 bottom-20 z-40 mx-auto max-w-4xl rounded-xl border border-[#3f3f46] bg-[#18181b]/95 p-3 text-[#fafafa] shadow-2xl backdrop-blur-md sm:inset-x-20 sm:bottom-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-semibold text-[#f4f4f5]">
                <GitCompare className="h-3.5 w-3.5 text-[#fb7185]" />
                Compare ({items.length}/4)
              </span>
              {items.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white"
                >
                  {item.shortName}
                  <button
                    type="button"
                    onClick={() => removeCompare(item.id)}
                    aria-label={`Remove ${item.shortName} from comparison`}
                    className="rounded-full p-0.5 hover:bg-white/20 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={clearCompare}
                className="text-xs text-[#a1a1aa] hover:text-white underline cursor-pointer"
              >
                Clear
              </button>
              <Button asChild size="sm">
                <Link
                  href={`/compare?colleges=${items.map((i) => i.slug).join(",")}`}
                >
                  Compare Now <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
