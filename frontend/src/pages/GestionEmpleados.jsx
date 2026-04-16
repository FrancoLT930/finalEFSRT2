import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import usuarioService from "../services/usuario.service";
import { FaArrowLeft, FaUserPlus, FaUserCheck, FaUserSlash, FaEdit, FaLock, FaUnlock } from 'react-icons/fa';
import "../styles/empleados.css";

function GestionEmpleados() {
    const navigate = useNavigate();
    const [usuarios, setUsuarios] = useState([]);
    const [modalAbierto, setModalAbierto] = useState(false);
    
    // Estado para el empleado (ahora con más campos)
    const [empleado, setEmpleado] = useState({ nombre: "", usuario: "", password: "", correo: "", telefono: "" });
    const [editandoId, setEditandoId] = useState(null); // null = Crear, ID = Editar
    const [cambiarPass, setCambiarPass] = useState(false); // Para el bloqueo de contraseña

    useEffect(() => {
        const userJson = localStorage.getItem("usuario");
        const user = userJson ? JSON.parse(userJson) : null;
        if (!user || user.rol !== 'admin') {
            navigate("/dashboard");
        } else {
            cargarUsuarios();
        }
    }, [navigate]);

    const cargarUsuarios = async () => {
        try {
            const data = await usuarioService.obtenerUsuarios();
            setUsuarios(data);
        } catch (error) {
            console.error("Error al cargar usuarios", error);
        }
    };

    // Al hacer clic en Editar
    const prepararEdicion = (u) => {
        setEditandoId(u.id);
        setEmpleado({
            nombre: u.nombre,
            usuario: u.usuario,
            correo: u.correo || "",
            telefono: u.telefono || "",
            password: "" // Siempre inicia vacía por seguridad
        });
        setCambiarPass(false);
        setModalAbierto(true);
    };

    // Al hacer clic en Nuevo
    const prepararNuevo = () => {
        setEditandoId(null);
        setEmpleado({ nombre: "", usuario: "", password: "", correo: "", telefono: "" });
        setCambiarPass(true); // En nuevo usuario, la pass es obligatoria
        setModalAbierto(true);
    };

    const handleToggleEstado = async (id, estadoActual) => {
        const isActive = estadoActual === 1 || estadoActual === true;
        const nuevoEstado = isActive ? 0 : 1;
        if (window.confirm(`¿Seguro que deseas cambiar el estado?`)) {
            await usuarioService.cambiarEstado(id, nuevoEstado);
            cargarUsuarios();
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editandoId) {
                // Si estamos editando, mandamos password solo si cambiarPass es true
                const datosAEnviar = { ...empleado };
                if (!cambiarPass) delete datosAEnviar.password;
                
                await usuarioService.actualizarUsuario(editandoId, datosAEnviar);
                alert("Empleado actualizado con éxito");
            } else {
                await usuarioService.registrarEmpleado(empleado);
                alert("Empleado creado con éxito");
            }
            setModalAbierto(false);
            cargarUsuarios();
        } catch (error) {
            alert("Error al procesar la solicitud");
        }
    };

    return (
        <div className="empleados-page">
            <div className="header">
                <h1>Gestión de Empleados</h1>
                <div className="btn-group">
                    <button onClick={() => navigate("/dashboard")} className="btn-volver"><FaArrowLeft /> Volver</button>
                    <button onClick={prepararNuevo} className="btn-agregar"><FaUserPlus /> Nuevo Empleado</button>
                </div>
            </div>

            <div className="container">
                <table className="tabla-empleados">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Usuario</th>
                            <th>Contacto</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {usuarios.map(u => {
                            const estaActivo = u.activo === 1 || u.activo === true;
                            return (
                                <tr key={u.id} className={!estaActivo ? "fila-inactiva" : ""}>
                                    <td>{u.nombre}</td>
                                    <td>{u.usuario}</td>
                                    <td>
                                        <small>{u.correo || 'Sin correo'}</small><br/>
                                        <small>{u.telefono || 'Sin tel'}</small>
                                    </td>
                                    <td>
                                        <span className={estaActivo ? "estado-activo" : "estado-inactivo"}>
                                            {estaActivo ? "Activo" : "Inactivo"}
                                        </span>
                                    </td>
                                    <td className="acciones-celda">
                                        <button onClick={() => prepararEdicion(u)} className="btn-editar" title="Editar"><FaEdit /></button>
                                        {u.rol !== 'admin' && (
                                            <button 
                                                onClick={() => handleToggleEstado(u.id, u.activo)}
                                                className={estaActivo ? "btn-desactivar" : "btn-activar"}
                                            >
                                                {estaActivo ? <FaUserSlash /> : <FaUserCheck />}
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {modalAbierto && (
                <div className="modal">
                    <div className="modal-content">
                        <h2>{editandoId ? "Editar Empleado" : "Registrar Nuevo Empleado"}</h2>
                        <form onSubmit={handleSubmit}>
                            <input type="text" placeholder="Nombre completo" value={empleado.nombre} required 
                                onChange={e => setEmpleado({...empleado, nombre: e.target.value})} />
                            
                            <input type="text" placeholder="Usuario" value={empleado.usuario} required 
                                onChange={e => setEmpleado({...empleado, usuario: e.target.value})} />

                            <input type="email" placeholder="Correo electrónico" value={empleado.correo} 
                                onChange={e => setEmpleado({...empleado, correo: e.target.value})} />

                            <input type="text" placeholder="Teléfono" value={empleado.telefono} 
                                onChange={e => setEmpleado({...empleado, telefono: e.target.value})} />

                            <div className="password-edit-group">
                                <input 
                                    type="password" 
                                    placeholder={cambiarPass ? "Nueva Contraseña" : "••••••••"} 
                                    value={empleado.password}
                                    disabled={!cambiarPass}
                                    required={cambiarPass}
                                    onChange={e => setEmpleado({...empleado, password: e.target.value})} 
                                />
                                {editandoId && (
                                    <button type="button" onClick={() => {setCambiarPass(!cambiarPass); setEmpleado({...empleado, password: ""})}} className="btn-toggle-pass">
                                        {cambiarPass ? <FaUnlock color="#f39c12"/> : <FaLock />}
                                    </button>
                                )}
                            </div>

                            <div className="modal-btns">
                                <button type="submit" className="btn-guardar">Guardar</button>
                                <button type="button" onClick={() => setModalAbierto(false)} className="btn-cancelar">Cancelar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default GestionEmpleados;