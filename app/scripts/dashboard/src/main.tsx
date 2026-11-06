import React from 'react';
import {createRoot} from 'react-dom/client';
import Dashboard from './Dashboard';
import {Provider} from 'react-redux'
import {Provider as JotaiProvider} from "jotai";
import store from './data/store';
import {DashboardManager} from './DashboardManager';
import {atomsStore} from "./tree/atoms";
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import './App.css';
import 'react-loading-skeleton/dist/skeleton.css';


// REGISTER ERROR OVERLAY
// @ts-ignore


new DashboardManager(store);

const container = document.getElementById('coupons-plus');

if (typeof window !== 'undefined') {
    // save the ref for later use
    (window as any).cprdom = [
        window.React,
        window.ReactDOM,
        (window as any).ReactJSXRuntime,
    ];
}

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
