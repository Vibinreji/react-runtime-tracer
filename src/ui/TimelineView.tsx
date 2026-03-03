import React, { useMemo } from "react";
import type { TraceNode } from "../core/graphStore";

interface TimelineViewProps {
    nodes: TraceNode[];
}

const TYPE_COLORS: Record<string, string> = {
    component: "#6366f1",
    route: "#f59e0b",
    network: "#10b981",
};

const TYPE_ICONS: Record<string, string> = {
    component: "⚛",
    route: "🧭",
    network: "🌐",
};

export const TimelineView: React.FC<TimelineViewProps> = ({ nodes }) => {
    const sorted = useMemo(
        () => [...nodes].sort((a, b) => b.timestamp - a.timestamp),
        [nodes]
    );

    if (sorted.length === 0) {
        return React.createElement(
            "div",
            { style: { padding: 16, color: "#888", fontSize: 13, textAlign: "center" as const } },
            "No events yet. Interact with your app to see traces."
        );
    }

    return React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column" as const, gap: 2, maxHeight: 340, overflowY: "auto" as const } },
        sorted.map((node) =>
            React.createElement(
                "div",
                {
                    key: node.id,
                    style: {
                        display: "flex",
                        alignItems: "flex-start" as const,
                        gap: 10,
                        padding: "8px 12px",
                        borderLeft: `3px solid ${TYPE_COLORS[node.type] || "#555"}`,
                        background: "rgba(255,255,255,0.03)",
                        borderRadius: 4,
                        fontSize: 12,
                    },
                },
                React.createElement("span", { style: { fontSize: 14, flexShrink: 0 } }, TYPE_ICONS[node.type] || "·"),
                React.createElement(
                    "div",
                    { style: { flex: 1, minWidth: 0 } },
                    React.createElement(
                        "div",
                        { style: { fontWeight: 600, color: "#e2e8f0", marginBottom: 2 } },
                        formatLabel(node)
                    ),
                    React.createElement(
                        "div",
                        { style: { color: "#94a3b8", fontSize: 11, fontFamily: "monospace" } },
                        formatMeta(node)
                    )
                ),
                React.createElement(
                    "span",
                    { style: { color: "#64748b", fontSize: 10, fontFamily: "monospace", flexShrink: 0, whiteSpace: "nowrap" as const } },
                    formatTime(node.timestamp)
                )
            )
        )
    );
};

function formatLabel(node: TraceNode): string {
    if (node.type === "component") return node.metadata?.componentId || "Component";
    if (node.type === "route") return `→ ${node.metadata?.to || "unknown"}`;
    if (node.type === "network") return `${node.metadata?.method || "GET"} ${shortenUrl(node.metadata?.url || "")}`;
    return node.id;
}

function formatMeta(node: TraceNode): string {
    if (node.type === "component") {
        return `${node.metadata?.phase || "?"} · ${node.metadata?.actualDuration ?? "?"}ms`;
    }
    if (node.type === "route") {
        return `${node.metadata?.trigger || "manual"} · from ${node.metadata?.from || "/"}`;
    }
    if (node.type === "network") {
        const status = node.metadata?.status ? ` → ${node.metadata.status}` : "";
        const dur = node.metadata?.duration ? ` · ${node.metadata.duration}ms` : "";
        return `${node.metadata?.transport || "fetch"}${status}${dur}`;
    }
    return "";
}

function shortenUrl(url: string): string {
    try {
        const u = new URL(url, window.location.origin);
        return u.pathname + (u.search ? u.search.slice(0, 30) : "");
    } catch {
        return url.length > 50 ? url.slice(0, 50) + "…" : url;
    }
}

function formatTime(ts: number): string {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}:${d.getSeconds().toString().padStart(2, "0")}.${d.getMilliseconds().toString().padStart(3, "0")}`;
}
