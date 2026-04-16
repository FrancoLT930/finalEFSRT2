const { poolPromise } = require('../config/db');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { usuario, contraseña } = req.body;

        if (!usuario || !contraseña) {
            return res.status(400).json({ error: "Usuario y contraseña obligatorios" });
        }

        const pool = await poolPromise;

        const result = await pool.request()
            .input('usuario', usuario)
            .input('contraseña', contraseña)
            .query(`
                SELECT id, nombre, usuario, rol
                FROM Usuarios
                WHERE usuario = @usuario 
                AND contraseña = @contraseña
                AND activo = 1
            `);

        if (result.recordset.length === 0) {
            return res.status(401).json({ error: "Credenciales incorrectas o usuario inactivo" });
        }

        const user = result.recordset[0];


        const token = jwt.sign(
            { id: user.id, rol: user.rol },
            process.env.JWT_SECRET.trim(),
            { expiresIn: "24h" }
        );

        res.json({
            mensaje: "Login exitoso",
            token: token,
            usuario: user
        });

    } catch (error) {
        console.error("Error en el login:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};