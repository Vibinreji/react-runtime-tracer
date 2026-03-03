import { graphStore } from "./graphStore";

let idCounter = 0;

/**
 * React Profiler onRender callback.
 * Called by the <Profiler> wrapper inside RuntimeTracer.
 * Handles StrictMode double-renders by deduplicating within a 5ms window.
 */
const recentMounts = new Map<string, number>();

export function onProfilerRender(
    id: string,
    phase: "mount" | "update" | "nested-update",
    actualDuration: number,
    baseDuration: number,
    startTime: number,
    commitTime: number
) {
    const now = Date.now();

    // Deduplicate StrictMode double-renders (within 5ms window)
    const key = `${id}-${phase}`;
    const lastSeen = recentMounts.get(key);
    if (lastSeen && now - lastSeen < 5) {
        return;
    }
    recentMounts.set(key, now);

    // Prune old dedup entries periodically
    if (recentMounts.size > 200) {
        const cutoff = now - 100;
        for (const [k, v] of recentMounts.entries()) {
            if (v < cutoff) recentMounts.delete(k);
        }
    }

    const nodeId = `component-${id}-${++idCounter}`;

    graphStore.addNode({
        id: nodeId,
        type: "component",
        timestamp: now,
        metadata: {
            componentId: id,
            phase,
            actualDuration: Math.round(actualDuration * 100) / 100,
            baseDuration: Math.round(baseDuration * 100) / 100,
            startTime: Math.round(startTime * 100) / 100,
            commitTime: Math.round(commitTime * 100) / 100,
        },
    });

    // Build mount tree edges: link to the previous component node
    const lastComponent = graphStore.getLastComponentNode();
    if (lastComponent && lastComponent.id !== nodeId) {
        graphStore.addEdge({
            from: lastComponent.id,
            to: nodeId,
            type: "mount",
        });
    }
}
