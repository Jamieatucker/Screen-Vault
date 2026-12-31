"use client";

import { TabIcon } from "@/components/atoms/TabIcon";
import { APP_VIEWS, APP_VIEW_TITLES, type AppView } from "@/lib/app-view";
import { cn } from "@/lib/utils";

interface BottomTabBarProps {
  active: AppView;
  onChange: (view: AppView) => void;
}

export function BottomTabBar({ active, onChange }: BottomTabBarProps) {
  return (
    <nav aria-label="Primary" className="vault-tabbar">
      <div className="mx-auto grid max-w-5xl grid-cols-4">
        {APP_VIEWS.map((view) => {
          const selected = view === active;
          return (
            <button
              key={view}
              type="button"
              className={cn(
                "vault-press vault-tabbar-item flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 px-1 py-2",
                selected ? "text-[color:var(--theme-on-accent)]" : "text-lions-silver",
              )}
              aria-label={APP_VIEW_TITLES[view]}
              aria-current={selected ? "page" : undefined}
              onClick={() => onChange(view)}
            >
              <span
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-2xl",
                  selected ? "bg-lions-blue" : "bg-transparent",
                )}
              >
                <TabIcon view={view} />
              </span>
              <span className="sr-only">{APP_VIEW_TITLES[view]}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
