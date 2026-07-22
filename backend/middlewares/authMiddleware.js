const jwt = require("jsonwebtoken");

const validarToken = (req, res, next) => {
    try {
        const authorization = req.headers.authorization;

        if (!authorization) {
            return res.status(401).json({
                success: false,
                message: "Token no proporcionado",
                error: {}
            });
        }

        const partesToken = authorization.split(" ");

        if (
            partesToken.length !== 2 ||
            partesToken[0].toLowerCase() !== "bearer" ||
            !partesToken[1]
        ) {
            return res.status(401).json({
                success: false,
                message: "Formato de token inválido",
                error: {}
            });
        }

        const token = partesToken[1].trim();

        const usuarioDecodificado = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = usuarioDecodificado;

        return next();
    } catch (error) {
        console.error(
            "Error validando token:",
            error.message
        );

        return res.status(401).json({
            success: false,
            message: "Token inválido o expirado",
            error: {
                detail: error.message
            }
        });
    }
};

module.exports = validarToken;