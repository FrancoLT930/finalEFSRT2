import { Link, useNavigate } from "react-router-dom";
import "../styles/dashboard.css";
// Importamos los iconos Pro + FaUsers para empleados
import { 
  FaCashRegister, 
  FaBoxes, 
  FaChartBar, 
  FaSignOutAlt, 
  FaUserCircle,
  FaUsers 
} from 'react-icons/fa';

function Dashboard() {
  const navigate = useNavigate();
  
  // 1. Recuperamos el objeto usuario completo que guardamos en el Login
  const userJson = localStorage.getItem("usuario");
  const user = userJson ? JSON.parse(userJson) : null;

  // Extraemos lo que necesitamos con valores por defecto por seguridad
  const nombreUsuario = user?.nombre || "Usuario";
  const rolUsuario = user?.rol || "empleado";
  const isAdmin = rolUsuario === 'admin';

  const cerrarSesion = () => {
    localStorage.clear(); 
    navigate("/");
  };

  return (
    <div className="dashboard-wrapper">
      <div className="header">
        <div className="logo-placeholder">
           <img 
             src="/assets/img/logo-alexa.png" 
             alt="Logo" 
             className="logo-header" 
             onError={(e) => e.target.style.display='none'}
           />
        </div>
        
        <h1>Sistema de Control de Inventarios</h1>

        <div className="user-info">
          <FaUserCircle className="user-icon" />
          <div className="user-text">
            <span>Bienvenido, <strong>{nombreUsuario}</strong></span>
          </div>
          <button className="btn-logout" onClick={cerrarSesion}>
            <FaSignOutAlt /> Cerrar sesión
          </button>
        </div>
      </div>

      <div className="container">
        <h2 className="dashboard-title">¿Qué deseas hacer hoy?</h2>

        <div className="cards">
          {/* Tarjeta: Punto de Venta (Visible para todos) */}
          <Link to="/ventas" className="card venta">
            <div className="icono-container">
              <FaCashRegister className="icono-pro" />
            </div>
            <h3>Punto de Venta</h3>
            <p>Registrar ventas, carrito y boleta</p>
          </Link>

          {/* Tarjeta: Gestión de Inventario (Visible para todos) */}
          <Link to="/inventario" className="card inventario">
            <div className="icono-container">
              <FaBoxes className="icono-pro" />
            </div>
            <h3>Gestión de Inventario</h3>
            <p>Agregar, editar y controlar stock</p>
          </Link>

          {/* Tarjeta: Reportes (Visible para todos) */}
          <Link to="/reportes" className="card reporte">
            <div className="icono-container">
              <FaChartBar className="icono-pro" />
            </div>
            <h3>Reportes</h3>
            <p>Ventas del día y stock crítico</p>
          </Link>

          {/* --- Gestión de Empleados (SOLO ADMIN) --- */}
          {isAdmin && (
            <Link to="/empleados" className="card empleados">
              <div className="icono-container admin-icon">
                <FaUsers className="icono-pro" />
              </div>
              <h3>Gestión de Empleados</h3>
              <p>Controlar accesos y nuevos usuarios</p>
              <span className="admin-badge">SOLO ADMIN</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;