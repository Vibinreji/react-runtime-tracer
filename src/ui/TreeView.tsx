import React, { useMemo } from "react";
import type { TraceNode } from "../core/graphStore";

interface TreeViewProps {
    nodes: TraceNode[];
}

interface ComponentGroup {
    componentId: string;
    events: TraceNode[];
    totalDuration: number;
    mountCount: number;
    updateCount: number;
}

export const TreeView: React.FC<TreeViewProps> = ({ nodes }) => {
    const groups = useMemo(() => {
        const map = new Map<string, ComponentGroup>();
        const componentNodes = nodes.filter((n) => n.type === "component");

        for (const node of componentNodes) {
            const cId = node.metadata?.componentId || "Unknown";
            let group = map.get(cId);
            if (!group) {
                group = { componentId: cId, events: [], totalDuration: 0, mountCount: 0, updateCount: 0 };
                map.set(cId, group);
            }
            group.events.push(node);
            group.totalDuration += node.metadata?.actualDuration || 0;
            if (node.metadata?.phase === "mount") group.mountCount++;
            else group.updateCount++;
        }

        return Array.from(map.values()).sort(
            (a, b) => b.totalDuration - a.totalDuration
        );
    }, [nodes]);

    if (groups.length === 0) {
        return React.createElement(
            "div",
            { style: { padding: 16, color: "#888", fontSize: 13, textAlign: "center" as const } },
            "No component renders tracked yet."
        );
    }

    return React.createElement(
        "div",
        { style: { display: "flex", flexDirection: "column" as const, gap: 4, maxHeight: 340, overflowY: "auto" as const } },
        groups.map((g) =>
            React.createElement(
                "div",
                {
                    key: g.componentId,
                    style: {
                        padding: "10px 12px",
                        background: "rgba(255,255,255,0.04)",
                        borderRadius: 6,
                        border: "1px solid rgba(255,255,255,0.06)",
                    },
                },
                React.createElement(
                    "div",
                    {
                        style: {
                            display: "flex",
                            justifyContent: "space-between" as const,
                            alignItems: "center" as const,
                            marginBottom: 6,
                        },
                    },
                    React.createElement(
                        "span",
                        { style: { fontWeight: 600, color: "#e2e8f0", fontSize: 13 } },
                        `⚛ ${g.componentId}`
                    ),
                    React.createElement(
                        "span",
                        {
                            style: {
                                fontFamily: "monospace",
                                fontSize: 11,
                                color: g.totalDuration > 10 ? "#f59e0b" : "#10b981",
                                fontWeight: 600,
                            },
                        },
                        `${Math.round(g.totalDuration * 100) / 100}ms`
                    )
                ),
                React.createElement(
                    "div",
                    {
                        style: {
                            display: "flex",
                            gap: 12,
                            fontSize: 11,
                            color: "#94a3b8",
                            fontFamily: "monospace",
                        },
                    },
                    React.createElement("span", null, `mounts: ${g.mountCount}`),
                    React.createElement("span", null, `updates: ${g.updateCount}`),
                    React.createElement("span", null, `renders: ${g.events.length}`)
                ),
                // Render duration bar
                React.createElement(
                    "div",
                    {
                        style: {
                            marginTop: 6,
                            height: 3,
                            background: "rgba(255,255,255,0.06)",
                            borderRadius: 2,
                            overflow: "hidden",
                        },
                    },
                    React.createElement("div", {
                        style: {
                            height: "100%",
                            width: `${Math.min(100, (g.totalDuration / 50) * 100)}%`,
                            background: g.totalDuration > 10 ? "#f59e0b" : "#6366f1",
                            borderRadius: 2,
                            transition: "width 0.3s",
                        },
                    })
                )
            )
        )
    );
};
