import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { graphStore } from "../core/graphStore";
import type { TraceNode } from "../core/graphStore";
import { useKeyboardToggle } from "../hooks/useKeyboardToggle";
import { TimelineView } from "./TimelineView";
import { TreeView } from "./TreeView";
import { NetworkView } from "./NetworkView";

type Tab = "timeline" | "components" | "network";

export const DevOverlay: React.FC = () => {
    const [visible, toggle] = useKeyboardToggle(false);
    const [collapsed, setCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>("timeline");
    const [nodes, setNodes] = useState<TraceNode[]>([]);
    const [, forceUpdate] = useState(0);

    // Subscribe to store changes
    useEffect(() => {
        const unsubscribe = graphStore.subscribe(() => {
            setNodes([...graphStore.getNodes()]);
            forceUpdate((v) => v + 1);
        });
        // Initial sync
        setNodes([...graphStore.getNodes()]);
        return unsubscribe;
    }, []);

    if (!visible) return null;

    const counts = {
        components: nodes.filter((n) => n.type === "component").length,
        routes: nodes.filter((n) => n.type === "route").length,
        network: nodes.filter((n) => n.type === "network").length,
    };

    const overlay = React.createElement(
        "div",
        {
            style: {
                position: "fixed" as const,
                bottom: 16,
                right: 16,
                zIndex: 2147483647,
                fontFamily:
                    "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
                fontSize: 13,
                color: "#e2e8f0",
                pointerEvents: "auto" as const,
            },
        },
        React.createElement(
            "div",
            {
                style: {
                    background: "rgba(15, 23, 42, 0.97)",
                    backdropFilter: "blur(12px)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 12,
                    boxShadow:
                        "0 20px 60px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05)",
                    width: collapsed ? 220 : 480,
                    overflow: "hidden",
                    transition: "width 0.2s ease",
                },
            },
            // Header
            React.createElement(
                "div",
                {
                    style: {
                        display: "flex",
                        alignItems: "center" as const,
                        justifyContent: "space-between" as const,
                        padding: "10px 14px",
                        borderBottom: collapsed
                            ? "none"
                            : "1px solid rgba(255,255,255,0.06)",
                        cursor: "pointer",
                        userSelect: "none" as const,
                    },
                    onClick: () => setCollapsed(!collapsed),
                },
                React.createElement(
                    "div",
                    {
                        style: {
                            display: "flex",
                            alignItems: "center" as const,
                            gap: 8,
                        },
                    },
                    React.createElement(
                        "span",
                        { style: { fontSize: 14 } },
                        "⚡"
                    ),
                    React.createElement(
                        "span",
                        {
                            style: {
                                fontWeight: 700,
                                fontSize: 12,
                                letterSpacing: "0.02em",
                            },
                        },
                        "Runtime Tracer"
                    ),
                    React.createElement(
                        "span",
                        {
                            style: {
                                fontSize: 10,
                                padding: "1px 6px",
                                borderRadius: 4,
                                background: "rgba(99,102,241,0.2)",
                                color: "#818cf8",
                                fontFamily: "monospace",
                            },
                        },
                        `${nodes.length}`
                    )
                ),
                React.createElement(
                    "div",
                    {
                        style: {
                            display: "flex",
                            alignItems: "center" as const,
                            gap: 8,
                        },
                    },
                    !collapsed &&
                    React.createElement(
                        "button",
                        {
                            style: {
                                background: "rgba(239,68,68,0.15)",
                                border: "none",
                                borderRadius: 4,
                                color: "#f87171",
                                fontSize: 10,
                                padding: "3px 8px",
                                cursor: "pointer",
                                fontFamily: "monospace",
                            },
                            onClick: (e: React.MouseEvent) => {
                                e.stopPropagation();
                                graphStore.reset();
                            },
                        },
                        "Clear"
                    ),
                    React.createElement(
                        "button",
                        {
                            style: {
                                background: "none",
                                border: "none",
                                color: "#64748b",
                                fontSize: 10,
                                cursor: "pointer",
                                padding: "2px 4px",
                            },
                            onClick: (e: React.MouseEvent) => {
                                e.stopPropagation();
                                toggle();
                            },
                        },
                        "✕"
                    ),
                    React.createElement(
                        "span",
                        {
                            style: { color: "#64748b", fontSize: 12 },
                        },
                        collapsed ? "▲" : "▼"
                    )
                )
            ),
            // Body
            !collapsed &&
            React.createElement(
                "div",
                null,
                // Tabs
                React.createElement(
                    "div",
                    {
                        style: {
                            display: "flex",
                            borderBottom: "1px solid rgba(255,255,255,0.06)",
                        },
                    },
                    ...([
                        { id: "timeline" as Tab, label: "Timeline", count: nodes.length },
                        { id: "components" as Tab, label: "Components", count: counts.components },
                        { id: "network" as Tab, label: "Network", count: counts.network },
                    ].map((tab) =>
                        React.createElement(
                            "button",
                            {
                                key: tab.id,
                                style: {
                                    flex: 1,
                                    padding: "8px 0",
                                    background: "none",
                                    border: "none",
                                    borderBottom:
                                        activeTab === tab.id
                                            ? "2px solid #6366f1"
                                            : "2px solid transparent",
                                    color:
                                        activeTab === tab.id ? "#e2e8f0" : "#64748b",
                                    fontSize: 11,
                                    fontWeight: activeTab === tab.id ? 600 : 400,
                                    cursor: "pointer",
                                    fontFamily: "inherit",
                                    transition: "all 0.15s",
                                },
                                onClick: () => setActiveTab(tab.id),
                            },
                            `${tab.label} (${tab.count})`
                        )
                    ))
                ),
                // Tab content
                React.createElement(
                    "div",
                    { style: { padding: "8px 6px" } },
                    activeTab === "timeline" &&
                    React.createElement(TimelineView, { nodes }),
                    activeTab === "components" &&
                    React.createElement(TreeView, { nodes }),
                    activeTab === "network" &&
                    React.createElement(NetworkView, { nodes })
                ),
                // Footer
                React.createElement(
                    "div",
                    {
                        style: {
                            padding: "6px 14px",
                            borderTop: "1px solid rgba(255,255,255,0.06)",
                            display: "flex",
                            justifyContent: "space-between" as const,
                            fontSize: 10,
                            color: "#475569",
                            fontFamily: "monospace",
                        },
                    },
                    React.createElement("span", null, `⚛ ${counts.components}  🧭 ${counts.routes}  🌐 ${counts.network}`),
                    React.createElement("span", null, "Option/Alt+Shift+O to toggle")
                )
            )
        )
    );

    // Render via portal to body
    return createPortal(overlay, document.body);
};
