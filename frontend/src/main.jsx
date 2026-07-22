import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { PedidoProvider } from "./context/PedidoContext";

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <PedidoProvider>
                    <App />
                </PedidoProvider>
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);