import {
    useCallback,
    useEffect,
    useState
} from "react";

import api from "../../services/api";
import usePedidosSocket from "../../hooks/usePedidosSocket";

function Cocinero() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [actualizandoId, setActualizandoId] =
        useState(null);

    const token = sessionStorage.getItem("token");

    const obtenerPedidos = async () => {
        try {
            setCargando(true);
            setError("");

            const respuesta = await api.get("/pedidos");

            const lista = respuesta.data?.data;

            setPedidos(
                Array.isArray(lista) ? lista : []
            );
        } catch (error) {
            console.error(
                "Error obteniendo pedidos:",
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                "No se pudieron obtener los pedidos"
            );
        } finally {
            setCargando(false);
        }
    };

    const actualizarEstado = async (
        pedidoId,
        estado
    ) => {
        const idLimpio = String(pedidoId).trim();

        try {
            setActualizandoId(idLimpio);
            setError("");

            await api.patch(
                `/pedidos/${idLimpio}/estado`,
                {
                    estado
                }
            );

            /*
             * No es necesario llamar nuevamente a obtenerPedidos().
             * El evento pedido:estadoActualizado actualizará el estado.
             */
        } catch (error) {
            console.error(
                "Error actualizando estado:",
                error.response?.data || error.message
            );

            setError(
                error.response?.data?.message ||
                "No se pudo actualizar el pedido"
            );
        } finally {
            setActualizandoId(null);
        }
    };

    const agregarPedido = useCallback((nuevoPedido) => {
        setPedidos((pedidosActuales) => {
            const yaExiste = pedidosActuales.some(
                (pedido) =>
                    pedido._id === nuevoPedido._id
            );

            if (yaExiste) {
                return pedidosActuales;
            }

            return [
                nuevoPedido,
                ...pedidosActuales
            ];
        });
    }, []);

    const reemplazarPedido = useCallback(
        (pedidoActualizado) => {
            setPedidos((pedidosActuales) =>
                pedidosActuales.map((pedido) =>
                    pedido._id === pedidoActualizado._id
                        ? pedidoActualizado
                        : pedido
                )
            );
        },
        []
    );

    const quitarPedido = useCallback((pedidoId) => {
        setPedidos((pedidosActuales) =>
            pedidosActuales.filter(
                (pedido) => pedido._id !== pedidoId
            )
        );
    }, []);

    usePedidosSocket({
        token,
        alNuevoPedido: agregarPedido,
        alActualizarPedido: reemplazarPedido,
        alActualizarEstado: reemplazarPedido,
        alEliminarPedido: quitarPedido
    });

    useEffect(() => {
        obtenerPedidos();
    }, []);

    if (cargando) {
        return <p>Cargando pedidos...</p>;
    }

    return (
        <main>
            <h1>Panel del Cocinero</h1>

            {error && <p>{error}</p>}

            {pedidos.length === 0 ? (
                <p>No hay pedidos disponibles.</p>
            ) : (
                pedidos.map((pedido) => (
                    <article key={pedido._id}>
                        <h3>Mesa {pedido.mesa}</h3>

                        <h4>Platos</h4>

                        <ul>
                            {pedido.platos.map(
                                (plato, index) => (
                                    <li
                                        key={`${pedido._id}-${index}`}
                                    >
                                        {plato}
                                    </li>
                                )
                            )}
                        </ul>

                        <p>
                            Estado:{" "}
                            <strong>
                                {pedido.estado}
                            </strong>
                        </p>

                        {pedido.estado ===
                            "pendiente" && (
                            <button
                                type="button"
                                disabled={
                                    actualizandoId ===
                                    pedido._id
                                }
                                onClick={() =>
                                    actualizarEstado(
                                        pedido._id,
                                        "preparacion"
                                    )
                                }
                            >
                                En preparación
                            </button>
                        )}

                        {pedido.estado ===
                            "preparacion" && (
                            <button
                                type="button"
                                disabled={
                                    actualizandoId ===
                                    pedido._id
                                }
                                onClick={() =>
                                    actualizarEstado(
                                        pedido._id,
                                        "listo"
                                    )
                                }
                            >
                                Listo para servir
                            </button>
                        )}

                        {pedido.estado === "listo" && (
                            <p>
                                Pedido listo para servir
                            </p>
                        )}

                        <hr />
                    </article>
                ))
            )}
        </main>
    );
}

export default Cocinero;