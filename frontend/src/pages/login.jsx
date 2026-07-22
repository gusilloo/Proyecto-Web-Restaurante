import { useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import handleError from "../utils/handleError";

function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState({
        correo: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);

    const handleChange = (event) => {
        const {
            name,
            value
        } = event.target;

        setForm((formAnterior) => ({
            ...formAnterior,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setError("");
            setCargando(true);

            const datosLogin = {
                correo: form.correo
                    .toLowerCase()
                    .trim(),
                password: form.password
            };

            const response = await api.post(
                "/auth/login",
                datosLogin
            );

            const data = response.data?.data;

            if (!data?.token) {
                throw new Error(
                    "El servidor no devolvió un token"
                );
            }

            const usuario = {
                id: data.id,
                nombre: data.nombre,
                correo: data.correo,
                rol: String(data.rol)
                    .toLowerCase()
                    .trim()
            };

            login(
                usuario,
                data.token
            );

            if (usuario.rol === "mozo") {
                navigate("/mozo", {
                    replace: true
                });
                return;
            }

            if (usuario.rol === "cocinero") {
                navigate("/cocinero", {
                    replace: true
                });
                return;
            }

            setError(
                "El usuario no tiene un rol válido"
            );
        } catch (errorLogin) {
            console.error(
                "Error de login:",
                errorLogin
            );

            setError(
                handleError(errorLogin)
            );
        } finally {
            setCargando(false);
        }
    };

    return (
        <div>
            <h1>Inicio de sesión</h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="email"
                    name="correo"
                    placeholder="Correo"
                    value={form.correo}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Contraseña"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                />

                <button
                    type="submit"
                    disabled={cargando}
                >
                    {
                        cargando
                            ? "Ingresando..."
                            : "Ingresar"
                    }
                </button>
            </form>

            {
                error && (
                    <p role="alert">
                        {error}
                    </p>
                )
            }
        </div>
    );
}

export default Login;