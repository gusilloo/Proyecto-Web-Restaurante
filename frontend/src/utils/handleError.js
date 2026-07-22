const handleError = (error) => {
    if (error.response) {
        return (
            error.response.data?.message ||
            "El servidor rechazó la solicitud"
        );
    }

    if (error.request) {
        return "No hay respuesta del servidor";
    }

    if (error.code === "ECONNABORTED") {
        return "El servidor tardó demasiado en responder";
    }

    return (
        error.message ||
        "Ocurrió un error inesperado"
    );
};

export default handleError;