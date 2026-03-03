import React, { useEffect, useRef, Profiler } from "react";
import { onProfilerRender } from "./core/profilerObserver";
import {
    startRouterObserver,
    stopRouterObserver,
} from "./core/routerObserver";
import {
    startNetworkInterceptor,
    stopNetworkInterceptor,
} from "./core/networkInterceptor";
import { injectReactProfiler, restoreReactProfiler } from "./core/reactInjector";
import { DevOverlay } from "./ui/DevOverlay";

interface RuntimeTracerProps {
    children: React.ReactNode;
    /** Disable the tracer even in dev (default: false) */
    disabled?: boolean;
}

let isDev = false;
try {
    isDev = process.env.NODE_ENV !== "production";
} catch (e) {
    // Fallback if bundler doesn't polyfill process
}

/**
 * RuntimeTracer — wrap your root <App /> with this to enable dev-only tracing.
 *
 * ```tsx
 * import { RuntimeTracer } from "react-runtime-tracer";
 *
 * <RuntimeTracer>
 *   <App />
 * </RuntimeTracer>
 * ```
 */
export const RuntimeTracer: React.FC<RuntimeTracerProps> = ({
    children,
    disabled = false,
}) => {
    const initialized = useRef(false);

    useEffect(() => {
        if (!isDev || disabled || initialized.current) return;
        initialized.current = true;

        injectReactProfiler();
        startRouterObserver();
        startNetworkInterceptor();

        return () => {
            restoreReactProfiler();
            stopRouterObserver();
            stopNetworkInterceptor();
            initialized.current = false;
        };
    }, [disabled]);

    // In production or when disabled, just render children with zero overhead
    if (!isDev || disabled) {
        return React.createElement(React.Fragment, null, children);
    }

    // Dev mode: return children directly, as individual components are auto-wrapped
    return React.createElement(
        React.Fragment,
        null,
        children,
        React.createElement(DevOverlay, null)
    );
};
