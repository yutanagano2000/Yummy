"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Settings, Users, BarChart } from "lucide-react"; // アイコンライブラリ

const navItems = [
  { href: "/dashboard", label: "ホーム", icon: Home },
  { href: "/dashboard/analytics", label: "分析", icon: BarChart },
  { href: "/dashboard/users", label: "ユーザー", icon: Users },
  { href: "/dashboard/settings", label: "設定", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-card border-r border-border h-screen sticky top-0">
      <div className="p-6">
        <h2 className="text-2xl font-bold">Dashboard</h2>
      </div>
      <nav className="px-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
