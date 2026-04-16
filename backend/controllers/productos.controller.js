const { poolPromise } = require('../config/db');
const sql = require('mssql');

// Obtener todos los productos
exports.obtenerProductos = async (req, res) => {
    try {
        const pool = await poolPromise;

        //Prueba de conexión
        const result = await pool.request().query('SELECT * FROM Productos');

        res.json(result.recordset);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener productos' });
    }
};

// Obtener producto por ID
exports.obtenerProductoPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await poolPromise;

        const result = await pool.request()
            .input('id', id)
            .query('SELECT * FROM Productos WHERE id = @id');

        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        res.json(result.recordset[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al obtener producto' });
    }
};

// Crear producto
exports.crearProducto = async (req, res) => {
    try {
        const { codigo, nombre, categoria, stock, precioCosto, precioVenta, imagen } = req.body;

        const pool = await poolPromise;

        await pool.request()
                .input('codigo', sql.VarChar, codigo)
                .input('nombre', sql.VarChar, nombre)
                .input('categoria', sql.VarChar, categoria)
                .input('stock', sql.Int, stock)
                .input('precioCosto', sql.Decimal(10, 2), precioCosto)
                .input('precioVenta', sql.Decimal(10, 2), precioVenta)
                .input('imagen', sql.NVarChar(sql.MAX), imagen)
                .query(`
                    INSERT INTO Productos (codigo, nombre, categoria, stock, precioCosto, precioVenta, imagen)
                    VALUES (@codigo, @nombre, @categoria, @stock, @precioCosto, @precioVenta, @imagen)
                `);

        res.status(201).json({ mensaje: 'Producto creado correctamente' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al crear producto' });
    }
};

// Actualizar producto
exports.actualizarProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const { codigo, nombre, categoria, stock, precioCosto, precioVenta, imagen } = req.body;

        const pool = await poolPromise;

        await pool.request()
            .input('id', id)
            .input('codigo', codigo)
            .input('nombre', nombre)
            .input('categoria', categoria)
            .input('stock', stock)
            .input('precioCosto', precioCosto)
            .input('precioVenta', precioVenta)
            .input('imagen', imagen || null)
            .query(`
                UPDATE Productos
                SET codigo = @codigo,
                    nombre = @nombre,
                    categoria = @categoria,
                    stock = @stock,
                    precioCosto = @precioCosto,
                    precioVenta = @precioVenta,
                    imagen = @imagen
                WHERE id = @id
            `);

        res.json({ mensaje: 'Producto actualizado correctamente' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al actualizar producto' });
    }
};

// Eliminar producto
exports.eliminarProducto = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("Eliminando ID:", id);
        const pool = await poolPromise;

        await pool.request()
            .input('id', id)
            .query('DELETE FROM Productos WHERE id = @id');

        res.json({ mensaje: 'Producto eliminado correctamente' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al eliminar producto' });
    }
};