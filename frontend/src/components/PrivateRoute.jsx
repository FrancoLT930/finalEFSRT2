import { Navigate } from "react-router-dom";

function PrivateRoute({ children, rolPermitido }) {
  const usuario = localStorage.getItem("usuario");
  const rol = localStorage.getItem("rol");

  if (!usuario) {
    return <Navigate to="/" />;
  }

  if (rolPermitido && rol !== rolPermitido) {
    return <Navigate to="/dashboard" />;
  }

  return children;
}

export default PrivateRoute;