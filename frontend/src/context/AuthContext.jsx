import {
    createContext,
    useContext,
    useMemo,
    useState
} from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [usuario, setUsuario] = useState(() => {
        try {
            const usuarioGuardado =
                sessionStorage.getItem("usuario");

            return usuarioGuardado
                ? JSON.parse(usuarioGuardado)
                : null;
        } catch (error) {
            console.error(
                "Error leyendo el usuario guardado:",
                error
            );

            sessionStorage.removeItem("usuario");
            return null;
        }
    });

    const [token, setToken] = useState(() =>
        sessionStorage.getItem("token")
    );

    const login = (nuevoUsuario, nuevoToken) => {
        sessionStorage.setItem(
            "usuario",
            JSON.stringify(nuevoUsuario)
        );

        sessionStorage.setItem(
            "token",
            nuevoToken
        );

        setUsuario(nuevoUsuario);
        setToken(nuevoToken);
    };

    const logout = () => {
        sessionStorage.removeItem("usuario");
        sessionStorage.removeItem("token");

        setUsuario(null);
        setToken(null);
    };

    const value = useMemo(
        () => ({
            usuario,
            token,
            login,
            logout,
            autenticado: Boolean(usuario && token)
        }),
        [usuario, token]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const contexto = useContext(AuthContext);

    if (!contexto) {
        throw new Error(
            "useAuth debe usarse dentro de AuthProvider"
        );
    }

    return contexto;
}

export default AuthContext;