import React from 'react';
import {createRoot} from 'react-dom/client';
import Dashboard from './Dashboard';
import {Provider} from 'react-redux'
import {Provider as JotaiProvider} from "jotai";
import store from './data/store';
import {DashboardManager} from './DashboardManager';
import {atomsStore} from "./tree/atoms";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";

// REGISTER ERROR OVERLAY
// @ts-ignore
if (import.meta.env.DEV) {
    window.onerror = (event, source, lineno, colno, err) => {
        // must be within function call because that's when the element is defined for sure.
        const ErrorOverlay = customElements.get('vite-error-overlay');
        // don't open outside vite environment
        if (!ErrorOverlay) {
            return;
        }
        if (!source?.match(/^https?:\/\/localhost(:\d+)?\//)) {
            return;
        }
        const overlay = new ErrorOverlay(err);
        document.body.appendChild(overlay);
    };
}

new DashboardManager(store);

const container = document.getElementById('coupons-plus');

if (container) {
    const root = createRoot(container);
    const queryClient = new QueryClient()

    root.render(
        <React.StrictMode>
            <Provider store={store}>
                <JotaiProvider store={atomsStore}>
                    <QueryClientProvider client={queryClient}>
                        <Dashboard/>
                    </QueryClientProvider>
                </JotaiProvider>
            </Provider>
        </React.StrictMode>
    );
}

// Add proper HMR setup for Vite
if (import.meta.hot) {
    import.meta.hot.accept();
}
