import { useCallback, useEffect, useState } from "react";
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

const TARGET_NAMES: Record<string, string> = {
  "10.0.0.1": "Web Server",
  "10.0.0.2": "DB Server",
  "10.0.0.3": "Mail Server",
  "10.0.0.4": "File Server",
};

interface SankeyNode {
  id: string;
  label: string;
  x: number;
  y: number;
  height: number;
  color: string;
}

interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color: string;
}

const W = 520;
const H = 280;
const NODE_W = 12;
const COL_SOURCES = 40;
const COL_PROTOCOLS = 220;
const COL_TARGETS = 440;

export function SankeyChart() {
  const { data: events = [] } = useRecentEvents(100n);
  const [opacity, setOpacity] = useState(1);

  const buildGraph = useCallback(() => {
    const srcCounts: Record<string, number> = {};
    const protoCounts: Record<string, number> = {};
    const targetCounts: Record<string, number> = {};
    const srcProto: Record<string, Record<string, number>> = {};
    const protoTarget: Record<string, Record<string, number>> = {};

    for (const e of events) {
      const src = e.sourceIP;
      const proto = e.protocol;
      const tgt = e.destIP;

      srcCounts[src] = (srcCounts[src] ?? 0) + 1;
      protoCounts[proto] = (protoCounts[proto] ?? 0) + 1;
      targetCounts[tgt] = (targetCounts[tgt] ?? 0) + 1;

      if (!srcProto[src]) srcProto[src] = {};
      srcProto[src][proto] = (srcProto[src][proto] ?? 0) + 1;

      if (!protoTarget[proto]) protoTarget[proto] = {};
      protoTarget[proto][tgt] = (protoTarget[proto][tgt] ?? 0) + 1;
    }

    const topSources = Object.entries(srcCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([ip]) => ip);

    const topProtocols = Object.entries(protoCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([p]) => p);

    const topTargets = Object.entries(targetCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([t]) => t);

    const totalH = H - 40;
    const padding = 8;

    const srcTotal =
      topSources.reduce((s, k) => s + (srcCounts[k] ?? 0), 0) || 1;
    let srcY = 20;
    const sourceNodes: SankeyNode[] = topSources.map((ip) => {
      const h = Math.max(
        16,
        ((srcCounts[ip] ?? 0) / srcTotal) * totalH - padding,
      );
      const node: SankeyNode = {
        id: ip,
        label: ip.length > 14 ? `${ip.slice(0, 12)}...` : ip,
        x: COL_SOURCES,
        y: srcY,
        height: h,
        color: "#9AAAC0",
      };
      srcY += h + padding;
      return node;
    });

    const protoTotal =
      topProtocols.reduce((s, k) => s + (protoCounts[k] ?? 0), 0) || 1;
    let protoY = 20;
    const protocolNodes: SankeyNode[] = topProtocols.map((p) => {
      const h = Math.max(
        16,
        ((protoCounts[p] ?? 0) / protoTotal) * totalH - padding,
      );
      const node: SankeyNode = {
        id: p,
        label: p,
        x: COL_PROTOCOLS,
        y: protoY,
        height: h,
        color: PROTOCOL_COLORS[p] ?? "#9AAAC0",
      };
      protoY += h + padding;
      return node;
    });

    const tgtTotal =
      topTargets.reduce((s, k) => s + (targetCounts[k] ?? 0), 0) || 1;
    let tgtY = 20;
    const targetNodes: SankeyNode[] = topTargets.map((t) => {
      const h = Math.max(
        16,
        ((targetCounts[t] ?? 0) / tgtTotal) * totalH - padding,
      );
      const node: SankeyNode = {
        id: t,
        label: TARGET_NAMES[t] ?? t,
        x: COL_TARGETS,
        y: tgtY,
        height: h,
        color: "#10B981",
      };
      tgtY += h + padding;
      return node;
    });

    const links: SankeyLink[] = [];
    for (const src of topSources) {
      for (const proto of topProtocols) {
        const v = srcProto[src]?.[proto] ?? 0;
        if (v > 0) {
          links.push({
            source: src,
            target: proto,
            value: v,
            color: PROTOCOL_COLORS[proto] ?? "#9AAAC0",
          });
        }
      }
    }
    for (const proto of topProtocols) {
      for (const tgt of topTargets) {
        const v = protoTarget[proto]?.[tgt] ?? 0;
        if (v > 0) {
          links.push({
            source: proto,
            target: tgt,
            value: v,
            color: PROTOCOL_COLORS[proto] ?? "#9AAAC0",
          });
        }
      }
    }

    return { sourceNodes, protocolNodes, targetNodes, links };
  }, [events]);

  const [graph, setGraph] = useState(() => buildGraph());

  useEffect(() => {
    setOpacity(0);
    const t = setTimeout(() => {
      setGraph(buildGraph());
      setOpacity(1);
    }, 300);
    return () => clearTimeout(t);
  }, [buildGraph]);

  const allNodes = [
    ...graph.sourceNodes,
    ...graph.protocolNodes,
    ...graph.targetNodes,
  ];
  const nodeMap = new Map(allNodes.map((n) => [n.id, n]));

  const renderLink = (link: SankeyLink, i: number) => {
    const src = nodeMap.get(link.source);
    const tgt = nodeMap.get(link.target);
    if (!src || !tgt) return null;
    const x1 = src.x + NODE_W;
    const y1 = src.y + src.height / 2;
    const x2 = tgt.x;
    const y2 = tgt.y + tgt.height / 2;
    const cx = (x1 + x2) / 2;
    const strokeW = Math.max(1, Math.min(6, link.value / 3));
    return (
      <path
        key={`link-${i}`}
        d={`M${x1},${y1} C${cx},${y1} ${cx},${y2} ${x2},${y2}`}
        fill="none"
        stroke={link.color}
        strokeWidth={strokeW}
        strokeOpacity={0.35}
      />
    );
  };

  return (
    <div
      className="rounded-xl p-4"
      style={{ background: "#0F1A2B", border: "1px solid #1C2A40" }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-semibold" style={{ color: "#E6EEF9" }}>
          Traffic Flow (Sankey)
        </span>
        <div className="flex gap-4 text-[10px]" style={{ color: "#6F819B" }}>
          <span>Sources</span>
          <span>Protocols</span>
          <span>Targets</span>
        </div>
      </div>
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        style={{ transition: "opacity 0.3s", opacity }}
        aria-label="Network traffic flow Sankey diagram"
        role="img"
      >
        <title>Network Traffic Flow</title>
        {graph.links.map((l, i) => renderLink(l, i))}
        {allNodes.map((node) => (
          <g key={node.id}>
            <rect
              x={node.x}
              y={node.y}
              width={NODE_W}
              height={node.height}
              rx={2}
              fill={node.color}
              fillOpacity={0.8}
            />
            <text
              x={node.x < 200 ? node.x - 4 : node.x + NODE_W + 4}
              y={node.y + node.height / 2 + 4}
              textAnchor={node.x < 200 ? "end" : "start"}
              fontSize={9}
              fill="#9AAAC0"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
