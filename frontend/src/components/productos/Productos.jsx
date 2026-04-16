import { useEffect, useState } from "react";
import { obtenerProductos, eliminarProducto } from "../../services/producto.service";
import ProductoTabla from "./ProductoTabla";
import ProductoForm from "./ProductoForm";

function Productos() {
  const [productos, setProductos] = useState([]);
  const [productoEditando, setProductoEditando] = useState(null);

  const cargarProductos = async () => {
    try {
      const data = await obtenerProductos();
      setProductos(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const handleEliminar = async (id) => {
    const confirmar = window.confirm("¿Seguro que deseas eliminar este producto?");
    if (!confirmar) return;

    try {
      await eliminarProducto(id);
      setProductos(productos.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Error al eliminar:", error);
    }
  };

  const handleEditar = (producto) => {
    setProductoEditando(producto);
  };

  return (
    <div>
      <ProductoForm
        productoEditando={productoEditando}
        onProductoGuardado={() => {
          cargarProductos();
          setProductoEditando(null);
        }}
      />

      <ProductoTabla
        productos={productos}
        onEliminar={handleEliminar}
        onEditar={handleEditar}
      />
    </div>
  );
}

export default Productos;