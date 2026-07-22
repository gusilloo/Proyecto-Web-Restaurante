const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;

        if (!uri) {
            throw new Error(
                "La variable MONGODB_URI no está definida en el archivo .env"
            );
        }

        if (
            !uri.startsWith("mongodb://") &&
            !uri.startsWith("mongodb+srv://")
        ) {
            throw new Error(
                "MONGODB_URI debe comenzar con mongodb:// o mongodb+srv://"
            );
        }

        await mongoose.connect(uri);

        console.log("MongoDB conectado correctamente.");
    } catch (error) {
        console.error("Error conectando a MongoDB:", error.message);
        throw error;
    }
};

module.exports = conectarDB;