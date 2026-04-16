const express = require('express');
const router = express.Router();
const { registrarVenta, obtenerVentas, obtenerDetalleVenta } = require('../controllers/venta.controller');
const verifyToken = require('../middlewares/verifyToken');


//Ruta para guardar una venta
router.post("/", verifyToken, registrarVenta);


//Ruta para obtener todas las ventas
router.get("/", verifyToken, obtenerVentas);

// Ruta para obtener el detalle de una venta específica
router.get("/:id", verifyToken, obtenerDetalleVenta);

module.exports = router;