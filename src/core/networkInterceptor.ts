import { graphStore } from "./graphStore";

let idCounter = 0;
let cleanupFn: (() => void) | null = null;

export function startNetworkInterceptor() {
    if (cleanupFn) return; // Already initialized

    // ─── Patch fetch ─────────────────────────────────────────────
    const originalFetch = window.fetch;

    window.fetch = async function (
        input: RequestInfo | URL,
        init?: RequestInit
    ): Promise<Response> {
        const url =
            typeof input === "string"
                ? input
                : input instanceof URL
                    ? input.href
                    : input.url;
        const method = init?.method || "GET";
        const timestamp = Date.now();
        const nodeId = `network-fetch-${++idCounter}`;

        graphStore.addNode({
            id: nodeId,
            type: "network",
            timestamp,
            metadata: {
                url,
                method: method.toUpperCase(),
                transport: "fetch",
            },
        });

        // Associate with last committed component
        const lastComponent = graphStore.getLastComponentNode();
        if (lastComponent) {
            graphStore.addEdge({
                from: lastComponent.id,
                to: nodeId,
                type: "network-call",
            });
        }

        try {
            const response = await originalFetch.call(window, input, init);

            // Update node with response metadata
            const node = graphStore
                .getNodes()
                .find((n) => n.id === nodeId);
            if (node?.metadata) {
                node.metadata.status = response.status;
                node.metadata.duration = Date.now() - timestamp;
            }

            return response;
        } catch (error) {
            const node = graphStore
                .getNodes()
                .find((n) => n.id === nodeId);
            if (node?.metadata) {
                node.metadata.error = String(error);
                node.metadata.duration = Date.now() - timestamp;
            }
            throw error;
        }
    };

    // ─── Patch XMLHttpRequest ────────────────────────────────────
    const OriginalXHR = window.XMLHttpRequest;
    const originalOpen = OriginalXHR.prototype.open;
    const originalSend = OriginalXHR.prototype.send;

    OriginalXHR.prototype.open = function (
        method: string,
        url: string | URL,
        ...rest: any[]
    ) {
        (this as any).__tracer_method = method;
        (this as any).__tracer_url = typeof url === "string" ? url : url.href;
        return originalOpen.apply(this, [method, url, ...rest] as any);
    };

    OriginalXHR.prototype.send = function (body?: Document | XMLHttpRequestBodyInit | null) {
        const timestamp = Date.now();
        const nodeId = `network-xhr-${++idCounter}`;
        const method = (this as any).__tracer_method || "GET";
        const url = (this as any).__tracer_url || "";

        graphStore.addNode({
            id: nodeId,
            type: "network",
            timestamp,
            metadata: {
                url,
                method: method.toUpperCase(),
                transport: "xhr",
            },
        });

        const lastComponent = graphStore.getLastComponentNode();
        if (lastComponent) {
            graphStore.addEdge({
                from: lastComponent.id,
                to: nodeId,
                type: "network-call",
            });
        }

        this.addEventListener("loadend", () => {
            const node = graphStore
                .getNodes()
                .find((n) => n.id === nodeId);
            if (node?.metadata) {
                node.metadata.status = this.status;
                node.metadata.duration = Date.now() - timestamp;
            }
        });

        return originalSend.call(this, body);
    };

    cleanupFn = () => {
        window.fetch = originalFetch;
        OriginalXHR.prototype.open = originalOpen;
        OriginalXHR.prototype.send = originalSend;
        cleanupFn = null;
    };
}

export function stopNetworkInterceptor() {
    cleanupFn?.();
}
