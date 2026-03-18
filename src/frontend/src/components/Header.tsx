import { Bell, Search, Shield, User } from "lucide-react";
import { useAlerts } from "../hooks/useBackend";

type Page = "overview" | "traffic" | "threats" | "alerts" | "logs" | "settings";

interface HeaderProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
}

const PAGE_LABELS: Record<Page, string> = {
  overview: "Security Overview",
  traffic: "Network Traffic",
  threats: "Threat Intelligence",
  alerts: "Alert Center",
  logs: "Event Logs",
  settings: "System Settings",
};

export function Header({ activePage, onNavigate }: HeaderProps) {
  const { data: alerts } = useAlerts(true);
  const unacknowledgedCount =
    alerts?.filter((a) => !a.acknowledged).length ?? 0;

  return (
    <header
      className="fixed top-0 left-[220px] right-0 h-16 flex items-center justify-between px-6 z-30"
      style={{ background: "#0E1726", borderBottom: "1px solid #1C2A40" }}
    >
      <div className="flex items-center gap-2">
        <Shield size={16} style={{ color: "#2F7DFF" }} />
        <h1 className="text-sm font-semibold" style={{ color: "#E6EEF9" }}>
          {PAGE_LABELS[activePage]}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <Search size={14} style={{ color: "#6F819B" }} />
          <span style={{ color: "#6F819B" }}>Search events...</span>
        </div>

        <button
          type="button"
          data-ocid="header.alerts.button"
          onClick={() => onNavigate("alerts")}
          className="relative p-2 rounded-lg transition-colors"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <Bell size={16} style={{ color: "#9AAAC0" }} />
          {unacknowledgedCount > 0 && (
            <span
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
              style={{ background: "#EF4444", color: "white" }}
            >
              {unacknowledgedCount > 9 ? "9+" : unacknowledgedCount}
            </span>
          )}
        </button>

        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: "linear-gradient(135deg, #2F7DFF, #8B5CF6)" }}
          >
            <User size={12} className="text-white" />
          </div>
          <span className="text-xs font-medium" style={{ color: "#9AAAC0" }}>
            Admin
          </span>
        </div>
      </div>
    </header>
  );
}
