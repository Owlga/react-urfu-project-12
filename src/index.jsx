// src/index.jsx
import {createRoot} from "react-dom/client";
import { io } from "socket.io-client";
import '@mantine/core/styles.css';
import init from "./init.jsx";
import '../instrument.js';
import * as Sentry from '@sentry/react';

const app = async () => {
    const socket = io();
    const vdom = await init(socket)
    const root = createRoot(document.getElementById('root'), {
        onUncaughtError: Sentry.reactErrorHandler(),
        onCaughtError: Sentry.reactErrorHandler(),
        onRecoverableError: Sentry.reactErrorHandler(),
    })

    root.render(vdom);
};

app();