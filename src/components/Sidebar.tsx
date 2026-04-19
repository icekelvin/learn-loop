import Link from "next/link";
import {
  LayoutGrid,
  ListTodo,
  RotateCw,
  Download,
  BookOpen,
  Brain,
  ScanText,
  Image,
  BarChart3,
} from "lucide-react";

const navItems = [
  { href: "/", label: "首页", icon: LayoutGrid },
  { href: "/mistakes", label: "错题本", icon: BookOpen },
  { href: "/review", label: "复习", icon: RotateCw },
  { href: "/cloze", label: "挖空练习", icon: ScanText },
  { href: "/overlay", label: "图像遮挡", icon: Image },
  { href: "/export", label: "导出", icon: Download },
  { href: "/report", label: "AI 报告", icon: Brain },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r bg-card overflow-y-auto">
      <div className="flex flex-col p-6">
        <Link href="/" className="mb-8 flex items-center gap-3">
          <ListTodo className="size-8 text-primary" />
          <span className="text-xl font-bold text-foreground">错题本</span>
        </Link>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              <item.icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
