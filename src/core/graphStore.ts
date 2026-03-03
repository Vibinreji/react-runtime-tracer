export type NodeType = "component" | "route" | "network";

export interface TraceNode {
    id: string;
    type: NodeType;
    timestamp: number;
    metadata?: Record<string, any>;
}

export type EdgeType = "mount" | "navigation" | "network-call";

export interface TraceEdge {
    from: string;
    to: string;
    type: EdgeType;
}

const MAX_NODES = 500;

class GraphStore {
    private nodes: TraceNode[] = [];
    private edges: TraceEdge[] = [];
    private listeners: Set<() => void> = new Set();

    public addNode(node: TraceNode) {
        this.nodes.push(node);
        this.enforceLimit();
        this.notify();
    }

    public addEdge(edge: TraceEdge) {
        this.edges.push(edge);
        this.notify();
    }

    public getNodes(): TraceNode[] {
        return this.nodes;
    }

    public getEdges(): TraceEdge[] {
        return this.edges;
    }

    public reset() {
        this.nodes = [];
        this.edges = [];
        this.notify();
    }

    public subscribe(listener: () => void) {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    private enforceLimit() {
        if (this.nodes.length > MAX_NODES) {
            const removedNodes = this.nodes.splice(0, this.nodes.length - MAX_NODES);
            const removedIds = new Set(removedNodes.map(n => n.id));
            this.edges = this.edges.filter(
                e => !removedIds.has(e.from) && !removedIds.has(e.to)
            );
        }
    }

    private notify() {
        this.listeners.forEach(listener => listener());
    }

    // Helper to get the last committed component (useful for linking network calls)
    public getLastComponentNode(): TraceNode | undefined {
        for (let i = this.nodes.length - 1; i >= 0; i--) {
            if (this.nodes[i].type === "component") {
                return this.nodes[i];
            }
        }
        return undefined;
    }
}

export const graphStore = new GraphStore();
