import React, { useMemo } from "react";
import type { TraceNode } from "../core/graphStore";

interface NetworkViewProps {
    nodes: TraceNode[];
}

const STATUS_COLORS: Record<string, string> = {
    "2": "#10b981",
    "3": "#6366f1",
    "4": "#f59e0b",
    "5": "#ef4444",
};

export const NetworkView: React.FC<NetworkViewProps> = ({ nodes }) => {
    const networkNodes = useMemo(
        () =>
            nodes
                .filter((n) => n.type === "network")
                .sort((a, b) => b.timestamp - a.timestamp),
        [nodes]
    );

    if (networkNodes.length === 0) {
        return React.createElement(
            "div",
            { style: { padding: 16, color: "#888", fontSize: 13, textAlign: "center" as const } },
            "No network requests captured yet."
        );
    }

    return React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column" as const, gap: 3, maxHeight: 340, overflowY: "auto" as const } },
        networkNodes.map((node) => {
            const status = node.metadata?.status;
            const statusStr = status ? String(status) : "";
            const statusColor =
                STATUS_COLORS[statusStr.charAt(0)] || "#64748b";

            return React.createElement(
                "div",
                {
                    key: node.id,
                    style: {
                        display: "flex",
                        alignItems: "center" as const,
                        gap: 10,
                        padding: "8px 12px",
                        background: "rgba(255,255,255,0.03)",
                        borderRadius: 4,
                        fontSize: 12,
                    },
                },
                // Method badge
                React.createElement(
                    "span",
                    {
                        style: {
                            fontFamily: "monospace",
                            fontWeight: 700,
                            fontSize: 10,
                            padding: "2px 6px",
                            borderRadius: 3,
                            background:
                                node.metadata?.method === "GET"
                                    ? "rgba(99,102,241,0.15)"
                                    : node.metadata?.method === "POST"
                                        ? "rgba(16,185,129,0.15)"
                                        : "rgba(245,158,11,0.15)",
                            color:
                                node.metadata?.method === "GET"
                                    ? "#818cf8"
                                    : node.metadata?.method === "POST"
                                        ? "#34d399"
                                        : "#fbbf24",
                            flexShrink: 0,
                        },
                    },
                    node.metadata?.method || "GET"
                ),
                // URL
                React.createElement(
                    "span",
                    {
                        style: {
                            flex: 1,
                            color: "#e2e8f0",
                            fontFamily: "monospace",
                            fontSize: 11,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap" as const,
                        },
                    },
                    shortenUrl(node.metadata?.url || "")
                ),
                // Status
                status !== undefined &&
                React.createElement(
                    "span",
                    {
                        style: {
                            fontFamily: "monospace",
                            fontWeight: 600,
                            fontSize: 11,
                            color: statusColor,
                            flexShrink: 0,
                        },
                    },
                    statusStr
                ),
                // Duration
                node.metadata?.duration !== undefined &&
                React.createElement(
                    "span",
                    {
                        style: {
                            fontFamily: "monospace",
                            fontSize: 10,
                            color: "#64748b",
                            flexShrink: 0,
                        },
                    },
                    `${node.metadata.duration}ms`
                ),
                // Transport badge
                React.createElement(
                    "span",
                    {
                        style: {
                            fontSize: 9,
                            padding: "1px 5px",
                            borderRadius: 3,
                            background: "rgba(255,255,255,0.06)",
                            color: "#64748b",
                            fontFamily: "monospace",
                            flexShrink: 0,
                        },
                    },
                    node.metadata?.transport || "fetch"
                )
            );
        })
    );
};

function shortenUrl(url: string): string {
    try {
        const u = new URL(url, window.location.origin);
        const path = u.pathname;
        const search = u.search ? u.search.slice(0, 25) + "…" : "";
        return path + search;
    } catch {
        return url.length > 60 ? url.slice(0, 60) + "…" : url;
    }
}
