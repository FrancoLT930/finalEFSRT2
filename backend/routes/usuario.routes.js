const express = require("express"); 
const router = express.Router();   
const usuarioController = require("../controllers/usuario.controller");

// 1. Obtener la lista de usuarios
router.get("/", usuarioController.getUsuarios);

// 2. Registrar un nuevo usuario
router.post("/", usuarioController.createEmpleado);

// 3. EDITAR DATOS
router.put("/:id", usuarioController.updateUsuario);

// 4. CAMBIAR ESTADO (Activar/Desactivar)
router.put("/estado/:id", usuarioController.toggleEstadoUsuario);

module.exports = router;