import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { obtenerVentas, obtenerDetalleVenta } from "../services/venta.service";
import { obtenerProductos } from "../services/producto.service";
import { 
  FaArrowLeft, 
  FaSignOutAlt, 
  FaSearch, 
  FaExclamationTriangle, 
  FaShoppingBag, 
  FaBox,
  FaFileExcel,
  FaMotorcycle,
  FaStore,
  FaMoneyBillWave
} from 'react-icons/fa';
import "../styles/reportes.css";
import * as XLSX from 'xlsx';

function Reportes() {
  const navigate = useNavigate();
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [fechaInicio, setFechaInicio] = useState("");
  const [fechaFin, setFechaFin] = useState("");

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    const dataVentas = await obtenerVentas();
    const dataProductos = await obtenerProductos();
    setVentas(dataVentas);
    setProductos(dataProductos);
  };

  // --- LÓGICA DE FILTRADO ---
  const ventasFiltradas = ventas.filter(v => {
    if (!v.fecha) return false;
    const fechaVenta = v.fecha.split('T')[0];
    if (!fechaInicio && !fechaFin) return true;
    const inicio = fechaInicio || "1900-01-01";
    const fin = fechaFin || "2100-12-31";
    return fechaVenta >= inicio && fechaVenta <= fin;
  });

  // --- EXPORTAR EXCEL ACTUALIZADO ---
  const exportarExcel = () => {
    const datosExcel = ventasFiltradas.map(v => ({
      ID: v.id,
      Fecha: new Date(v.fecha).toLocaleString("es-PE"),
      Entrega: v.metodo_entrega || "No especificado",
      Pago: v.metodo_pago || "No especificado",
      Total: v.total,
      Items: v.total_items || 0
    }));

    const worksheet = XLSX.utils.json_to_sheet(datosExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ventas");
    XLSX.writeFile(workbook, `Reporte_Ventas_${new Date().toLocaleDateString("es-PE")}.xlsx`);
  };

  // --- RESUMEN DE HOY Y CIERRE DE CAJA ---
  const totalProductos = productos.length;
  const productosCriticos = productos.filter(p => p.stock <= 10);
  const hoyPeru = new Date().toLocaleDateString("en-CA"); 

  const ventasHoy = ventas.filter(v => v.fecha && v.fecha.split('T')[0] === hoyPeru);
  const ingresosHoy = ventasHoy.reduce((acc, v) => acc + v.total, 0);

  // Desglose de ingresos por método (Cierre de caja)
  const ingresosPorMetodo = ventasHoy.reduce((acc, v) => {
    const metodo = v.metodo_pago || "Otros";
    acc[metodo] = (acc[metodo] || 0) + v.total;
    return acc;
  }, {});

  const abrirDetalle = async (venta) => {
    try {
      const detalles = await obtenerDetalleVenta(venta.id);
      setVentaSeleccionada({ ...venta, items: detalles });
      setModalAbierto(true);
    } catch (error) {
      console.error("Error al cargar el detalle:", error);
      alert("No se pudo cargar el detalle");
    }
  };

  const cerrarSesion = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <div className="reportes-page">
      <div className="header">
        <img src="/assets/img/logo-alexa.png" alt="Logo" className="logo-header" />
        <h1>Reportes y Estadísticas</h1>
        <div className="user-info">
          <button onClick={() => navigate("/dashboard")} className="btn-volver">
            <FaArrowLeft /> Volver
          </button>
          <button onClick={cerrarSesion} className="btn-logout">
            <FaSignOutAlt /> Cerrar sesión
          </button>
        </div>
      </div>

      <div className="container">
        {/* CARDS DE RESUMEN PRINCIPAL */}
        <div className="resumen-cards">
          <div className="resumen-card highlight">
            <FaShoppingBag className="card-icon" />
            <h3>Ventas del día</h3>
            <p className="numero">S/ {ingresosHoy.toFixed(2)}</p>
          </div>
          <div className="resumen-card">
            <FaExclamationTriangle className="card-icon rojo" />
            <h3>Stock crítico</h3>
            <p className="numero rojo">{productosCriticos.length}</p>
          </div>
          <div className="resumen-card">
            <FaBox className="card-icon azul" />
            <h3>Total productos</h3>
            <p className="numero">{totalProductos}</p>
          </div>
        </div>

        {/* --- NUEVA SECCIÓN: DESGLOSE CIERRE DE CAJA --- */}
        <div className="cierre-caja-section">
          <h3><FaMoneyBillWave /> Cierre de Caja (Hoy)</h3>
          <div className="cierre-grid">
            <div className="cierre-item efectivo">
              <span>Efectivo:</span> <strong>S/ {(ingresosPorMetodo["Efectivo"] || 0).toFixed(2)}</strong>
            </div>
            <div className="cierre-item yape">
              <span>Yape:</span> <strong>S/ {(ingresosPorMetodo["Yape"] || 0).toFixed(2)}</strong>
            </div>
            <div className="cierre-item plin">
              <span>Plin:</span> <strong>S/ {(ingresosPorMetodo["Plin"] || 0).toFixed(2)}</strong>
            </div>
            <div className="cierre-item tarjeta">
              <span>Tarjeta:</span> <strong>S/ {(ingresosPorMetodo["Tarjeta"] || 0).toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div className="reportes-grid">
          <section className="reporte-section">
            <div className="section-header-flex">
              <h2>Historial de Ventas</h2>
              <div className="filtros-container">
                <input type="date" value={fechaInicio} onChange={(e) => setFechaInicio(e.target.value)} />
                <input type="date" value={fechaFin} onChange={(e) => setFechaFin(e.target.value)} />
                <button onClick={() => {setFechaInicio(""); setFechaFin("");}} className="btn-limpiarxl">Limpiar</button>
                <button onClick={exportarExcel} className="btn-excel">
                  <FaFileExcel /> Excel
                </button>
              </div>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Fecha y hora</th>
                    <th>Entrega</th>
                    <th>Pago</th>
                    <th>Total</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {ventasFiltradas.length > 0 ? (
                    ventasFiltradas.map((v, i) => (
                      <tr key={i}>
                        <td className="fecha-td">{new Date(v.fecha).toLocaleString("es-PE", {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit', hour12: true
                        })}</td>
                        {/* BADGE DE ENTREGA */}
                        <td>
                          <span className={`badge-entrega ${v.metodo_entrega}`}>
                            {v.metodo_entrega === 'Delivery' ? <FaMotorcycle /> : <FaStore />} 
                            {v.metodo_entrega || "Retiro"}
                          </span>
                        </td>
                        {/* BADGE DE PAGO DINÁMICO */}
                        <td>
                          <span className={`badge-pago pago-${v.metodo_pago}`}>
                            {v.metodo_pago || "Efectivo"}
                          </span>
                        </td>
                        <td className="total-td">S/ {v.total.toFixed(2)}</td>
                        <td>
                          <button className="btn-lupa" onClick={() => abrirDetalle(v)}>
                            <FaSearch /> Ver
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr><td colSpan="5" className="no-data">No hay ventas registradas</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="reporte-section">
            <h2>Stock crítico (≤ 10)</h2>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Producto</th><th>Stock</th></tr>
                </thead>
                <tbody>
                  {productosCriticos.map((p, i) => (
                    <tr key={i}>
                      <td>{p.nombre}</td>
                      <td className="rojo"><strong>{p.stock}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {/* MODAL DE DETALLE */}
      {modalAbierto && ventaSeleccionada && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
                <h2>Detalle de la Venta</h2>
                <span className={`badge-pago pago-${ventaSeleccionada.metodo_pago}`}>
                    {ventaSeleccionada.metodo_pago}
                </span>
            </div>
            <p><strong>Fecha:</strong> {new Date(ventaSeleccionada.fecha).toLocaleString("es-PE")}</p>
            <p><strong>Tipo Entrega:</strong> {ventaSeleccionada.metodo_entrega}</p>
            
            <table className="modal-tabla">
              <thead>
                <tr><th>Cant.</th><th>Producto</th><th>Subtotal</th></tr>
              </thead>
              <tbody>
                {ventaSeleccionada.items?.map((item, i) => (
                  <tr key={i}>
                    <td>{item.cantidad}</td>
                    <td>{item.producto}</td> 
                    <td>S/ {item.subtotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="modal-total">TOTAL FINAL: S/ {ventaSeleccionada.total.toFixed(2)}</p>
            <button className="btn-cerrar" onClick={() => setModalAbierto(false)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reportes;