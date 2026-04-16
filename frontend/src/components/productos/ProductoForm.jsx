import { useState, useEffect } from "react";
import { crearProducto, actualizarProducto } from "../../services/producto.service";

const initialState = {
  codigo: "",
  nombre: "",
  categoria: "",
  stock: "",
  precioCosto: "",
  precioVenta: "",
  imagen: ""
};

function ProductoForm({ productoEditando, onProductoGuardado }) {

  const [form, setForm] = useState(initialState);

  useEffect(() => {
    if (productoEditando) {
      setForm(productoEditando);
    } else {
      setForm(initialState);
    }
  }, [productoEditando]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (productoEditando) {
        await actualizarProducto(productoEditando.id, form);
      } else {
        await crearProducto(form);
      }

      onProductoGuardado();
      setForm(initialState);

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>

      <input
        type="text"
        name="codigo"
        placeholder="Código"
        value={form.codigo}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="nombre"
        placeholder="Nombre"
        value={form.nombre}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="categoria"
        placeholder="Categoría"
        value={form.categoria}
        onChange={handleChange}
        required
      />

      <input
        type="number"
        name="stock"
        placeholder="Stock"
        value={form.stock}
        onChange={handleChange}
        required
      />

      <input
        type="number"
        step="0.01"
        name="precioCosto"
        placeholder="Precio Costo"
        value={form.precioCosto}
        onChange={handleChange}
        required
      />

      <input
        type="number"
        step="0.01"
        name="precioVenta"
        placeholder="Precio Venta"
        value={form.precioVenta}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="imagen"
        placeholder="URL Imagen"
        value={form.imagen}
        onChange={handleChange}
      />

      <button type="submit">
        {productoEditando ? "Actualizar Producto" : "Crear Producto"}
      </button>

    </form>
  );
}

export default ProductoForm;