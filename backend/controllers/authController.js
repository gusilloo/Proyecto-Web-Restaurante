const bcrypt = require("bcrypt");

const Usuario = require("../models/Usuario");
const generateToken = require("../utils/generateToken");

const registrarUsuario = async (req, res) => {
    try {
        const {
            nombre,
            correo,
            password,
            rol
        } = req.body;

        if (!nombre || !correo || !password || !rol) {
            return res.status(400).json({
                success: false,
                message: "Todos los campos son obligatorios",
                error: {}
            });
        }

        const correoNormalizado = String(correo)
            .toLowerCase()
            .trim();

        const rolNormalizado = String(rol)
            .toLowerCase()
            .trim();

        const rolesPermitidos = [
            "mozo",
            "cocinero"
        ];

        if (!rolesPermitidos.includes(rolNormalizado)) {
            return res.status(400).json({
                success: false,
                message: "El rol proporcionado no es válido",
                error: {}
            });
        }

        const usuarioExistente = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (usuarioExistente) {
            return res.status(400).json({
                success: false,
                message:
                    "El correo ya se encuentra registrado",
                error: {}
            });
        }

        const passwordEncriptada = await bcrypt.hash(
            password,
            10
        );

        const nuevoUsuario = await Usuario.create({
            nombre: String(nombre).trim(),
            correo: correoNormalizado,
            password: passwordEncriptada,
            rol: rolNormalizado
        });

        return res.status(201).json({
            success: true,
            message: "Usuario registrado correctamente",
            data: {
                id: nuevoUsuario._id,
                nombre: nuevoUsuario.nombre,
                correo: nuevoUsuario.correo,
                rol: nuevoUsuario.rol
            }
        });
    } catch (error) {
        console.error(
            "Error registrando usuario:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Error al registrar usuario",
            error: {
                detail: error.message
            }
        });
    }
};

const iniciarSesion = async (req, res) => {
    try {
        const {
            correo,
            password
        } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                success: false,
                message:
                    "Correo y contraseña son obligatorios",
                error: {}
            });
        }

        const correoNormalizado = String(correo)
            .toLowerCase()
            .trim();

        const usuario = await Usuario.findOne({
            correo: correoNormalizado
        });

        if (!usuario) {
            return res.status(401).json({
                success: false,
                message: "Credenciales incorrectas",
                error: {}
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                success: false,
                message: "Credenciales incorrectas",
                error: {}
            });
        }

        const token = generateToken(
            usuario._id,
            usuario.rol
        );

        return res.status(200).json({
            success: true,
            message: "Inicio de sesión exitoso",
            data: {
                id: usuario._id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol,
                token
            }
        });
    } catch (error) {
        console.error(
            "Error iniciando sesión:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Error al iniciar sesión",
            error: {
                detail: error.message
            }
        });
    }
};

module.exports = {
    registrarUsuario,
    iniciarSesion
};