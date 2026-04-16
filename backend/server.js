require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { poolPromise } = require('./config/db');

const productosRoutes = require('./routes/productos.routes'); 
const authRoutes = require('./routes/auth.routes');
const ventasRoutes = require('./routes/venta.routes');
const usuariosRoutes = require('./routes/usuario.routes');

const app = express();

app.use(cors());

// --- PARA SOPORTAR IMÁGENES PESADAS ---
app.use(express.json({ limit: '50mb' })); 
app.use(express.urlencoded({ limit: '50mb', extended: true }));


//Rutas API
app.use('/api/productos', productosRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/usuarios', usuariosRoutes);

let dbPool = null;

(async () => {
    try {
        dbPool = await poolPromise;
        console.log('→ Pool de conexión inicializado correctamente ✓');
    } catch (err) {
        console.error('× Error crítico al conectar a la base de datos');
        console.error(err.message);
        process.exit(1);
    }
})();

app.get('/', async (req, res) => {
    try {
        if (!dbPool) return res.status(503).json({ error: 'DB no lista aún' });

        const result = await dbPool.request().query('SELECT 1 AS prueba');

        res.json({
            mensaje: 'Conexión OK',
            prueba: result.recordset[0]
        });

    } catch (err) {
        console.error('[RUTA /] Error:', err.message);
        res.status(500).json({
            error: 'Error al consultar la DB',
            detalle: err.message
        });
    }
});

const PORT = 3000;
app.listen(PORT, () =>
    console.log(`Servidor corriendo en http://localhost:${PORT}`)
);