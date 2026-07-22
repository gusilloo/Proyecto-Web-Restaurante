import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
    const navigate = useNavigate();
    const { usuario, logout } = useAuth();

    const cerrarSesion = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <nav>
            <div>
                <h2>Restaurante</h2>
            </div>

            <div>
                {usuario && (
                    <>
                        <span>
                            Usuario: {usuario.nombre}
                        </span>

                        <span>
                            Rol: {usuario.rol}
                        </span>

                        <button
                            type="button"
                            onClick={cerrarSesion}
                        >
                            Cerrar sesión
                        </button>
                    </>
                )}
            </div>
        </nav>
    );
}

export default Navbar;