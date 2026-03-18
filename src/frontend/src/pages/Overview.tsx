import { Activity, AlertTriangle, Ban, ShieldAlert } from "lucide-react";
import { AlertFeed } from "../components/AlertFeed";
import { SankeyChart } from "../components/SankeyChart";
import { StatCard } from "../components/StatCard";
import { ThreatDetection } from "../components/ThreatDetection";
import { useSystemStats } from "../hooks/useBackend";

function formatBig(n: bigint | undefined): string {
  if (n === undefined) return "—";
  const num = Number(n);
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

export function Overview() {
  const { data: stats, isLoading } = useSystemStats();

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          data-ocid="overview.total_events.card"
          icon={<Activity size={18} />}
          label="Total Events"
          value={isLoading ? "..." : formatBig(stats?.totalEvents)}
          trend="+12%"
          trendUp={true}
          accentColor="#2F7DFF"
        />
        <StatCard
          data-ocid="overview.active_alerts.card"
          icon={<AlertTriangle size={18} />}
          label="Active Alerts"
          value={isLoading ? "..." : formatBig(stats?.activeAlerts)}
          trend="+3"
          trendUp={false}
          accentColor="#F97316"
        />
        <StatCard
          data-ocid="overview.blocked_ips.card"
          icon={<Ban size={18} />}
          label="Blocked IPs"
          value={isLoading ? "..." : formatBig(stats?.blockedIPs)}
          trend="+1"
          trendUp={true}
          accentColor="#EF4444"
        />
        <StatCard
          data-ocid="overview.threats_detected.card"
          icon={<ShieldAlert size={18} />}
          label="Threats Detected"
          value={isLoading ? "..." : formatBig(stats?.threatsDetected)}
          trend="+5"
          trendUp={false}
          accentColor="#8B5CF6"
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <SankeyChart />
          <AlertFeed />
        </div>
        <div className="space-y-6">
          <ThreatDetection />
          {/* System architecture info */}
          <div
            className="rounded-xl p-4"
            style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
          >
            <div
              className="text-sm font-semibold mb-3"
              style={{ color: "#E6EEF9" }}
            >
              System Architecture
            </div>
            <div className="space-y-2">
              {[
                {
                  layer: "Data Collection",
                  status: "active",
                  desc: "Packet capture, log aggregation",
                },
                {
                  layer: "Processing Layer",
                  status: "active",
                  desc: "Event normalization, enrichment",
                },
                {
                  layer: "Detection Engine",
                  status: "active",
                  desc: "Rule-based + ML analysis",
                },
                {
                  layer: "Alert System",
                  status: "active",
                  desc: "Email, SMS, dashboard alerts",
                },
              ].map((item) => (
                <div key={item.layer} className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 mt-1.5 flex-shrink-0" />
                  <div>
                    <div
                      className="text-xs font-medium"
                      style={{ color: "#E6EEF9" }}
                    >
                      {item.layer}
                    </div>
                    <div className="text-[10px]" style={{ color: "#6F819B" }}>
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
