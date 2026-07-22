import { useEffect } from "react";

import socket from "../services/socket";

function usePedidosSocket({
    token,
    alNuevoPedido,
    alActualizarPedido,
    alActualizarEstado,
    alEliminarPedido,
    alNotificarMozo
}) {
    useEffect(() => {
        if (!token) {
            return;
        }

        socket.auth = {
            token
        };

        if (!socket.connected) {
            socket.connect();
        }

        const manejarNuevoPedido = (
            pedido
        ) => {
            alNuevoPedido?.(pedido);
        };

        const manejarPedidoActualizado = (
            pedido
        ) => {
            alActualizarPedido?.(
                pedido
            );
        };

        const manejarEstadoActualizado = (
            pedido
        ) => {
            alActualizarEstado?.(
                pedido
            );
        };

        const manejarPedidoEliminado = (
            payload
        ) => {
            const pedidoId =
                payload?.pedidoId ||
                payload?._id ||
                payload;

            alEliminarPedido?.(
                pedidoId
            );
        };

        const manejarNotificacionMozo = (
            payload
        ) => {
            alNotificarMozo?.(
                payload
            );
        };

        const manejarErrorConexion = (
            error
        ) => {
            console.error(
                "Error conectando Socket.IO:",
                error.message
            );
        };

        socket.on(
            "pedido:nuevo",
            manejarNuevoPedido
        );

        socket.on(
            "pedido:actualizado",
            manejarPedidoActualizado
        );

        socket.on(
            "pedido:estadoActualizado",
            manejarEstadoActualizado
        );

        socket.on(
            "pedido:eliminado",
            manejarPedidoEliminado
        );

        socket.on(
            "pedido:notificacionMozo",
            manejarNotificacionMozo
        );

        socket.on(
            "connect_error",
            manejarErrorConexion
        );

        return () => {
            socket.off(
                "pedido:nuevo",
                manejarNuevoPedido
            );

            socket.off(
                "pedido:actualizado",
                manejarPedidoActualizado
            );

            socket.off(
                "pedido:estadoActualizado",
                manejarEstadoActualizado
            );

            socket.off(
                "pedido:eliminado",
                manejarPedidoEliminado
            );

            socket.off(
                "pedido:notificacionMozo",
                manejarNotificacionMozo
            );

            socket.off(
                "connect_error",
                manejarErrorConexion
            );
        };
    }, [
        token,
        alNuevoPedido,
        alActualizarPedido,
        alActualizarEstado,
        alEliminarPedido,
        alNotificarMozo
    ]);
}

export default usePedidosSocket;