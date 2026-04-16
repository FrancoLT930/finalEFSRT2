function ProductoTabla({ productos, onEliminar, onEditar }) {
  return (
    <table border="1" width="100%">
      <thead>
        <tr>
          <th>Código</th>
          <th>Nombre</th>
          <th>Categoría</th>
          <th>Stock</th>
          <th>Precio Venta</th>
        </tr>
      </thead>
      <tbody>
        {productos.map((p) => (
          <tr key={p.id}>
            <td>{p.codigo}</td>
            <td>{p.nombre}</td>
            <td>{p.categoria}</td>
            <td>{p.stock}</td>
            <td>S/. {p.precioVenta}</td>
            <td>
                <button onClick={() => onEditar(p)}>Editar</button>
                <button onClick={() => {
                    console.log("ID que se intenta eliminar:", p.id);
                    onEliminar(p.id);
                    }}>
                    Eliminar
                </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default ProductoTabla;