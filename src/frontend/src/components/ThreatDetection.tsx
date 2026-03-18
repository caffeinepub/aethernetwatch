import { Brain, Shield, Target } from "lucide-react";

interface DetectionEngine {
  name: string;
  type: string;
  value: number;
  color: string;
  icon: React.ReactNode;
  description: string;
}

const engines: DetectionEngine[] = [
  {
    name: "Rule-Based Detection",
    type: "Signature Matching",
    value: 87,
    color: "#2F7DFF",
    icon: <Shield size={14} />,
    description: "IDS rules, firewall patterns, known threat signatures",
  },
  {
    name: "Anomaly Detection",
    type: "Statistical Analysis",
    value: 73,
    color: "#35C6FF",
    icon: <Target size={14} />,
    description: "Baseline deviations, unusual traffic patterns",
  },
  {
    name: "ML Behavioral Model",
    type: "Deep Learning",
    value: 91,
    color: "#8B5CF6",
    icon: <Brain size={14} />,
    description: "Neural network anomaly detection, zero-day threats",
  },
];

export function ThreatDetection() {
  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Brain size={14} style={{ color: "#8B5CF6" }} />
        <span className="text-sm font-semibold" style={{ color: "#E6EEF9" }}>
          Detection Engines
        </span>
      </div>
      <div className="space-y-4">
        {engines.map((engine) => (
          <div key={engine.name}>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span style={{ color: engine.color }}>{engine.icon}</span>
                <span
                  className="text-xs font-medium"
                  style={{ color: "#E6EEF9" }}
                >
                  {engine.name}
                </span>
              </div>
              <span
                className="text-xs font-mono font-bold"
                style={{ color: engine.color }}
              >
                {engine.value}%
              </span>
            </div>
            <div
              className="w-full h-1.5 rounded-full overflow-hidden"
              style={{ background: "#1C2A40" }}
            >
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${engine.value}%`,
                  background: `linear-gradient(90deg, ${engine.color}, ${engine.color}88)`,
                  boxShadow: `0 0 8px ${engine.color}66`,
                }}
              />
            </div>
            <div className="text-[10px] mt-1" style={{ color: "#6F819B" }}>
              {engine.description}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
