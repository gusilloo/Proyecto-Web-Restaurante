import {
    Navigate,
    Outlet
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ rolesPermitidos = [] }) {
    const {
        usuario,
        autenticado
    } = useAuth();

    if (!autenticado) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    const rolUsuario = String(
        usuario?.rol || ""
    )
        .toLowerCase()
        .trim();

    const rolesNormalizados =
        rolesPermitidos.map((rol) =>
            String(rol)
                .toLowerCase()
                .trim()
        );

    if (
        rolesNormalizados.length > 0 &&
        !rolesNormalizados.includes(rolUsuario)
    ) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    return <Outlet />;
}

export default ProtectedRoute;