const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const pedidoRoutes = require("./routes/pedidoRoutes");

const app = express();

const origenesPermitidos = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            /*
             * Permite peticiones sin origin como Postman,
             * Thunder Client y aplicaciones móviles.
             */
            if (!origin) {
                return callback(null, true);
            }

            if (origenesPermitidos.includes(origin)) {
                return callback(null, true);
            }

            return callback(
                new Error(
                    `Origen no permitido por CORS: ${origin}`
                )
            );
        },
        credentials: true,
        methods: [
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
        ],
        allowedHeaders: [
            "Content-Type",
            "Authorization"
        ]
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "API del restaurante funcionando"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/pedidos", pedidoRoutes);

/*
 * Ruta no encontrada.
 */
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Ruta no encontrada",
        error: {}
    });
});

/*
 * Middleware global de errores.
 */
app.use((error, req, res, next) => {
    console.error("Error global:", error.message);

    return res.status(500).json({
        success: false,
        message: error.message || "Error interno del servidor",
        error: {
            detail: error.message
        }
    });
});

module.exports = app;