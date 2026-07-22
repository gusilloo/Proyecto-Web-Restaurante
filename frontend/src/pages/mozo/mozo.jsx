import Navbar from "../../components/Navbar";
import {
    useCallback,
    useEffect,
    useState
} from "react";

import api from "../../services/api";
import usePedidosSocket from "../../hooks/usePedidosSocket";

function Mozo() {
    const [mesa, setMesa] = useState("");
    const [
        platosSeleccionados,
        setPlatosSeleccionados
    ] = useState([]);

    const [pedidos, setPedidos] = useState([]);
    const [error, setError] = useState("");
    const [cargando, setCargando] = useState(false);
    const [cargandoPedidos, setCargandoPedidos] =
        useState(true);

    const token = sessionStorage.getItem("token");

    const platosDisponibles = [
        "Hamburguesa",
        "Pizza",
        "Ceviche",
        "Lomo saltado",
        "Pollo a la plancha"
    ];

    const obtenerPedidos = async () => {
        try {
            setCargandoPedidos(true);
            setError("");

            const response = await api.get("/pedidos");

            const lista = response.data?.data;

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
                "No se pudieron cargar los pedidos"
            );
        } finally {
            setCargandoPedidos(false);
        }
    };

    useEffect(() => {
        obtenerPedidos();
    }, []);

    const handlePlatoChange = (plato) => {
        setPlatosSeleccionados(
            (platosActuales) => {
                const yaSeleccionado =
                    platosActuales.includes(plato);

                if (yaSeleccionado) {
                    return platosActuales.filter(
                        (item) => item !== plato
                    );
                }

                return [
                    ...platosActuales,
                    plato
                ];
            }
        );
    };

    const crearPedido = async (event) => {
        event.preventDefault();

        if (!mesa) {
            setError(
                "Debes seleccionar una mesa"
            );
            return;
        }

        if (
            platosSeleccionados.length === 0
        ) {
            setError(
                "Debes seleccionar al menos un plato"
            );
            return;
        }

        try {
            setError("");
            setCargando(true);

            await api.post(
                "/pedidos",
                {
                    mesa: Number(mesa),
                    platos:
                        platosSeleccionados
                }
            );

            /*
             * No agregamos manualmente el pedido.
             * El evento pedido:nuevo lo agregará
             * mediante Socket.IO.
             */

            setMesa("");
            setPlatosSeleccionados([]);
        } catch (error) {
            console.error(
                "Error creando pedido:",
                error.response?.data ||
                error.message
            );

            setError(
                error.response?.data?.message ||
                "No se pudo crear el pedido"
            );
        } finally {
            setCargando(false);
        }
    };

    const agregarPedido = useCallback(
        (nuevoPedido) => {
            setPedidos((pedidosActuales) => {
                const yaExiste =
                    pedidosActuales.some(
                        (pedido) =>
                            String(pedido._id) ===
                            String(nuevoPedido._id)
                    );

                if (yaExiste) {
                    return pedidosActuales;
                }

                return [
                    nuevoPedido,
                    ...pedidosActuales
                ];
            });
        },
        []
    );

    const reemplazarPedido = useCallback(
        (pedidoActualizado) => {
            setPedidos((pedidosActuales) =>
                pedidosActuales.map(
                    (pedido) =>
                        String(pedido._id) ===
                        String(
                            pedidoActualizado._id
                        )
                            ? pedidoActualizado
                            : pedido
                )
            );
        },
        []
    );

    const quitarPedido = useCallback(
        (pedidoId) => {
            setPedidos((pedidosActuales) =>
                pedidosActuales.filter(
                    (pedido) =>
                        String(pedido._id) !==
                        String(pedidoId)
                )
            );
        },
        []
    );

    const notificarPedidoListo =
        useCallback((notificacion) => {
            const mensaje =
                notificacion?.message ||
                `El pedido de la mesa ${notificacion?.mesa} está listo para servir`;

            setError(mensaje);
        }, []);

    usePedidosSocket({
        token,
        alNuevoPedido: agregarPedido,
        alActualizarPedido:
            reemplazarPedido,
        alActualizarEstado:
            reemplazarPedido,
        alEliminarPedido:
            quitarPedido,
        alNotificarMozo:
            notificarPedidoListo
    });

    return (
        <main>
            <h1>Panel del Mozo</h1>

            <section>
                <h2>Nuevo pedido</h2>

                <form
                    onSubmit={crearPedido}
                >
                    <div>
                        <label htmlFor="mesa">
                            Seleccionar mesa
                        </label>

                        <select
                            id="mesa"
                            value={mesa}
                            onChange={(event) =>
                                setMesa(
                                    event.target.value
                                )
                            }
                        >
                            <option value="">
                                Selecciona una mesa
                            </option>

                            <option value="1">
                                Mesa 1
                            </option>

                            <option value="2">
                                Mesa 2
                            </option>

                            <option value="3">
                                Mesa 3
                            </option>

                            <option value="4">
                                Mesa 4
                            </option>

                            <option value="5">
                                Mesa 5
                            </option>
                        </select>
                    </div>

                    <fieldset>
                        <legend>
                            Seleccionar platos
                        </legend>

                        {platosDisponibles.map(
                            (plato) => (
                                <label
                                    key={plato}
                                    style={{
                                        display:
                                            "block"
                                    }}
                                >
                                    <input
                                        type="checkbox"
                                        checked={
                                            platosSeleccionados.includes(
                                                plato
                                            )
                                        }
                                        onChange={() =>
                                            handlePlatoChange(
                                                plato
                                            )
                                        }
                                    />

                                    {plato}
                                </label>
                            )
                        )}
                    </fieldset>

                    <button
                        type="submit"
                        disabled={cargando}
                    >
                        {cargando
                            ? "Enviando..."
                            : "Enviar pedido"}
                    </button>
                </form>
            </section>

            {error && (
                <p role="alert">
                    {error}
                </p>
            )}

            <section>
                <h2>
                    Pedidos registrados
                </h2>

                {cargandoPedidos ? (
                    <p>
                        Cargando pedidos...
                    </p>
                ) : pedidos.length === 0 ? (
                    <p>
                        No hay pedidos registrados.
                    </p>
                ) : (
                    pedidos.map((pedido) => (
                        <article
                            key={pedido._id}
                        >
                            <h3>
                                Mesa{" "}
                                {pedido.mesa}
                            </h3>

                            <p>
                                Estado:{" "}
                                <strong>
                                    {
                                        pedido.estado
                                    }
                                </strong>
                            </p>

                            <ul>
                                {pedido.platos.map(
                                    (
                                        plato,
                                        index
                                    ) => (
                                        <li
                                            key={`${pedido._id}-${index}`}
                                        >
                                            {
                                                plato
                                            }
                                        </li>
                                    )
                                )}
                            </ul>

                            {pedido.estado ===
                                "listo" && (
                                <p>
                                    Pedido listo
                                    para servir
                                </p>
                            )}

                            <hr />
                        </article>
                    ))
                )}
            </section>
        </main>
    );
}

export default Mozo;