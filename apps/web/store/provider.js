"use client";
import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { hydrateUserId } from "./auth-slice";
export function StoreProvider({ children }) {
    const hydrated = useRef(false);
    useEffect(() => {
        if (hydrated.current)
            return;
        hydrated.current = true;
        store.dispatch(hydrateUserId());
    }, []);
    return <Provider store={store}>{children}</Provider>;
}
