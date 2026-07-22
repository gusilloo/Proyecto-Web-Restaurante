const autorizarRoles = (...rolesPermitidos) => {
    const rolesNormalizados = rolesPermitidos.map((rol) =>
        String(rol).toLowerCase().trim()
    );

    return (req, res, next) => {
        try {
            const rolUsuario = String(req.user?.rol || "")
                .toLowerCase()
                .trim();

            if (!rolUsuario) {
                return res.status(401).json({
                    success: false,
                    message:
                        "No se pudo identificar el rol del usuario",
                    error: {}
                });
            }

            if (!rolesNormalizados.includes(rolUsuario)) {
                return res.status(403).json({
                    success: false,
                    message:
                        "No tienes permiso para realizar esta acción",
                    error: {}
                });
            }

            return next();
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Error validando los permisos",
                error: {
                    detail: error.message
                }
            });
        }
    };
};

module.exports = autorizarRoles;