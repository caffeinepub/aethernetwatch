import { AlertTriangle, CheckCircle } from "lucide-react";
import { useAcknowledgeAlert, useAlerts } from "../hooks/useBackend";

const SEVERITY_STYLES: Record<
  string,
  { bg: string; color: string; label: string }
> = {
  critical: { bg: "rgba(239,68,68,0.15)", color: "#EF4444", label: "CRITICAL" },
  high: { bg: "rgba(249,115,22,0.15)", color: "#F97316", label: "HIGH" },
  medium: { bg: "rgba(245,158,11,0.15)", color: "#F59E0B", label: "MEDIUM" },
  low: { bg: "rgba(59,130,246,0.15)", color: "#3B82F6", label: "LOW" },
};

function formatTime(ts: bigint): string {
  const date = new Date(Number(ts));
  return date.toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function AlertFeed() {
  const { data: alerts = [], isLoading } = useAlerts(false);
  const { mutate: ack } = useAcknowledgeAlert();

  const sorted = [...alerts]
    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
    .slice(0, 20);

  return (
    <div
      className="rounded-xl flex flex-col"
      style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
    >
      <div
        className="flex items-center justify-between px-4 py-3"
        style={{ borderBottom: "1px solid #1C2A40" }}
      >
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} style={{ color: "#F97316" }} />
          <span className="text-sm font-semibold" style={{ color: "#E6EEF9" }}>
            Live Alert Feed
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
          <span className="text-xs" style={{ color: "#6F819B" }}>
            LIVE
          </span>
        </div>
      </div>

      <div
        className="overflow-y-auto scrollbar-thin"
        style={{ maxHeight: "400px" }}
      >
        {isLoading && (
          <div
            data-ocid="alertfeed.loading_state"
            className="p-4 text-center text-sm"
            style={{ color: "#6F819B" }}
          >
            Loading alerts...
          </div>
        )}
        {!isLoading && sorted.length === 0 && (
          <div
            data-ocid="alertfeed.empty_state"
            className="p-8 text-center"
            style={{ color: "#6F819B" }}
          >
            <AlertTriangle size={24} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">No active alerts</p>
          </div>
        )}
        {sorted.map((alert, i) => {
          const style = SEVERITY_STYLES[alert.severity] ?? SEVERITY_STYLES.low;
          return (
            <div
              key={alert.id.toString()}
              data-ocid={`alertfeed.item.${i + 1}`}
              className="flex items-start gap-3 px-4 py-3 transition-opacity"
              style={{
                borderBottom: "1px solid #1C2A4080",
                opacity: alert.acknowledged ? 0.4 : 1,
              }}
            >
              <div
                className="mt-0.5 px-2 py-0.5 rounded text-[10px] font-bold flex-shrink-0"
                style={{ background: style.bg, color: style.color }}
              >
                {style.label}
              </div>
              <div className="flex-1 min-w-0">
                <div
                  className="text-xs font-medium truncate"
                  style={{ color: "#E6EEF9" }}
                >
                  {alert.alertType.replace(/_/g, " ").toUpperCase()}
                </div>
                <div
                  className="text-xs truncate mt-0.5"
                  style={{ color: "#6F819B" }}
                >
                  {alert.details}
                </div>
                <div
                  className="text-[10px] mt-0.5 font-mono"
                  style={{ color: "#9AAAC0" }}
                >
                  {alert.sourceIP} · {formatTime(alert.timestamp)}
                </div>
              </div>
              {!alert.acknowledged && (
                <button
                  type="button"
                  data-ocid={`alertfeed.confirm_button.${i + 1}`}
                  onClick={() => ack(alert.id)}
                  className="flex-shrink-0 p-1 rounded transition-colors hover:opacity-80"
                  title="Acknowledge"
                >
                  <CheckCircle size={14} style={{ color: "#10B981" }} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
