import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle, Filter } from "lucide-react";
import { useState } from "react";
import { useAcknowledgeAlert, useAlerts } from "../hooks/useBackend";

const SEVERITY_STYLES: Record<string, { bg: string; color: string }> = {
  critical: { bg: "rgba(239,68,68,0.15)", color: "#EF4444" },
  high: { bg: "rgba(249,115,22,0.15)", color: "#F97316" },
  medium: { bg: "rgba(245,158,11,0.15)", color: "#F59E0B" },
  low: { bg: "rgba(59,130,246,0.15)", color: "#3B82F6" },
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

export function Alerts() {
  const { data: alerts = [], isLoading } = useAlerts(false);
  const { mutate: ack, isPending } = useAcknowledgeAlert();
  const [severityFilter, setSeverityFilter] = useState("all");
  const [ipSearch, setIpSearch] = useState("");

  const filtered = alerts
    .filter((a) => severityFilter === "all" || a.severity === severityFilter)
    .filter((a) => !ipSearch || a.sourceIP.includes(ipSearch))
    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp));

  return (
    <div className="space-y-4 animate-fade-in-up">
      {/* Filters */}
      <div
        className="rounded-xl p-4 flex flex-wrap items-center gap-3"
        style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
      >
        <Filter size={14} style={{ color: "#6F819B" }} />
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger
            data-ocid="alerts.severity.select"
            className="w-36 h-8 text-xs"
            style={{
              background: "#0A1422",
              border: "1px solid #1C2A40",
              color: "#E6EEF9",
            }}
          >
            <SelectValue placeholder="Severity" />
          </SelectTrigger>
          <SelectContent
            style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
          >
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Input
          data-ocid="alerts.ip.search_input"
          placeholder="Search by IP..."
          value={ipSearch}
          onChange={(e) => setIpSearch(e.target.value)}
          className="w-44 h-8 text-xs font-mono"
          style={{
            background: "#0A1422",
            border: "1px solid #1C2A40",
            color: "#E6EEF9",
          }}
        />

        <div className="ml-auto flex items-center gap-2">
          <Badge
            style={{
              background: "rgba(239,68,68,0.15)",
              color: "#EF4444",
              border: "none",
            }}
          >
            {
              alerts.filter((a) => a.severity === "critical" && !a.acknowledged)
                .length
            }{" "}
            Critical
          </Badge>
          <Badge
            style={{
              background: "rgba(249,115,22,0.15)",
              color: "#F97316",
              border: "none",
            }}
          >
            {
              alerts.filter((a) => a.severity === "high" && !a.acknowledged)
                .length
            }{" "}
            High
          </Badge>
        </div>
      </div>

      {/* Table */}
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
                  "Severity",
                  "Type",
                  "Source IP",
                  "Details",
                  "Time",
                  "Action",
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
                    colSpan={6}
                    className="px-4 py-8 text-center"
                    style={{ color: "#6F819B" }}
                    data-ocid="alerts.loading_state"
                  >
                    Loading alerts...
                  </td>
                </tr>
              )}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center"
                    style={{ color: "#6F819B" }}
                    data-ocid="alerts.empty_state"
                  >
                    No alerts match the current filters
                  </td>
                </tr>
              )}
              {filtered.map((alert, i) => {
                const sev =
                  SEVERITY_STYLES[alert.severity] ?? SEVERITY_STYLES.low;
                return (
                  <tr
                    key={alert.id.toString()}
                    data-ocid={`alerts.item.${i + 1}`}
                    style={{
                      borderBottom: "1px solid #1C2A4060",
                      opacity: alert.acknowledged ? 0.45 : 1,
                      transition: "opacity 0.2s",
                    }}
                  >
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold uppercase"
                        style={{ background: sev.bg, color: sev.color }}
                      >
                        {alert.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ color: "#E6EEF9" }}>
                      {alert.alertType.replace(/_/g, " ")}
                    </td>
                    <td
                      className="px-4 py-3 font-mono"
                      style={{ color: "#9AAAC0" }}
                    >
                      {alert.sourceIP}
                    </td>
                    <td
                      className="px-4 py-3 max-w-[240px]"
                      style={{ color: "#9AAAC0" }}
                    >
                      <span className="truncate block">{alert.details}</span>
                    </td>
                    <td
                      className="px-4 py-3 font-mono whitespace-nowrap"
                      style={{ color: "#6F819B" }}
                    >
                      {formatTs(alert.timestamp)}
                    </td>
                    <td className="px-4 py-3">
                      {!alert.acknowledged ? (
                        <Button
                          data-ocid={`alerts.confirm_button.${i + 1}`}
                          size="sm"
                          onClick={() => ack(alert.id)}
                          disabled={isPending}
                          className="h-6 text-[10px] px-2"
                          style={{
                            background: "rgba(16,185,129,0.15)",
                            color: "#10B981",
                            border: "1px solid rgba(16,185,129,0.3)",
                          }}
                        >
                          <CheckCircle size={10} className="mr-1" />
                          Ack
                        </Button>
                      ) : (
                        <span
                          className="text-[10px]"
                          style={{ color: "#10B981" }}
                        >
                          ✓ Acked
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
