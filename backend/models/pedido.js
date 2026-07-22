const mongoose = require("mongoose");

const pedidoSchema = new mongoose.Schema(
    {
        mesa: {
            type: Number,
            required: [true, "La mesa es obligatoria"],
            min: [1, "La mesa debe ser mayor que cero"]
        },

        platos: {
            type: [String],
            required: [true, "Los platos son obligatorios"],
            validate: {
                validator(platos) {
                    return Array.isArray(platos) && platos.length > 0;
                },
                message: "Debe seleccionar al menos un plato"
            }
        },

        estado: {
            type: String,
            enum: {
                values: [
                    "pendiente",
                    "preparacion",
                    "listo",
                    "entregado"
                ],
                message: "El estado del pedido no es válido"
            },
            default: "pendiente"
        },

        creadoPor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: [true, "El usuario creador es obligatorio"]
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

module.exports = mongoose.model("Pedido", pedidoSchema);