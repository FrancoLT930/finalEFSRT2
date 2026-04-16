const sql = require('mssql');

const config = {
    user: 'inventario_app',
    password: 'Invent@rio2025!',
    server: 'localhost',       
    database: 'SistemaInventario',
    port: 1433,               
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

const poolPromise = new sql.ConnectionPool(config)
    .connect()
    .then(pool => {
        //DEBUG: CONEXIÓN EXITOSA
        console.log('¡Conexión a SQL Server EXITOSA!');
        return pool;
    })
    .catch(err => {
        //DEBUG: ERROR DE CONEXIÓN
        console.error('Error al conectar a la base de datos:');
        console.error(err);
        throw err;
    });

module.exports = { sql, poolPromise };