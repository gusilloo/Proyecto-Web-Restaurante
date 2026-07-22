require("dotenv").config();

const dns = require("dns");
const http = require("http");
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");

const app = require("./app");
const conectarDB = require("./config/db");
const configurarPedidoSockets = require("./sockets/pedidoSockets");

/*
 * Solución para redes que presentan problemas
 * al resolver MongoDB Atlas mediante SRV.
 */
dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

const origenesPermitidos = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    process.env.FRONTEND_URL
].filter(Boolean);

const iniciarServidor = async () => {
    try {
        await conectarDB();

        const servidorHttp = http.createServer(app);

        const io = new Server(servidorHttp, {
            cors: {
                origin: origenesPermitidos,
                methods: [
                    "GET",
                    "POST",
                    "PUT",
                    "PATCH",
                    "DELETE"
                ],
                credentials: true
            }
        });

        /*
         * Autenticación de Socket.IO mediante JWT.
         */
        io.use((socket, next) => {
            try {
                const token = socket.handshake.auth?.token;

                if (!token) {
                    return next(
                        new Error(
                            "Token de Socket.IO no proporcionado"
                        )
                    );
                }

                const tokenLimpio = String(token)
                    .replace(/^Bearer\s+/i, "")
                    .trim();

                const usuarioDecodificado = jwt.verify(
                    tokenLimpio,
                    process.env.JWT_SECRET
                );

                socket.user = usuarioDecodificado;

                return next();
            } catch (error) {
                console.error(
                    "Error autenticando socket:",
                    error.message
                );

                return next(
                    new Error(
                        "Token de Socket.IO inválido o vencido"
                    )
                );
            }
        });

        configurarPedidoSockets(io);

        /*
         * Permite utilizar Socket.IO en los controllers:
         * req.app.get("io")
         */
        app.set("io", io);

        const puerto = process.env.PORT || 3000;

        servidorHttp.listen(puerto, () => {
            console.log(
                `Servidor ejecutándose en el puerto ${puerto}`
            );
        });

        servidorHttp.on("error", (error) => {
            if (error.code === "EADDRINUSE") {
                console.error(
                    `El puerto ${puerto} ya está ocupado`
                );
                return;
            }

            console.error(
                "Error del servidor HTTP:",
                error
            );
        });
    } catch (error) {
        console.error(
            "No se pudo iniciar el servidor:",
            error
        );

        process.exit(1);
    }
};

iniciarServidor();