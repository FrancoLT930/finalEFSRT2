const API_URL = "http://localhost:3000/api/productos";

const getToken = () => localStorage.getItem("token");

// 📌 Obtener productos
export const obtenerProductos = async () => {
    const response = await fetch(API_URL, {
        headers: {
            Authorization: `Bearer ${getToken()}`
        }
    });

    if (!response.ok) {
        throw new Error("Error al obtener productos");
    }

    return await response.json();
};

// 📌 Crear producto
export const crearProducto = async (producto) => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(producto),
    });

    if (!response.ok) {
        throw new Error("Error al crear producto");
    }

    return await response.json();
};

// 📌 Eliminar producto
export const eliminarProducto = async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${getToken()}`
        }
    });

    if (!response.ok) {
        throw new Error("Error al eliminar producto");
    }

    return await response.json();
};

// 📌 Actualizar producto
export const actualizarProducto = async (id, producto) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(producto),
    });

    if (!response.ok) {
        throw new Error("Error al actualizar producto");
    }

    return await response.json();
};