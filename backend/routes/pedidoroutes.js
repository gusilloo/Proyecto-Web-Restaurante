const express = require("express");

const {
    crearPedido,
    obtenerPedidos,
    obtenerPedidoPorId,
    actualizarPedido,
    actualizarEstadoPedido,
    eliminarPedido
} = require("../controllers/pedidoController");

const authMiddleware = require(
    "../middlewares/authMiddleware"
);

const autorizarRoles = require(
    "../middlewares/autorizarRoles"
);

const router = express.Router();

/*
 * Crear pedido:
 * solo el mozo.
 */
router.post(
    "/",
    authMiddleware,
    autorizarRoles("mozo"),
    crearPedido
);

/*
 * Ver todos los pedidos:
 * mozo y cocinero.
 */
router.get(
    "/",
    authMiddleware,
    autorizarRoles("mozo", "cocinero"),
    obtenerPedidos
);

/*
 * Ver un pedido por ID:
 * mozo y cocinero.
 */
router.get(
    "/:id",
    authMiddleware,
    autorizarRoles("mozo", "cocinero"),
    obtenerPedidoPorId
);

/*
 * Modificar mesa o platos:
 * solo el mozo.
 */
router.put(
    "/:id",
    authMiddleware,
    autorizarRoles("mozo"),
    actualizarPedido
);

/*
 * Cambiar el estado:
 * solo el cocinero.
 */
router.patch(
    "/:id/estado",
    authMiddleware,
    autorizarRoles("cocinero"),
    actualizarEstadoPedido
);

/*
 * Eliminar pedido:
 * solo el mozo.
 */
router.delete(
    "/:id",
    authMiddleware,
    autorizarRoles("mozo"),
    eliminarPedido
);

module.exports = router;