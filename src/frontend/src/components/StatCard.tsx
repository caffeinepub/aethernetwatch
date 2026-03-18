import type { ReactNode } from "react";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  trend?: string;
  trendUp?: boolean;
  accentColor?: string;
  "data-ocid"?: string;
}

export function StatCard({
  icon,
  label,
  value,
  trend,
  trendUp,
  accentColor = "#2F7DFF",
  "data-ocid": ocid,
}: StatCardProps) {
  return (
    <div
      data-ocid={ocid}
      className="rounded-xl p-5 flex flex-col gap-3"
      style={{
        background: "#0F1A2B",
        border: "1px solid #1C2A40",
        boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
      }}
    >
      <div className="flex items-start justify-between">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: `${accentColor}20` }}
        >
          <span style={{ color: accentColor }}>{icon}</span>
        </div>
        {trend && (
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full"
            style={{
              background: trendUp
                ? "rgba(16,185,129,0.15)"
                : "rgba(239,68,68,0.15)",
              color: trendUp ? "#10B981" : "#EF4444",
            }}
          >
            {trend}
          </span>
        )}
      </div>
      <div>
        <div
          className="text-2xl font-bold font-mono"
          style={{ color: accentColor }}
        >
          {value}
        </div>
        <div className="text-xs mt-0.5" style={{ color: "#6F819B" }}>
          {label}
        </div>
      </div>
    </div>
  );
}
