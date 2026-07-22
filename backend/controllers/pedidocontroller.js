const Pedido = require("../models/pedido.js");

/*
 * Crear un nuevo pedido.
 * Solo debería usarlo el mozo.
 */
const crearPedido = async (req, res) => {
    try {
        const {
            mesa,
            platos
        } = req.body;

        if (!mesa) {
            return res.status(400).json({
                success: false,
                message: "Debes seleccionar una mesa",
                error: {}
            });
        }

        if (
            !Array.isArray(platos) ||
            platos.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Debes seleccionar al menos un plato",
                error: {}
            });
        }

        const numeroMesa = Number(mesa);

        if (
            Number.isNaN(numeroMesa) ||
            numeroMesa <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "El número de mesa no es válido",
                error: {}
            });
        }

        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message:
                    "No se pudo identificar al usuario",
                error: {}
            });
        }

        const nuevoPedido = await Pedido.create({
            mesa: numeroMesa,
            platos,
            estado: "pendiente",
            creadoPor: req.user.id
        });

        const io = req.app.get("io");

        if (io) {
            io.emit(
                "pedido:nuevo",
                nuevoPedido
            );
        }

        return res.status(201).json({
            success: true,
            message: "Pedido creado correctamente",
            data: nuevoPedido
        });
    } catch (error) {
        console.error(
            "Error creando pedido:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Error al crear el pedido",
            error: {
                detail: error.message
            }
        });
    }
};


/*
 * Obtener todos los pedidos.
 * Puede usarlo el mozo y el cocinero.
 */
const obtenerPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find()
            .populate(
                "creadoPor",
                "nombre correo rol"
            )
            .sort({
                createdAt: -1
            });

        return res.status(200).json({
            success: true,
            message:
                "Pedidos obtenidos correctamente",
            data: pedidos
        });
    } catch (error) {
        console.error(
            "Error obteniendo pedidos:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                "Error al obtener los pedidos",
            error: {
                detail: error.message
            }
        });
    }
};


/*
 * Obtener un pedido por su ID.
 */
const obtenerPedidoPorId = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        const pedido = await Pedido.findById(id)
            .populate(
                "creadoPor",
                "nombre correo rol"
            );

        if (!pedido) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado",
                error: {}
            });
        }

        return res.status(200).json({
            success: true,
            message:
                "Pedido obtenido correctamente",
            data: pedido
        });
    } catch (error) {
        console.error(
            "Error obteniendo pedido por ID:",
            error
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message:
                    "El ID del pedido no es válido",
                error: {
                    detail: error.message
                }
            });
        }

        return res.status(500).json({
            success: false,
            message:
                "Error al obtener el pedido",
            error: {
                detail: error.message
            }
        });
    }
};


/*
 * Actualizar mesa o platos de un pedido.
 * Normalmente lo usa el mozo.
 */
const actualizarPedido = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        const {
            mesa,
            platos
        } = req.body;

        const datosActualizar = {};

        if (mesa !== undefined) {
            const numeroMesa = Number(mesa);

            if (
                Number.isNaN(numeroMesa) ||
                numeroMesa <= 0
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "El número de mesa no es válido",
                    error: {}
                });
            }

            datosActualizar.mesa = numeroMesa;
        }

        if (platos !== undefined) {
            if (
                !Array.isArray(platos) ||
                platos.length === 0
            ) {
                return res.status(400).json({
                    success: false,
                    message:
                        "Debe existir al menos un plato",
                    error: {}
                });
            }

            datosActualizar.platos = platos;
        }

        if (
            Object.keys(datosActualizar).length === 0
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "No se enviaron datos para actualizar",
                error: {}
            });
        }

        const pedidoActualizado =
            await Pedido.findByIdAndUpdate(
                id,
                datosActualizar,
                {
                    new: true,
                    runValidators: true
                }
            ).populate(
                "creadoPor",
                "nombre correo rol"
            );

        if (!pedidoActualizado) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado",
                error: {}
            });
        }

        const io = req.app.get("io");

        if (io) {
            io.emit(
                "pedido:actualizado",
                pedidoActualizado
            );
        }

        return res.status(200).json({
            success: true,
            message:
                "Pedido actualizado correctamente",
            data: pedidoActualizado
        });
    } catch (error) {
        console.error(
            "Error actualizando pedido:",
            error
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message:
                    "El ID del pedido no es válido",
                error: {
                    detail: error.message
                }
            });
        }

        return res.status(500).json({
            success: false,
            message:
                "Error al actualizar el pedido",
            error: {
                detail: error.message
            }
        });
    }
};


/*
 * Actualizar únicamente el estado del pedido.
 * Normalmente lo usa el cocinero.
 */
const actualizarEstadoPedido = async (
    req,
    res
) => {
    try {
        const {
            id
        } = req.params;

        const {
            estado
        } = req.body;

        const estadosPermitidos = [
            "pendiente",
            "preparacion",
            "listo"
        ];

        const estadoNormalizado = String(
            estado || ""
        )
            .toLowerCase()
            .trim();

        if (
            !estadosPermitidos.includes(
                estadoNormalizado
            )
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "El estado proporcionado no es válido",
                error: {}
            });
        }

        const pedidoActualizado =
            await Pedido.findByIdAndUpdate(
                id,
                {
                    estado: estadoNormalizado
                },
                {
                    new: true,
                    runValidators: true
                }
            ).populate(
                "creadoPor",
                "nombre correo rol"
            );

        if (!pedidoActualizado) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado",
                error: {}
            });
        }

        const io = req.app.get("io");

        if (io) {
            io.emit(
                "pedido:estadoActualizado",
                pedidoActualizado
            );

            /*
             * Evento adicional para avisar al mozo
             * cuando el pedido esté listo.
             */
            if (estadoNormalizado === "listo") {
                io.emit(
                    "pedido:notificacionMozo",
                    {
                        pedidoId:
                            pedidoActualizado._id,
                        mesa:
                            pedidoActualizado.mesa,
                        estado:
                            pedidoActualizado.estado,
                        message:
                            `El pedido de la mesa ${pedidoActualizado.mesa} está listo para servir`
                    }
                );
            }
        }

        return res.status(200).json({
            success: true,
            message:
                "Estado actualizado correctamente",
            data: pedidoActualizado
        });
    } catch (error) {
        console.error(
            "Error actualizando estado:",
            error
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message:
                    "El ID del pedido no es válido",
                error: {
                    detail: error.message
                }
            });
        }

        return res.status(500).json({
            success: false,
            message:
                "Error al actualizar el estado del pedido",
            error: {
                detail: error.message
            }
        });
    }
};


/*
 * Eliminar un pedido.
 */
const eliminarPedido = async (req, res) => {
    try {
        const {
            id
        } = req.params;

        const pedidoEliminado =
            await Pedido.findByIdAndDelete(id);

        if (!pedidoEliminado) {
            return res.status(404).json({
                success: false,
                message: "Pedido no encontrado",
                error: {}
            });
        }

        const io = req.app.get("io");

        if (io) {
            io.emit(
                "pedido:eliminado",
                {
                    pedidoId:
                        pedidoEliminado._id
                }
            );
        }

        return res.status(200).json({
            success: true,
            message:
                "Pedido eliminado correctamente",
            data: {
                pedidoId:
                    pedidoEliminado._id
            }
        });
    } catch (error) {
        console.error(
            "Error eliminando pedido:",
            error
        );

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message:
                    "El ID del pedido no es válido",
                error: {
                    detail: error.message
                }
            });
        }

        return res.status(500).json({
            success: false,
            message:
                "Error al eliminar el pedido",
            error: {
                detail: error.message
            }
        });
    }
};


module.exports = {
    crearPedido,
    obtenerPedidos,
    obtenerPedidoPorId,
    actualizarPedido,
    actualizarEstadoPedido,
    eliminarPedido
};