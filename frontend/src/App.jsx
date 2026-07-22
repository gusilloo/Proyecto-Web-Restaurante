import {
    Navigate,
    Route,
    Routes
} from "react-router-dom";

import Login from "./pages/Login";
import Mozo from "./pages/mozo/Mozo";
import Cocinero from "./pages/cocinero/Cocinero";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <Routes>
            {/* Ruta pública */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* Ruta protegida del mozo */}
            <Route
                element={
                    <ProtectedRoute
                        rolesPermitidos={["mozo"]}
                    />
                }
            >
                <Route
                    path="/mozo"
                    element={<Mozo />}
                />
            </Route>

            {/* Ruta protegida del cocinero */}
            <Route
                element={
                    <ProtectedRoute
                        rolesPermitidos={["cocinero"]}
                    />
                }
            >
                <Route
                    path="/cocinero"
                    element={<Cocinero />}
                />
            </Route>

            {/* Ruta inicial */}
            <Route
                path="/"
                element={
                    <Navigate
                        to="/login"
                        replace
                    />
                }
            />

            {/* Rutas inexistentes */}
            <Route
                path="*"
                element={
                    <Navigate
                        to="/login"
                        replace
                    />
                }
            />
        </Routes>
    );
}

export default App;