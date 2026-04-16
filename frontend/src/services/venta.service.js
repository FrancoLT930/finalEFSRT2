const API_URL = "http://localhost:3000/api/ventas";

// 1. FUNCIÓN PARA ENVIAR (La que ya tenías, ideal para el POS)
export const crearVenta = async (venta) => {
  const token = localStorage.getItem("token");

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}` // Usamos template strings para más limpieza
    },
    body: JSON.stringify(venta)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || "Error al registrar venta");
  }

  return await response.json();
};

export const obtenerVentas = async () => {
  const token = localStorage.getItem("token");

  const response = await fetch(API_URL, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });

  if (!response.ok) {
    
    console.warn("Servidor no disponible, cargando ventas locales...");
    return JSON.parse(localStorage.getItem("ventas") || "[]");
  }

  return await response.json();
};

export const obtenerDetalleVenta = async (id) => {
  const token = localStorage.getItem("token");
  const resp = await fetch(`http://localhost:3000/api/ventas/${id}`, {
    headers: { "Authorization": `Bearer ${token}` }
  });
  return await resp.json();
};