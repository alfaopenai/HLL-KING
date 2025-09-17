import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, Gamepad2, ShoppingCart, Crown } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function BottomNav() {
  const location = useLocation();
  const items = [
    { to: "Lobby", icon: Home, label: "לובי" },
    { to: "Game", icon: Gamepad2, label: "משחק" },
    { to: "Shop", icon: ShoppingCart, label: "חנות" },
    { to: "BattlePass", icon: Crown, label: "באטל פאס" },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-[200] safe-pb">
      <div className="mx-auto max-w-screen-sm">
        <div className="m-3 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-md flex justify-around py-2">
          {items.map(({ to, icon: Icon, label }) => {
            const href = createPageUrl(to);
            const active = location.pathname === href;
            return (
              <Link key={to} to={href} className="flex flex-col items-center gap-1 px-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-white/20' : 'hover:bg-white/10'}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs text-white/80">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

