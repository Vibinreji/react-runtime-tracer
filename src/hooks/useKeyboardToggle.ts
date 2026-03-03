import { useEffect, useState, useCallback } from "react";

/**
 * Toggle a boolean with Ctrl+Shift+T keyboard shortcut.
 */
export function useKeyboardToggle(defaultVisible = false): [boolean, () => void] {
    const [visible, setVisible] = useState(defaultVisible);

    const toggle = useCallback(() => setVisible((v) => !v), []);

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.altKey && e.shiftKey && e.code === "KeyO") {
                e.preventDefault();
                toggle();
            }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [toggle]);

    return [visible, toggle];
}
