import { Link, useLocation } from "react-router-dom";
import { LogOut, TriangleAlert } from "lucide-react";
import { NAV_ITEMS } from "@/components/layout/navigation";
import { useIngredients } from "@/hooks/useIngredients";
import { useBranches } from "@/context/BranchContext";
import { useAuth } from "@/context/AuthContext";
import { Select } from "@/components/ui/Select";

export function MobileTopbar() {
  const location = useLocation();
  const { data: ingredients } = useIngredients();
  const { branches, selectedBranch, setSelectedBranch } = useBranches();
  const { signOut } = useAuth();
  const current = NAV_ITEMS.find((item) =>
    item.to === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(item.to),
  );
  const lowCount = (ingredients ?? []).filter(
    (item) => item.current_stock <= item.reorder_level,
  ).length;

  return (
    <header className="no-print sticky top-0 z-20 border-b border-espresso-100 bg-cream-50/90 backdrop-blur lg:hidden">
      <div className="space-y-2.5 px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <img
              src="/logo.png"
              alt="J.Crescent Cafe & Eatery"
              className="h-9 w-9 shrink-0 rounded-xl object-contain"
            />
            <div className="min-w-0">
              <p className="truncate font-display text-lg leading-none text-espresso-900">
                J.CRESCENT
              </p>
              <p className="mt-0.5 truncate whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-espresso-300">
                {current?.label ?? "Inventory"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/inventory"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-espresso-100 bg-white px-3 py-1.5 text-[11px] font-semibold text-espresso-700 shadow-sm"
            >
              <TriangleAlert
                className={
                  lowCount > 0
                    ? "h-3.5 w-3.5 shrink-0 text-honey-500"
                    : "h-3.5 w-3.5 shrink-0 text-matcha-500"
                }
                aria-hidden="true"
              />
              {lowCount > 0 ? `${lowCount} low` : "Stock ok"}
            </Link>
            <button
              type="button"
              onClick={() => {
                void signOut().catch(() => undefined);
              }}
              title="Sign out"
              aria-label="Sign out"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-espresso-100 bg-white text-espresso-500 shadow-sm transition hover:text-espresso-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <Select
          aria-label="Active branch"
          value={selectedBranch?.id ?? ""}
          onChange={(event) => {
            const branch = branches.find(
              (item) => item.id === event.target.value,
            );
            if (branch) setSelectedBranch(branch);
          }}
          className="h-9 w-full border-espresso-100 bg-white/90 pl-3 pr-9 text-xs"
        >
          {branches.map((branch) => (
            <option key={branch.id} value={branch.id}>
              {branch.name}
            </option>
          ))}
        </Select>
      </div>
    </header>
  );
}
