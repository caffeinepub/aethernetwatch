import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useRecentEvents } from "../hooks/useBackend";

const EVENT_TYPE_COLORS: Record<string, string> = {
  normal: "#3B82F6",
  login_attempt: "#F59E0B",
  failed_login: "#F97316",
  data_transfer: "#8B5CF6",
  port_scan: "#EF4444",
};

function formatTs(ts: bigint): string {
  return new Date(Number(ts)).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

function formatBytes(b: bigint): string {
  const n = Number(b);
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} GB`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)} MB`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)} KB`;
  return `${n} B`;
}

export function Logs() {
  const { data: events = [], isLoading } = useRecentEvents(200n);
  const [search, setSearch] = useState("");

  const filtered = events
    .filter(
      (e) =>
        !search ||
        e.sourceIP.includes(search) ||
        e.destIP.includes(search) ||
        e.protocol.toLowerCase().includes(search.toLowerCase()) ||
        e.country.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

  return (
    <div className="space-y-4 animate-fade-in-up">
      <div
        className="rounded-xl p-4"
        style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
      >
        <Input
          data-ocid="logs.search_input"
          placeholder="Search by IP, protocol, country..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm h-8 text-xs"
          style={{
            background: "#0A1422",
            border: "1px solid #1C2A40",
            color: "#E6EEF9",
          }}
        />
      </div>

      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr
                style={{
                  background: "#0A1422",
                  borderBottom: "1px solid #1C2A40",
                }}
              >
                {[
                  "#",
                  "Time",
                  "Source IP",
                  "Dest IP",
                  "Protocol",
                  "Country",
                  "Bytes",
                  "Event Type",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left font-semibold tracking-wider"
                    style={{ color: "#6F819B" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center"
                    style={{ color: "#6F819B" }}
                    data-ocid="logs.loading_state"
                  >
                    Loading events...
                  </td>
                </tr>
              )}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center"
                    style={{ color: "#6F819B" }}
                    data-ocid="logs.empty_state"
                  >
                    No events found
                  </td>
                </tr>
              )}
              {filtered.map((event, i) => (
                <tr
                  key={event.id.toString()}
                  data-ocid={`logs.item.${i + 1}`}
                  className="hover:bg-white/[0.02] transition-colors"
                  style={{ borderBottom: "1px solid #1C2A4050" }}
                >
                  <td
                    className="px-4 py-2.5 font-mono"
                    style={{ color: "#6F819B" }}
                  >
                    {i + 1}
                  </td>
                  <td
                    className="px-4 py-2.5 font-mono whitespace-nowrap"
                    style={{ color: "#6F819B" }}
                  >
                    {formatTs(event.timestamp)}
                  </td>
                  <td
                    className="px-4 py-2.5 font-mono"
                    style={{ color: "#9AAAC0" }}
                  >
                    {event.sourceIP}
                  </td>
                  <td
                    className="px-4 py-2.5 font-mono"
                    style={{ color: "#9AAAC0" }}
                  >
                    {event.destIP}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold"
                      style={{
                        background: "rgba(47,125,255,0.15)",
                        color: "#2F7DFF",
                      }}
                    >
                      {event.protocol}
                    </span>
                  </td>
                  <td className="px-4 py-2.5" style={{ color: "#9AAAC0" }}>
                    {event.country}
                  </td>
                  <td
                    className="px-4 py-2.5 font-mono"
                    style={{ color: "#E6EEF9" }}
                  >
                    {formatBytes(event.bytes)}
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold"
                      style={{
                        background: `${EVENT_TYPE_COLORS[event.eventType] ?? "#6F819B"}20`,
                        color: EVENT_TYPE_COLORS[event.eventType] ?? "#6F819B",
                      }}
                    >
                      {event.eventType.replace(/_/g, " ")}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
