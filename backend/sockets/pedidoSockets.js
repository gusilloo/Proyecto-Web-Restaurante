const configurarPedidoSockets = (io) => {
    io.on("connection", async (socket) => {
        try {
            const usuario = socket.user;

            if (!usuario) {
                socket.disconnect(true);
                return;
            }

            const usuarioId = String(
                usuario.id ||
                usuario._id ||
                usuario.usuarioId ||
                usuario.userId
            ).trim();

            const rol = String(usuario.rol || "").toLowerCase().trim();

            if (!usuarioId || !rol) {
                socket.disconnect(true);
                return;
            }

            // Sala personal del usuario.
            await socket.join(`usuario:${usuarioId}`);

            // Sala correspondiente al rol.
            await socket.join(`rol:${rol}`);

            console.log(
                `Socket conectado: ${socket.id} | usuario: ${usuarioId} | rol: ${rol}`
            );

            socket.emit("socket:conectado", {
                success: true,
                message: "Conexión en tiempo real establecida"
            });

            socket.on("disconnect", (motivo) => {
                console.log(
                    `Socket desconectado: ${socket.id} | motivo: ${motivo}`
                );
            });

            socket.on("connect_error", (error) => {
                console.error(
                    "Error de conexión Socket.IO:",
                    error.message
                );
            });
        } catch (error) {
            console.error(
                "Error configurando socket del usuario:",
                error
            );

            socket.disconnect(true);
        }
    });
};

module.exports = configurarPedidoSockets;