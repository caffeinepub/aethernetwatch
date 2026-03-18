import {
  Activity,
  Bell,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldAlert,
  Wifi,
} from "lucide-react";

type Page = "overview" | "traffic" | "threats" | "alerts" | "logs" | "settings";

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { id: Page; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "traffic", label: "Traffic", icon: <Activity size={18} /> },
  { id: "threats", label: "Threats", icon: <ShieldAlert size={18} /> },
  { id: "alerts", label: "Alerts", icon: <Bell size={18} /> },
  { id: "logs", label: "Logs", icon: <ScrollText size={18} /> },
  { id: "settings", label: "Settings", icon: <Settings size={18} /> },
];

export function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside
      className="fixed left-0 top-0 h-screen w-[220px] flex flex-col z-40"
      style={{ background: "#0E1726", borderRight: "1px solid #1C2A40" }}
    >
      <div
        className="flex items-center gap-3 px-5 py-5"
        style={{ borderBottom: "1px solid #1C2A40" }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #2F7DFF, #35C6FF)" }}
        >
          <Wifi size={16} className="text-white" />
        </div>
        <div>
          <div
            className="text-xs font-bold tracking-wider"
            style={{ color: "#E6EEF9" }}
          >
            AETHER
          </div>
          <div
            className="text-[10px] tracking-widest"
            style={{ color: "#6F819B" }}
          >
            NET WATCH
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        <div
          className="text-[10px] font-semibold tracking-widest px-3 mb-3"
          style={{ color: "#6F819B" }}
        >
          NAVIGATION
        </div>
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              type="button"
              key={item.id}
              data-ocid={`sidebar.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
              style={{
                background: isActive ? "rgba(47,125,255,0.15)" : "transparent",
                color: isActive ? "#2F7DFF" : "#9AAAC0",
                borderLeft: isActive
                  ? "2px solid #2F7DFF"
                  : "2px solid transparent",
              }}
            >
              <span style={{ color: isActive ? "#2F7DFF" : "#6F819B" }}>
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="px-4 py-4" style={{ borderTop: "1px solid #1C2A40" }}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs" style={{ color: "#6F819B" }}>
            System Active
          </span>
        </div>
        <div className="text-xs mt-1" style={{ color: "#6F819B" }}>
          All engines running
        </div>
      </div>
    </aside>
  );
}
