import { useEffect, useState, useMemo } from "react";
import { obtenerProductos } from "../services/producto.service";
import { crearVenta } from "../services/venta.service";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaSignOutAlt, FaStore, FaMotorcycle, FaSearch, FaTimes, FaPrint } from 'react-icons/fa';
import "../styles/ventas.css";

function Ventas() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [carrito, setCarrito] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [esDelivery, setEsDelivery] = useState(false);
  const [metodoPago, setMetodoPago] = useState("Efectivo"); // Nuevo estado de pago
  const [boletaVisible, setBoletaVisible] = useState(false);
  const [ventaFinal, setVentaFinal] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => { cargarProductos(); }, []);

  const cargarProductos = async () => {
    try {
      const data = await obtenerProductos();
      setProductos(data);
    } catch (error) { console.error("Error cargando productos:", error); }
  };

  const productosAleatorios = useMemo(() => {
    return [...productos].sort(() => Math.random() - 0.5);
  }, [productos]);

  const agregarAlCarrito = (producto) => {
    if (producto.stock <= 0) return alert("Sin stock");
    const idProd = producto.id || producto._id;
    const existente = carrito.find(p => (p.id || p._id) === idProd);

    if (existente) {
      if (existente.cantidad >= producto.stock) return alert("Stock insuficiente");
      setCarrito(carrito.map(p => (p.id || p._id) === idProd ? { ...p, cantidad: p.cantidad + 1 } : p));
    } else {
      setCarrito([...carrito, { ...producto, cantidad: 1 }]);
    }
    setBusqueda("");
  };

  const vaciarCarritoConConfirmacion = () => {
    if (carrito.length === 0) return;
    const confirmar = window.confirm("¿Estás seguro de que quieres limpiar la venta?");
    if (confirmar) setCarrito([]);
  };

  const cambiarCantidad = (id, nuevaCant) => {
    const productoOriginal = productos.find(p => (p.id || p._id) === id);
    let cant = parseInt(nuevaCant);
    if (isNaN(cant) || cant < 1) cant = 1;
    if (cant > productoOriginal.stock) cant = productoOriginal.stock;
    setCarrito(carrito.map(p => (p.id || p._id) === id ? { ...p, cantidad: cant } : p));
  };

  const totalProductos = carrito.reduce((acc, p) => acc + p.precioVenta * p.cantidad, 0);
  const totalFinal = totalProductos + (esDelivery ? 8 : 0);

  const confirmarVenta = async () => {
    if (carrito.length === 0 || isLoading) return;

    setIsLoading(true);
    try {
      const ventaData = {
        metodo_entrega: esDelivery ? "Delivery" : "Retiro", // Nuevo nombre
        metodo_pago: metodoPago,                           // Nuevo campo
        total: totalFinal,
        productos: carrito.map(p => ({ 
          id: p.id || p._id, 
          cantidad: p.cantidad, 
          precio: p.precioVenta 
        }))
      };

      await crearVenta(ventaData);
      
      setVentaFinal({ 
        fecha: new Date().toLocaleString(), 
        metodo_pago: metodoPago,
        metodo_entrega: esDelivery ? "Delivery (+S/8.00)" : "Retiro en tienda", 
        items: [...carrito], 
        total: totalFinal 
      });
      
      setBoletaVisible(true);
      setCarrito([]);
      await cargarProductos();
      
    } catch (error) {
      alert("Error al procesar venta: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resultadosBusqueda = busqueda.length >= 2 
    ? productos.filter(p => p.codigo.toLowerCase().includes(busqueda.toLowerCase()) || p.nombre.toLowerCase().includes(busqueda.toLowerCase())).slice(0, 6) 
    : [];

  return (
    <div className="pos-wrapper">
      <div className="header">
        <img src="/assets/img/logo-alexa.png" alt="Logo" className="logo-header" />
        <h1>Distribuidora Alexa: Punto de Venta</h1>
        <div className="user-info">
          <button onClick={() => navigate("/dashboard")} className="btn-volver"><FaArrowLeft /> Volver</button>
          <button onClick={() => navigate("/")} className="btn-logout"><FaSignOutAlt /> Cerrar sesión</button>
        </div>
      </div>

      <div className="container">
        {/* Slider de productos */}
        <div className="slider-container">
          <div className="slider-title">Productos disponibles</div>
          <div className="slider">
            <div className="slider-track">
              {productosAleatorios.concat(productosAleatorios).map((p, index) => (
                <div key={`${p.id || p._id}-${index}`} className="producto-slider" onClick={() => agregarAlCarrito(p)}>
                  <img src={p.imagen || "/assets/img/default-prod.png"} alt={p.nombre} />
                  <p>{p.nombre}</p>
                  <strong>S/ {parseFloat(p.precioVenta).toFixed(2)}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Buscador */}
        <div className="search-box">
          <div className="input-container">
            <FaSearch className="search-icon" />
            <input type="text" placeholder="Buscar por código o nombre..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
          </div>
          {resultadosBusqueda.length > 0 && (
            <div className="resultados">
              {resultadosBusqueda.map(p => (
                <div key={p.id || p._id} className="item" onClick={() => agregarAlCarrito(p)}>
                  <img src={p.imagen || "/assets/img/default-prod.png"} className="prod-img-search" alt="" />
                  <div className="info">
                    <strong>{p.codigo}</strong> - {p.nombre}<br />
                    <b>Stock: {p.stock} | S/ {parseFloat(p.precioVenta).toFixed(2)}</b>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="right-column">
          {/* Selector de Entrega */}
          <div className="metodo-entrega">
            <div className="toggle-switch">
              <div className={`opcion ${!esDelivery ? 'activo' : ''}`} onClick={() => setEsDelivery(false)}>
                <FaStore /> Retiro
              </div>
              <div className={`opcion ${esDelivery ? 'activo activo-delivery' : ''}`} onClick={() => setEsDelivery(true)}>
                <FaMotorcycle /> Delivery
              </div>
            </div>
          </div>

          <div className="carrito-section">
            <h2>Carrito de venta</h2>
            <div className="table-container-pos">
                <table>
                <thead>
                    <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>Subtotal</th>
                    <th></th>
                    </tr>
                </thead>
                <tbody>
                    {carrito.map(item => (
                    <tr key={item.id || item._id}>
                        <td>{item.nombre}</td>
                        <td>
                        <input type="number" className="input-cant" value={item.cantidad} min="1" onChange={(e) => cambiarCantidad(item.id || item._id, e.target.value)} />
                        </td>
                        <td>S/ {(item.cantidad * item.precioVenta).toFixed(2)}</td>
                        <td><button className="btn-eliminar" onClick={() => setCarrito(carrito.filter(c => c !== item))}><FaTimes /></button></td>
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>

            <div className="total">
              <strong>TOTAL: S/ {totalFinal.toFixed(2)}</strong>
              {esDelivery && <div className="delivery-label">+ S/ 8.00 Delivery</div>}
            </div>

            {/* --- NUEVA SECCIÓN DE PAGO --- */}
            <div className="pago-selector-container">
              <p className="pago-label">Método de Pago:</p>
                <div className="pago-grid">
                  {["Efectivo", "Tarjeta", "Yape", "Plin"].map(m => (
                    <button 
                      key={m} 
                      // La clase será "activo-Efectivo", "activo-Tarjeta", etc.
                      className={`btn-pago-opt ${metodoPago === m ? `activo-${m}` : ''}`}
                      onClick={() => setMetodoPago(m)}
                    >
                      {m}
                    </button>
                  ))}
                </div>
            </div>

            <button 
              className="btn-cobrar" 
              disabled={carrito.length === 0 || isLoading} 
              onClick={confirmarVenta}
            >
              {isLoading ? "PROCESANDO..." : "COBRAR"}
            </button>
            <button className="btn-vaciar" onClick={vaciarCarritoConConfirmacion}>Vaciar carrito</button>
          </div>
        </div>
      </div>

      {/* --- BOLETA MEJORADA (ESTILO TICKET) --- */}
      {boletaVisible && ventaFinal && (
        <div className="modal-boleta">
          <div className="boleta-ticket">
            <div className="ticket-header">
                <h3>DISTRIBUIDORA ALEXA</h3>
                <p>RUC: 20123456789</p>
                <p>{ventaFinal.fecha}</p>
            </div>
            
            <div className="ticket-info">
                <p><b>Entrega:</b> {ventaFinal.metodo_entrega}</p>
                <p><b>Pago:</b> {ventaFinal.metodo_pago}</p>
            </div>

            <hr className="ticket-divider" />
            
            <table className="ticket-table">
              <thead>
                <tr>
                  <th>Cant.</th>
                  <th>Prod.</th>
                  <th style={{textAlign: "right"}}>Total</th>
                </tr>
              </thead>
              <tbody>
                {ventaFinal.items.map((item, i) => (
                  <tr key={i}>
                    <td>{item.cantidad}</td>
                    <td>{item.nombre.substring(0, 15)}...</td>
                    <td style={{textAlign: "right"}}>S/ {(item.cantidad * item.precioVenta).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            <hr className="ticket-divider" />
            <div className="ticket-total-section">
                <p className="total-label">TOTAL A PAGAR</p>
                <p className="total-monto">S/ {ventaFinal.total.toFixed(2)}</p>
            </div>

            <div className="ticket-actions no-print">
              <button onClick={() => window.print()} className="btn-print-ticket">
                <FaPrint /> Imprimir
              </button>
              <button onClick={() => setBoletaVisible(false)} className="btn-close-ticket">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Ventas;