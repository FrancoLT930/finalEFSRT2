import { useState } from "react";
import { login } from "../services/auth.service";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

function Login() {
  const [usuario, setUsuario] = useState("");
  const [contraseña, setContraseña] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); 

    try {
      // 1. Llamada al servicio
      const data = await login({ usuario, contraseña });

      if (data && (data.token || data.accessToken)) {

        // 2. Guardamos los datos
        const tokenFinal = data.token || data.accessToken;
        
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
        localStorage.setItem("token", tokenFinal);

        // 3. Redirección
        navigate("/dashboard"); 
      } else {
        // Si el login fue "exitoso" pero no trajo token
        console.error("Error: El servidor no envió un token válido.", data);
        setError("Error de autenticación: No se recibió un token.");
      }

    } catch (err) {
      console.error(" Error en handleSubmit:", err);
      setError("Usuario o contraseña incorrectos");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <img 
          src="/assets/img/logo-alexa.png" 
          alt="Logo Distribuidora Alexa" 
          className="login-logo" 
        />
        <h2>Sistema de Control de Inventarios</h2>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="usuario">Usuario:</label>
            <input
              type="text"
              id="usuario"
              placeholder="Ingrese su usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Contraseña:</label>
            <input
              type="password"
              id="password"
              placeholder="Ingrese su contraseña"
              value={contraseña}
              onChange={(e) => setContraseña(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="error-message" style={{ color: "#E53935", marginBottom: "15px", fontSize: "14px" }}>
              {error}
            </p>
          )}

          <button type="submit" className="btn-login">
            Iniciar Sesión
          </button>
        </form>

        <p className="footer-text">
          Si olvidaste tu contraseña, comunícate con el soporte técnico.
        </p>
      </div>
    </div>
  );
}

export default Login;