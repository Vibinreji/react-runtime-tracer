import { graphStore } from "./graphStore";

let idCounter = 0;
let lastUrl = "";
let cleanupFn: (() => void) | null = null;

function logRouteChange(url: string, trigger: string) {
    if (url === lastUrl) return;
    const prevUrl = lastUrl;
    lastUrl = url;

    const nodeId = `route-${++idCounter}`;

    graphStore.addNode({
        id: nodeId,
        type: "route",
        timestamp: Date.now(),
        metadata: {
            from: prevUrl,
            to: url,
            trigger,
        },
    });

    // Link to last component node
    const lastComponent = graphStore.getLastComponentNode();
    if (lastComponent) {
        graphStore.addEdge({
            from: lastComponent.id,
            to: nodeId,
            type: "navigation",
        });
    }
}

export function startRouterObserver() {
    if (cleanupFn) return; // Already initialized

    lastUrl = window.location.pathname + window.location.search;

    // Listen to popstate (back/forward navigation)
    const onPopState = () => {
        logRouteChange(
            window.location.pathname + window.location.search,
            "popstate"
        );
    };
    window.addEventListener("popstate", onPopState);

    // Monkey-patch pushState and replaceState for SPA navigation
    const originalPushState = history.pushState.bind(history);
    const originalReplaceState = history.replaceState.bind(history);

    history.pushState = function (...args: Parameters<typeof history.pushState>) {
        originalPushState(...args);
        logRouteChange(
            window.location.pathname + window.location.search,
            "pushState"
        );
    };

    history.replaceState = function (
        ...args: Parameters<typeof history.replaceState>
    ) {
        originalReplaceState(...args);
        logRouteChange(
            window.location.pathname + window.location.search,
            "replaceState"
        );
    };

    cleanupFn = () => {
        window.removeEventListener("popstate", onPopState);
        history.pushState = originalPushState;
        history.replaceState = originalReplaceState;
        cleanupFn = null;
    };
}

export function stopRouterObserver() {
    cleanupFn?.();
}
