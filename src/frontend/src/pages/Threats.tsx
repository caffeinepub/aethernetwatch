import { useAlerts } from "../hooks/useBackend";

const ATTACK_SOURCES = [
  { name: "China", cx: 580, cy: 160, country: "China", ip: "91.108.4.1" },
  { name: "Russia", cx: 620, cy: 120, country: "Russia", ip: "185.220.101.5" },
  {
    name: "North Korea",
    cx: 640,
    cy: 170,
    country: "North Korea",
    ip: "203.0.113.1",
  },
  { name: "Iran", cx: 540, cy: 180, country: "Iran", ip: "198.51.100.42" },
  { name: "Brazil", cx: 300, cy: 260, country: "Brazil", ip: "45.33.32.156" },
];

const TARGET = { cx: 200, cy: 170, name: "USA (Target)" };

const SEVERITY_COLORS: Record<string, string> = {
  critical: "#EF4444",
  high: "#F97316",
  medium: "#F59E0B",
  low: "#3B82F6",
};

export function Threats() {
  const { data: alerts = [] } = useAlerts(true);

  const recentAlerts = [...alerts]
    .filter((a) => !a.acknowledged)
    .sort((a, b) => Number(b.timestamp) - Number(a.timestamp))
    .slice(0, 8);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div
          className="xl:col-span-2 rounded-xl p-5"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <div
            className="text-sm font-semibold mb-4"
            style={{ color: "#E6EEF9" }}
          >
            Global Threat Map
          </div>
          <div className="relative w-full" style={{ paddingBottom: "50%" }}>
            <svg
              viewBox="0 0 800 400"
              className="absolute inset-0 w-full h-full"
              style={{ background: "#070B12", borderRadius: 8 }}
              aria-label="Global threat map showing attack sources"
              role="img"
            >
              <title>Global Threat Map</title>
              <path
                d="M80,80 L220,70 L240,100 L250,140 L230,180 L200,200 L170,220 L140,200 L110,180 L80,160 L70,130 Z"
                fill="#1C2A40"
                stroke="#2A3A52"
                strokeWidth="1"
              />
              <path
                d="M200,230 L260,220 L290,240 L310,280 L300,320 L280,350 L250,360 L220,340 L210,300 L190,270 Z"
                fill="#1C2A40"
                stroke="#2A3A52"
                strokeWidth="1"
              />
              <path
                d="M380,60 L450,50 L480,70 L490,100 L460,120 L430,130 L400,120 L370,100 Z"
                fill="#1C2A40"
                stroke="#2A3A52"
                strokeWidth="1"
              />
              <path
                d="M390,140 L460,130 L490,150 L510,200 L500,260 L470,290 L430,280 L400,250 L380,200 L370,160 Z"
                fill="#1C2A40"
                stroke="#2A3A52"
                strokeWidth="1"
              />
              <path
                d="M490,50 L700,40 L730,80 L720,140 L680,160 L620,170 L560,160 L520,140 L490,110 Z"
                fill="#1C2A40"
                stroke="#2A3A52"
                strokeWidth="1"
              />
              <path
                d="M620,230 L700,220 L720,250 L710,280 L680,290 L640,280 L620,260 Z"
                fill="#1C2A40"
                stroke="#2A3A52"
                strokeWidth="1"
              />

              {ATTACK_SOURCES.map((src) => (
                <g key={`arc-${src.name}`}>
                  <path
                    d={`M${src.cx},${src.cy} Q${(src.cx + TARGET.cx) / 2},${Math.min(src.cy, TARGET.cy) - 60} ${TARGET.cx},${TARGET.cy}`}
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="1.5"
                    strokeOpacity={0.5}
                    strokeDasharray="4 4"
                  />
                </g>
              ))}

              {ATTACK_SOURCES.map((src) => (
                <g key={`node-${src.name}`}>
                  <circle
                    cx={src.cx}
                    cy={src.cy}
                    r={10}
                    fill="#EF4444"
                    fillOpacity={0.15}
                  />
                  <circle
                    cx={src.cx}
                    cy={src.cy}
                    r={6}
                    fill="#EF4444"
                    fillOpacity={0.4}
                  >
                    <animate
                      attributeName="r"
                      values="6;10;6"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="fill-opacity"
                      values="0.4;0.1;0.4"
                      dur="2s"
                      repeatCount="indefinite"
                    />
                  </circle>
                  <circle cx={src.cx} cy={src.cy} r={4} fill="#EF4444" />
                  <text
                    x={src.cx + 8}
                    y={src.cy + 4}
                    fontSize={8}
                    fill="#EF4444"
                    fontFamily="Inter"
                  >
                    {src.name}
                  </text>
                </g>
              ))}

              <circle
                cx={TARGET.cx}
                cy={TARGET.cy}
                r={12}
                fill="#10B981"
                fillOpacity={0.2}
              >
                <animate
                  attributeName="r"
                  values="12;16;12"
                  dur="3s"
                  repeatCount="indefinite"
                />
              </circle>
              <circle
                cx={TARGET.cx}
                cy={TARGET.cy}
                r={6}
                fill="#10B981"
                fillOpacity={0.6}
              />
              <circle cx={TARGET.cx} cy={TARGET.cy} r={3} fill="#10B981" />
              <text
                x={TARGET.cx + 10}
                y={TARGET.cy + 4}
                fontSize={8}
                fill="#10B981"
                fontFamily="Inter"
              >
                USA
              </text>
            </svg>
          </div>
          <div className="flex gap-4 mt-3 text-xs" style={{ color: "#6F819B" }}>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              Attack Source
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className="w-2 h-2 rounded-full"
                style={{ background: "#10B981" }}
              />
              Protected Target
            </div>
          </div>
        </div>

        <div
          className="rounded-xl p-4 flex flex-col"
          style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
        >
          <div
            className="text-sm font-semibold mb-3"
            style={{ color: "#E6EEF9" }}
          >
            Active Threats
          </div>
          <div
            className="space-y-2 overflow-y-auto scrollbar-thin flex-1"
            style={{ maxHeight: 360 }}
          >
            {ATTACK_SOURCES.map((src, i) => (
              <div
                key={src.name}
                data-ocid={`threats.source.item.${i + 1}`}
                className="p-3 rounded-lg"
                style={{ background: "#0A1422", border: "1px solid #1C2A40" }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span
                    className="text-xs font-semibold"
                    style={{ color: "#E6EEF9" }}
                  >
                    {src.country}
                  </span>
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded"
                    style={{
                      background: "rgba(239,68,68,0.15)",
                      color: "#EF4444",
                    }}
                  >
                    HIGH
                  </span>
                </div>
                <div
                  className="text-[10px] font-mono"
                  style={{ color: "#9AAAC0" }}
                >
                  {src.ip}
                </div>
              </div>
            ))}

            {recentAlerts.length > 0 && (
              <>
                <div
                  className="text-[10px] font-semibold tracking-wider pt-2"
                  style={{ color: "#6F819B" }}
                >
                  RECENT DETECTIONS
                </div>
                {recentAlerts.map((alert, i) => (
                  <div
                    key={alert.id.toString()}
                    data-ocid={`threats.alert.item.${i + 1}`}
                    className="p-3 rounded-lg"
                    style={{
                      background: "#0A1422",
                      border: "1px solid #1C2A40",
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="text-xs font-medium truncate"
                        style={{ color: "#E6EEF9" }}
                      >
                        {alert.alertType.replace(/_/g, " ")}
                      </span>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded flex-shrink-0 ml-1"
                        style={{
                          background: `${SEVERITY_COLORS[alert.severity] ?? "#3B82F6"}20`,
                          color: SEVERITY_COLORS[alert.severity] ?? "#3B82F6",
                        }}
                      >
                        {alert.severity.toUpperCase()}
                      </span>
                    </div>
                    <div
                      className="text-[10px] font-mono"
                      style={{ color: "#9AAAC0" }}
                    >
                      {alert.sourceIP}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
