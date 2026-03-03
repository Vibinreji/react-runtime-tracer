import React, { Profiler } from 'react';
import { onProfilerRender } from './profilerObserver';

// Need to intercept both the classic createElement and the new jsx dev runtimes
const originalCreateElement = React.createElement;

let isInjected = false;

export function injectReactProfiler() {
    if (isInjected) return;
    isInjected = true;

    // We monkey-patch React.createElement to automatically wrap custom components 
    // with a Profiler so we can measure every individual component instead of just the root.
    (React as any).createElement = function (type: any, props: any, ...children: any[]) {
        // We only want to wrap custom components (functions/classes), not host elements like 'div'
        if (typeof type === 'function' && type !== Profiler && type.name !== 'DevOverlay' && type.name !== 'TimelineView' && type.name !== 'TreeView' && type.name !== 'NetworkView') {
            const componentName = type.displayName || type.name || 'AnonymousComponent';

            // Render the actual component
            const componentElement = originalCreateElement.apply(null, [type, props, ...children]);

            // Wrap it in a Profiler
            return originalCreateElement.apply(null, [
                Profiler as any,
                { id: componentName, onRender: onProfilerRender },
                componentElement
            ]);
        }

        // Host elements (div, span) and our own internal UI skip the Profiler wrapper
        return originalCreateElement.apply(null, [type, props, ...children]);
    };
}

export function restoreReactProfiler() {
    if (!isInjected) return;
    (React as any).createElement = originalCreateElement;
    isInjected = false;
}
