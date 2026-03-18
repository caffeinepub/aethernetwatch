import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  AlertTriangle,
  Brain,
  Database,
  Network,
  Server,
  Shield,
} from "lucide-react";
import { useDetectionRules, useToggleRule } from "../hooks/useBackend";

const CATEGORY_COLORS: Record<string, string> = {
  network: "#2F7DFF",
  authentication: "#F59E0B",
  data: "#8B5CF6",
  behavioral: "#10B981",
  threat: "#EF4444",
};

const ARCH_LAYERS = [
  {
    icon: <Network size={18} />,
    name: "Data Collection Layer",
    color: "#2F7DFF",
    items: [
      "Network packet capture (Scapy)",
      "Firewall log collection",
      "Server access logs",
      "Network flow data (NetFlow/sFlow)",
      "Syslog aggregation",
    ],
  },
  {
    icon: <Database size={18} />,
    name: "Processing & Analysis Layer",
    color: "#35C6FF",
    items: [
      "Event normalization",
      "Log parsing & enrichment",
      "GeoIP lookup",
      "Threat intelligence feeds",
      "Correlation engine",
    ],
  },
  {
    icon: <Brain size={18} />,
    name: "Detection Engine",
    color: "#8B5CF6",
    items: [
      "Rule-based detection (IDS rules)",
      "Statistical anomaly detection",
      "ML behavioral models",
      "Signature matching",
      "Zero-day threat detection",
    ],
  },
  {
    icon: <AlertTriangle size={18} />,
    name: "Alert & Response Layer",
    color: "#F97316",
    items: [
      "Dashboard notifications",
      "Email alerts (SMTP)",
      "SMS notifications (Twilio)",
      "SOAR integration",
      "Incident ticket creation",
    ],
  },
];

const SAMPLE_RULES = [
  {
    id: 1n,
    name: "Brute Force Detection",
    enabled: true,
    category: "authentication",
    triggerCount: 47n,
  },
  {
    id: 2n,
    name: "Port Scan Detection",
    enabled: true,
    category: "network",
    triggerCount: 23n,
  },
  {
    id: 3n,
    name: "Large Data Exfiltration",
    enabled: true,
    category: "data",
    triggerCount: 12n,
  },
  {
    id: 4n,
    name: "Unusual Login Location",
    enabled: true,
    category: "authentication",
    triggerCount: 31n,
  },
  {
    id: 5n,
    name: "ML Behavioral Anomaly",
    enabled: true,
    category: "behavioral",
    triggerCount: 8n,
  },
  {
    id: 6n,
    name: "Known Bad IP Blacklist",
    enabled: false,
    category: "threat",
    triggerCount: 156n,
  },
  {
    id: 7n,
    name: "DNS Tunneling Detection",
    enabled: true,
    category: "network",
    triggerCount: 5n,
  },
  {
    id: 8n,
    name: "Lateral Movement Detection",
    enabled: false,
    category: "behavioral",
    triggerCount: 3n,
  },
];

export function Settings() {
  const { data: rules, isLoading } = useDetectionRules();
  const { mutate: toggle } = useToggleRule();

  const displayRules = rules && rules.length > 0 ? rules : SAMPLE_RULES;

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Detection rules */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
      >
        <div
          className="flex items-center gap-2 px-5 py-4"
          style={{ borderBottom: "1px solid #1C2A40" }}
        >
          <Shield size={14} style={{ color: "#2F7DFF" }} />
          <span className="text-sm font-semibold" style={{ color: "#E6EEF9" }}>
            Detection Rules
          </span>
          <Badge
            style={{
              background: "rgba(47,125,255,0.15)",
              color: "#2F7DFF",
              border: "none",
              marginLeft: "auto",
            }}
          >
            {displayRules.filter((r) => r.enabled).length} Active
          </Badge>
        </div>
        <div className="divide-y" style={{ borderColor: "#1C2A4060" }}>
          {isLoading && (
            <div
              className="px-5 py-4 text-sm"
              style={{ color: "#6F819B" }}
              data-ocid="settings.rules.loading_state"
            >
              Loading rules...
            </div>
          )}
          {displayRules.map((rule, i) => {
            const catColor = CATEGORY_COLORS[rule.category] ?? "#9AAAC0";
            return (
              <div
                key={rule.id.toString()}
                data-ocid={`settings.rule.item.${i + 1}`}
                className="flex items-center gap-4 px-5 py-4"
              >
                <Switch
                  data-ocid={`settings.rule.toggle.${i + 1}`}
                  checked={rule.enabled}
                  onCheckedChange={() => toggle(rule.id)}
                />
                <div className="flex-1 min-w-0">
                  <div
                    className="text-sm font-medium"
                    style={{ color: rule.enabled ? "#E6EEF9" : "#6F819B" }}
                  >
                    {rule.name}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "#6F819B" }}>
                    Triggered {rule.triggerCount.toString()} times
                  </div>
                </div>
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full font-semibold"
                  style={{ background: `${catColor}20`, color: catColor }}
                >
                  {rule.category}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Architecture */}
      <div
        className="rounded-xl p-5"
        style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
      >
        <div className="flex items-center gap-2 mb-5">
          <Server size={14} style={{ color: "#35C6FF" }} />
          <span className="text-sm font-semibold" style={{ color: "#E6EEF9" }}>
            System Architecture
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ARCH_LAYERS.map((layer) => (
            <div
              key={layer.name}
              className="p-4 rounded-lg"
              style={{
                background: "#0A1422",
                border: `1px solid ${layer.color}30`,
              }}
            >
              <div className="flex items-center gap-2 mb-3">
                <span style={{ color: layer.color }}>{layer.icon}</span>
                <span
                  className="text-xs font-semibold"
                  style={{ color: layer.color }}
                >
                  {layer.name}
                </span>
              </div>
              <ul className="space-y-1">
                {layer.items.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-2 text-xs"
                    style={{ color: "#9AAAC0" }}
                  >
                    <div
                      className="w-1 h-1 rounded-full flex-shrink-0"
                      style={{ background: layer.color }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
