const { poolPromise, sql } = require('../config/db');

const registrarVenta = async (req, res) => {
    // 1. Recibimos metodo_entrega ("Retiro"/"Delivery") y metodo_pago ("Efectivo"/"Tarjeta"/etc)
    const { metodo_entrega, metodo_pago, total, productos } = req.body;
    const usuario_id = req.user.id; 

    const pool = await poolPromise;
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        // Insertar en tabla Ventas (con las nuevas columnas)
        const requestVenta = new sql.Request(transaction);
        const ventaResult = await requestVenta
            .input("fecha", sql.DateTime, new Date())
            .input("total", sql.Decimal(10, 2), total)
            .input("entrega", sql.VarChar, metodo_entrega)
            .input("pago", sql.VarChar, metodo_pago)
            .input("usuario_id", sql.Int, usuario_id)
            .query(`
                INSERT INTO Ventas (fecha, total, metodo_entrega, metodo_pago, usuario_id)
                OUTPUT INSERTED.id
                VALUES (@fecha, @total, @entrega, @pago, @usuario_id)
            `);

        const venta_id = ventaResult.recordset[0].id;

        // Insertar detalle + actualizar stock
        for (let item of productos) {
            const requestItem = new sql.Request(transaction);

            // Verificar stock actual
            const stockResult = await requestItem
                .input("p_id", sql.Int, item.id)
                .query(`SELECT stock FROM Productos WHERE id = @p_id`);

            if (stockResult.recordset.length === 0) {
                throw new Error(`Producto con ID ${item.id} no encontrado`);
            }

            const stockActual = stockResult.recordset[0].stock;

            if (stockActual < item.cantidad) {
                throw new Error(`Stock insuficiente para producto ID ${item.id}`);
            }

            // Insertar detalle
            await requestItem
                .input("v_id", sql.Int, venta_id)
                .input("cant", sql.Int, item.cantidad)
                .input("prec", sql.Decimal(10, 2), item.precio)
                .input("subt", sql.Decimal(10, 2), item.cantidad * item.precio)
                .query(`
                    INSERT INTO DetalleVenta (venta_id, producto_id, cantidad, precio_unitario, subtotal)
                    VALUES (@v_id, @p_id, @cant, @prec, @subt)
                `);

            // Descontar stock
            await requestItem
                .query(`
                    UPDATE Productos
                    SET stock = stock - @cant
                    WHERE id = @p_id
                `);
        }

        await transaction.commit();

        res.status(201).json({
            message: "Venta registrada correctamente",
            venta_id
        });

    } catch (error) {
        if (transaction) await transaction.rollback();
        console.error("Error en registrarVenta:", error.message);
        res.status(500).json({ message: error.message });
    }
};

const obtenerVentas = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().query(`
            SELECT 
                v.id, 
                v.fecha, 
                v.total, 
                v.metodo_entrega, 
                v.metodo_pago, 
                u.nombre AS vendedor,
                (SELECT SUM(cantidad) FROM DetalleVenta WHERE venta_id = v.id) AS total_items
            FROM Ventas v
            INNER JOIN Usuarios u ON v.usuario_id = u.id
            ORDER BY v.fecha DESC
        `);

        res.json(result.recordset);
    } catch (error) {
        console.error("Error al obtener ventas:", error.message);
        res.status(500).json({ message: "Error al obtener el historial de ventas" });
    }
};

const obtenerDetalleVenta = async (req, res) => {
    const { id } = req.params; 
    try {
        const pool = await poolPromise;
        const result = await pool.request()
            .input("venta_id", sql.Int, id)
            .query(`
                SELECT 
                    dv.cantidad, 
                    dv.precio_unitario, 
                    dv.subtotal, 
                    p.nombre AS producto
                FROM DetalleVenta dv
                INNER JOIN Productos p ON dv.producto_id = p.id
                WHERE dv.venta_id = @venta_id
            `);

        res.json(result.recordset);
    } catch (error) {
        console.error("Error al obtener detalle:", error.message);
        res.status(500).json({ message: "Error al obtener el detalle de la venta" });
    }
};

module.exports = { registrarVenta, obtenerVentas, obtenerDetalleVenta };