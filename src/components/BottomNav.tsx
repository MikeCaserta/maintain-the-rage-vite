import { Link, useLocation } from "react-router-dom";

const items = [
  { href: "/dashboard", label: "Home", icon: "🏠" },
  { href: "/coach", label: "Coach", icon: "💬" },
  { href: "/camera", label: "Analyse", icon: "🎥" },
  { href: "/parent", label: "Parents", icon: "👨‍👩‍👧" },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-20">
      <div className="m-3 card flex justify-around py-2">
        {items.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.href}
              to={it.href}
              className={`flex flex-col items-center px-3 py-1 rounded-xl text-xs ${active ? "text-accent font-bold" : "text-chalk/70"}`}
            >
              <span className="text-lg">{it.icon}</span>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
