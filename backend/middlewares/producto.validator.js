const { body, validationResult } = require('express-validator');

const validarProducto = [
    body('codigo')
        .notEmpty().withMessage('El código es obligatorio'),

    body('nombre')
        .notEmpty().withMessage('El nombre es obligatorio'),

    body('categoria')
        .notEmpty().withMessage('La categoría es obligatoria'),

    body('stock')
        .isInt({ min: 0 }).withMessage('El stock debe ser un número entero mayor o igual a 0'),

    body('precioCosto')
        .isFloat({ min: 0 }).withMessage('El precio costo debe ser mayor o igual a 0'),

    body('precioVenta')
        .isFloat({ min: 0 }).withMessage('El precio venta debe ser mayor o igual a 0'),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errores: errors.array() });
        }
        next();
    }
];

module.exports = {
    validarProducto
};