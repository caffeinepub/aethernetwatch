import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRecentEvents } from "../hooks/useBackend";

const PROTOCOL_COLORS: Record<string, string> = {
  HTTP: "#2F7DFF",
  HTTPS: "#35C6FF",
  SSH: "#8B5CF6",
  FTP: "#F59E0B",
  DNS: "#10B981",
  SMTP: "#EC4899",
  RDP: "#EF4444",
};

interface TrafficPoint {
  time: string;
  bytes: number;
  events: number;
}

export function Traffic() {
  const { data: events = [] } = useRecentEvents(200n);
  const [trafficHistory, setTrafficHistory] = useState<TrafficPoint[]>([]);

  // Build last 20 data points from events
  useEffect(() => {
    if (events.length === 0) return;
    const sorted = [...events].sort(
      (a, b) => Number(a.timestamp) - Number(b.timestamp),
    );
    const buckets: TrafficPoint[] = [];
    const bucketSize = Math.ceil(sorted.length / 20);
    for (let i = 0; i < 20; i++) {
      const slice = sorted.slice(i * bucketSize, (i + 1) * bucketSize);
      const bytes = slice.reduce((s, e) => s + Number(e.bytes), 0);
      const t = slice[0]?.timestamp ?? BigInt(Date.now());
      buckets.push({
        time: new Date(Number(t)).toLocaleTimeString("en-US", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        bytes: Math.round(bytes / 1024),
        events: slice.length,
      });
    }
    setTrafficHistory(buckets);
  }, [events]);

  // Protocol counts
  const protoCounts: Record<string, number> = {};
  for (const e of events) {
    protoCounts[e.protocol] = (protoCounts[e.protocol] ?? 0) + 1;
  }
  const protoData = Object.entries(protoCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count }));

  const tooltipStyle = {
    background: "#0F1A2B",
    border: "1px solid #1C2A40",
    color: "#E6EEF9",
    fontSize: 12,
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div
        className="rounded-xl p-5"
        style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
      >
        <div
          className="text-sm font-semibold mb-4"
          style={{ color: "#E6EEF9" }}
        >
          Network Traffic Volume (KB)
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={trafficHistory}>
            <defs>
              <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#2F7DFF" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#2F7DFF" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1C2A40" />
            <XAxis
              dataKey="time"
              stroke="#6F819B"
              tick={{ fontSize: 10, fill: "#6F819B" }}
            />
            <YAxis stroke="#6F819B" tick={{ fontSize: 10, fill: "#6F819B" }} />
            <Tooltip contentStyle={tooltipStyle} />
            <Area
              type="monotone"
              dataKey="bytes"
              stroke="#2F7DFF"
              strokeWidth={2}
              fill="url(#blueGrad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          className="rounded-xl p-5"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <div
            className="text-sm font-semibold mb-4"
            style={{ color: "#E6EEF9" }}
          >
            Protocol Distribution
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={protoData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1C2A40" />
              <XAxis
                dataKey="name"
                stroke="#6F819B"
                tick={{ fontSize: 11, fill: "#6F819B" }}
              />
              <YAxis
                stroke="#6F819B"
                tick={{ fontSize: 10, fill: "#6F819B" }}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {protoData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={PROTOCOL_COLORS[entry.name] ?? "#9AAAC0"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div
          className="rounded-xl p-5"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <div
            className="text-sm font-semibold mb-4"
            style={{ color: "#E6EEF9" }}
          >
            Top Source IPs
          </div>
          <div className="space-y-3">
            {Object.entries(
              events.reduce<Record<string, number>>((acc, e) => {
                acc[e.sourceIP] = (acc[e.sourceIP] ?? 0) + 1;
                return acc;
              }, {}),
            )
              .sort((a, b) => b[1] - a[1])
              .slice(0, 6)
              .map(([ip, count], idx) => {
                const pct = Math.round((count / (events.length || 1)) * 100);
                return (
                  <div key={ip} data-ocid={`traffic.source.item.${idx + 1}`}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-mono" style={{ color: "#E6EEF9" }}>
                        {ip}
                      </span>
                      <span style={{ color: "#6F819B" }}>
                        {count} events ({pct}%)
                      </span>
                    </div>
                    <div
                      className="w-full h-1 rounded-full"
                      style={{ background: "#1C2A40" }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, background: "#2F7DFF" }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
