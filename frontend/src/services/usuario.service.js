import axios from "axios";

const API_URL = "http://localhost:3000/api/usuarios"; 

const usuarioService = {
    // 1. Traer todos los usuarios (Admin)
    obtenerUsuarios: async () => {
        try {
            const res = await axios.get(API_URL);
            return res.data;
        } catch (error) {
            console.error("Error al obtener usuarios:", error);
            throw error;
        }
    },

    // 2. Registrar nuevo empleado (Incluye correo y telefono)
    registrarEmpleado: async (datos) => {
        try {
            const res = await axios.post(API_URL, datos);
            return res.data;
        } catch (error) {
            console.error("Error al registrar:", error);
            throw error;
        }
    },

    // 3. EDITAR DATOS (Nueva función)
    // Recibe el ID del usuario y el objeto con la nueva info
    actualizarUsuario: async (id, datos) => {
        try {
            const res = await axios.put(`${API_URL}/${id}`, datos);
            return res.data;
        } catch (error) {
            console.error("Error al actualizar usuario:", error);
            throw error;
        }
    },

    // 4. Cambiar estado (Activo/Inactivo)
    // IMPORTANTE: Ruta actualizada a /estado/:id para no chocar con la edición
    cambiarEstado: async (id, nuevoEstado) => {
        try {
            const res = await axios.put(`${API_URL}/estado/${id}`, { nuevoEstado });
            return res.data;
        } catch (error) {
            console.error("Error al cambiar estado:", error);
            throw error;
        }
    }
};

export default usuarioService;