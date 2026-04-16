const { poolPromise } = require('../config/db');

const usuarioController = {
    // 1. Obtener usuarios 
    getUsuarios: async (req, res) => {
        try {
            const pool = await poolPromise;
            const result = await pool.request().query(
                "SELECT id, nombre, usuario, rol, activo, correo, telefono, fecha_creacion FROM usuarios WHERE rol != 'admin' ORDER BY id DESC"
            );
            res.json(result.recordset);
        } catch (error) {
            res.status(500).json({ message: "Error al obtener usuarios" });
        }
    },

    // 2. Registrar
    createEmpleado: async (req, res) => {
        const { nombre, usuario, password, correo, telefono } = req.body;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('nombre', nombre)
                .input('usuario', usuario)
                .input('contraseña', password)
                .input('correo', correo || null) // Si no viene, se guarda como NULL
                .input('telefono', telefono || null)
                .query(
                    `INSERT INTO usuarios (nombre, usuario, contraseña, correo, telefono, rol, activo, fecha_creacion) 
                     VALUES (@nombre, @usuario, @contraseña, @correo, @telefono, 'empleado', 1, GETDATE())`
                );
            res.status(201).json({ message: "Empleado registrado" });
        } catch (error) {
            res.status(500).json({ message: "Error al registrar empleado" });
        }
    },

    // 3. EDITAR USUARIO
    updateUsuario: async (req, res) => {
        const { id } = req.params;
        const { nombre, usuario, password, correo, telefono } = req.body;

        try {
            const pool = await poolPromise;
            const request = pool.request()
                .input('id', id)
                .input('nombre', nombre)
                .input('usuario', usuario)
                .input('correo', correo || null)
                .input('telefono', telefono || null);

            let query = "UPDATE usuarios SET nombre = @nombre, usuario = @usuario, correo = @correo, telefono = @telefono";

            // LÓGICA DE CONTRASEÑA OPCIONAL:
            // Solo si el password tiene contenido, lo agregamos al UPDATE
            if (password && password.trim() !== "") {
                request.input('contraseña', password);
                query += ", contraseña = @contraseña";
            }

            query += " WHERE id = @id";

            await request.query(query);
            res.json({ message: "Usuario actualizado correctamente" });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Error al actualizar el usuario" });
        }
    },

    // 4. Activar/Desactivar
    toggleEstadoUsuario: async (req, res) => {
        const { id } = req.params;
        const { nuevoEstado } = req.body;
        try {
            const pool = await poolPromise;
            await pool.request()
                .input('id', id)
                .input('estado', nuevoEstado)
                .query("UPDATE usuarios SET activo = @estado WHERE id = @id");
            res.json({ message: "Estado actualizado" });
        } catch (error) {
            res.status(500).json({ message: "Error al cambiar estado" });
        }
    }
};

module.exports = usuarioController;