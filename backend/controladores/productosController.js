const pool = require('../db');

// Crear producto (sin cambios)
const crearProducto = async (req, res) => {
    const { nombre, descripcion, precio, stock } = req.body;

    if (!nombre || !descripcion || precio === undefined || stock === undefined) {
        return res.status(400).json({ error: 'Todos los campos (nombre, descripción, precio, stock) son obligatorios.' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO productos (nombre, descripcion, precio, stock) VALUES ($1, $2, $3, $4) RETURNING *',
            [nombre, descripcion, precio, stock]
        );
        res.status(201).json({ mensaje: 'Producto creado exitosamente.', producto: result.rows[0] });
    } catch (error) {
        console.error('Error al crear producto:', error);
        res.status(500).json({ error: 'Error interno del servidor al crear el producto.' });
    }
};

// Obtener todos los productos (AHORA CON LÓGICA DE BÚSQUEDA)
const obtenerProductos = async (req, res) => {
    try {
        const searchTerm = req.query.search; // Obtiene el parámetro 'search' de la URL
        let query = 'SELECT * FROM productos';
        let params = [];

        if (searchTerm) {
            // Si hay un término de búsqueda, añade la cláusula WHERE para buscar por nombre
            // ILIKE es para búsqueda insensible a mayúsculas/minúsculas en PostgreSQL
            query += ' WHERE nombre ILIKE $1';
            params.push(`%${searchTerm}%`); // % para búsqueda parcial (contiene)
        }

        query += ' ORDER BY id ASC'; // Mantén el orden

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener productos:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener la lista de productos.' });
    }
};

// NUEVA FUNCIÓN: Obtener un solo producto por ID (sin cambios)
const obtenerProductoPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM productos WHERE id = $1', [id]);
        if (result.rows.length > 0) {
            res.json(result.rows[0]);
        } else {
            res.status(404).json({ error: 'Producto no encontrado.' });
        }
    } catch (error) {
        console.error('Error al obtener producto por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener el producto.' });
    }
};

// Modificar producto (sin cambios)
const modificarProducto = async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock } = req.body;

    if (!nombre || !descripcion || precio === undefined || stock === undefined) {
        return res.status(400).json({ error: 'Todos los campos (nombre, descripción, precio, stock) son obligatorios.' });
    }

    try {
        const result = await pool.query(
            'UPDATE productos SET nombre = $1, descripcion = $2, precio = $3, stock = $4 WHERE id = $5 RETURNING *',
            [nombre, descripcion, precio, stock, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado para actualizar.' });
        }
        res.json({ mensaje: 'Producto actualizado exitosamente.', producto: result.rows[0] });
    } catch (error) {
        console.error('Error al modificar producto:', error);
        res.status(500).json({ error: 'Error interno del servidor al actualizar el producto.' });
    }
};

// Eliminar producto (sin cambios)
const eliminarProducto = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM productos WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado para eliminar.' });
        }
        res.json({ mensaje: 'Producto eliminado exitosamente.' });
    } catch (error) {
        console.error('Error al eliminar producto:', error);
        res.status(500).json({ error: 'Error interno del servidor al eliminar el producto.' });
    }
};

module.exports = {
    crearProducto,
    obtenerProductos, // <--- Esta es la función modificada
    obtenerProductoPorId,
    modificarProducto,
    eliminarProducto
};