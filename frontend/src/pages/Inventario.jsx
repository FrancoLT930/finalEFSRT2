import { useEffect, useState } from "react";
import {
  obtenerProductos,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} from "../services/producto.service";
import { useNavigate } from "react-router-dom";
import "../styles/inventario.css";

function Inventario() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [filtroStock, setFiltroStock] = useState("");

  const [formData, setFormData] = useState({
    codigo: "",
    nombre: "",
    categoria: "",
    stock: "",
    precioCosto: "",
    precioVenta: "",
    imagen: ""
  });

  const [preview, setPreview] = useState(null);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const data = await obtenerProductos();
      setProductos(data);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImagen = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setPreview(reader.result);
        setFormData({ ...formData, imagen: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const datosFinales = {
      ...formData,
      stock: parseInt(formData.stock),
      precioCosto: parseFloat(formData.precioCosto),
      precioVenta: parseFloat(formData.precioVenta)
    };

    try {
      if (editando) {
        await actualizarProducto(editando, datosFinales);
      } else {
        await crearProducto(datosFinales);
      }
      cerrarModal();
      cargarProductos();
    } catch (error) {
      alert("Error al procesar el producto.");
      console.error(error);
    }
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setEditando(null);
    setPreview(null);
    setFormData({ codigo: "", nombre: "", categoria: "", stock: "", precioCosto: "", precioVenta: "", imagen: "" });
  };

  const handleEditar = (p) => {
    setFormData({
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria,
      stock: p.stock,
      precioCosto: p.precioCosto,
      precioVenta: p.precioVenta,
      imagen: p.imagen || ""
    });
    setEditando(p.id || p._id);
    setPreview(p.imagen || null);
    setModalAbierto(true);
  };

  const handleEliminar = async (id) => {
    if (window.confirm("¿Seguro que deseas eliminar este producto?")) {
      try {
        await eliminarProducto(id);
        cargarProductos();
      } catch (error) {
        console.error("Error al eliminar:", error);
      }
    }
  };

  const productosFiltrados = productos.filter(p => {
    const cumpleCategoria = filtroCategoria === "" || p.categoria === filtroCategoria;
    const cumpleStock = filtroStock === "" || p.stock <= parseInt(filtroStock);
    return cumpleCategoria && cumpleStock;
  });

  const limpiarFiltros = () => {
    setFiltroCategoria("");
    setFiltroStock("");
  };

  return (
    <div className="inventario-page">
      <div className="header">
        <img src="/assets/img/logo-alexa.png" alt="Logo" className="logo-header" />
        <h1>Gestión de Inventario</h1>
        <div className="user-info">
          <button onClick={() => navigate("/dashboard")} className="btn-volver">Volver</button>
          <button onClick={() => navigate("/")} className="btn-logout">Cerrar sesión</button>
        </div>
      </div>

      <div className="container">
        <button className="btn-nuevo" onClick={() => setModalAbierto(true)}>
          + Nuevo Producto
        </button>

        <div className="filtros-container">
          <h3>Búsqueda y Filtros Críticos</h3>
          <div className="filtros-grid">
            <div className="filtro-group">
              <label>Filtrar por Categoría:</label>
              <select value={filtroCategoria} onChange={(e) => setFiltroCategoria(e.target.value)}>
                <option value="">Todas las categorías</option>
                <option value="Abarrotes">Abarrotes</option>
                <option value="Lácteos">Lácteos</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Limpieza">Limpieza</option>
                <option value="Snacks">Snacks</option>
                <option value="Mascotas">Mascotas</option>
                <option value="Otros">Otros</option>
              </select>
            </div>

            <div className="filtro-group">
              <label>Ver Stock menor o igual a:</label>
              <input
                type="number"
                placeholder="Ej: 10"
                value={filtroStock}
                onChange={(e) => setFiltroStock(e.target.value)}
              />
            </div>

            <button className="btn-limpiar" onClick={limpiarFiltros}>
              Limpiar Filtros
            </button>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Código</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>P. Costo</th>
              <th>P. Venta</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.length > 0 ? (
              productosFiltrados.map(p => (
                <tr key={p.id || p._id}>
                  <td>
                    <img src={p.imagen || "/assets/img/default-prod.png"} alt="prod" className="prod-img-table" />
                  </td>
                  <td>{p.codigo}</td>
                  <td>{p.nombre}</td>
                  <td>{p.categoria}</td>
                  <td className={p.stock <= 10 ? 'stock-bajo' : ''}>{p.stock}</td>
                  <td>S/ {parseFloat(p.precioCosto).toFixed(2)}</td>
                  <td>S/ {parseFloat(p.precioVenta).toFixed(2)}</td>
                  <td>
                    <button className="btn-editar" onClick={() => handleEditar(p)}>Editar</button>
                    <button className="btn-eliminar" onClick={() => handleEliminar(p.id || p._id)}>Eliminar</button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" style={{textAlign: 'center', padding: '30px'}}>
                  No se encontraron productos.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL CORREGIDO */}
      {modalAbierto && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editando ? "Editar Producto" : "Nuevo Producto"}</h2>
            
            <form onSubmit={handleSubmit} className="modal-form">
              {/* Contenedor con Scroll para los campos */}
              <div className="form-body">
                <label>Código</label>
                <input name="codigo" value={formData.codigo} onChange={handleChange} required />
                
                <label>Nombre</label>
                <input name="nombre" value={formData.nombre} onChange={handleChange} required />
                
                <label>Categoría</label>
                <select name="categoria" value={formData.categoria} onChange={handleChange} required>
                  <option value="">Seleccionar...</option>
                  <option value="Abarrotes">Abarrotes</option>
                  <option value="Lácteos">Lácteos</option>
                  <option value="Bebidas">Bebidas</option>
                  <option value="Limpieza">Limpieza</option>
                  <option value="Snacks">Snacks</option>
                  <option value="Mascotas">Mascotas</option>
                  <option value="Otros">Otros</option>
                </select>

                <label>Stock {editando ? "Actual" : "Inicial"}</label>
                <input type="number" name="stock" value={formData.stock} onChange={handleChange} required />
                
                <label>Precio Costo (S/)</label>
                <input type="number" step="0.01" name="precioCosto" value={formData.precioCosto} onChange={handleChange} required />
                
                <label>Precio Venta (S/)</label>
                <input type="number" step="0.01" name="precioVenta" value={formData.precioVenta} onChange={handleChange} required />

                <label>Imagen del Producto</label>
                <input type="file" accept="image/*" onChange={handleImagen} />
                {preview && <img src={preview} alt="preview" className="preview-img" />}
              </div>

              {/* Botones fijos al final */}
              <div className="botones">
                <button className="btn-guardar" type="submit">
                  {editando ? "Actualizar" : "Guardar"}
                </button>
                <button className="btn-cancelar" type="button" onClick={cerrarModal}>Cancelar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventario;