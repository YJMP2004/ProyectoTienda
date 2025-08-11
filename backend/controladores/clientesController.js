const pool = require('../db');

// Crear cliente (sin cambios)
const crearCliente = async (req, res) => {
    const { nombre, cedula, direccion, telefono } = req.body;

    if (!nombre || !cedula || !direccion || !telefono) {
        return res.status(400).json({ error: 'Todos los campos (nombre, cédula, dirección, teléfono) son obligatorios.' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO clientes (nombre, cedula, direccion, telefono) VALUES ($1, $2, $3, $4) RETURNING *',
            [nombre, cedula, direccion, telefono]
        );
        res.status(201).json({ mensaje: 'Cliente creado exitosamente.', cliente: result.rows[0] });
    } catch (error) {
        console.error('Error al crear cliente:', error);
        if (error.code === '23505') { // unique_violation
            return res.status(409).json({ error: 'La cédula ya existe para otro cliente.' });
        }
        res.status(500).json({ error: 'Error interno del servidor al crear el cliente.' });
    }
};

// Obtener todos los clientes (AHORA CON LÓGICA DE BÚSQUEDA)
const obtenerClientes = async (req, res) => {
    try {
        const searchTerm = req.query.search; // Obtiene el parámetro 'search' de la URL (ej. /clientes?search=Juan)
        let query = 'SELECT * FROM clientes';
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
        console.error('Error al obtener clientes:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener la lista de clientes.' });
    }
};

// NUEVA FUNCIÓN: Obtener un solo cliente por ID (sin cambios)
const obtenerClientePorId = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM clientes WHERE id = $1', [id]);
        if (result.rows.length > 0) {
            res.json(result.rows[0]);
        } else {
            res.status(404).json({ error: 'Cliente no encontrado.' });
        }
    } catch (error) {
        console.error('Error al obtener cliente por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener el cliente.' });
    }
};

// Modificar cliente (sin cambios)
const modificarCliente = async (req, res) => {
    const { id } = req.params;
    const { nombre, cedula, direccion, telefono } = req.body;

    if (!nombre || !cedula || !direccion || !telefono) {
        return res.status(400).json({ error: 'Todos los campos (nombre, cédula, dirección, teléfono) son obligatorios para modificar.' });
    }

    try {
        const result = await pool.query(
            'UPDATE clientes SET nombre = $1, cedula = $2, direccion = $3, telefono = $4 WHERE id = $5 RETURNING *',
            [nombre, cedula, direccion, telefono, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Cliente no encontrado para actualizar.' });
        }
        res.json({ mensaje: 'Cliente actualizado exitosamente.', cliente: result.rows[0] });
    } catch (error) {
        console.error('Error al modificar cliente:', error);
        if (error.code === '23505') { // unique_violation
            return res.status(409).json({ error: 'La cédula ya existe para otro cliente.' });
        }
        res.status(500).json({ error: 'Error interno del servidor al actualizar el cliente.' });
    }
};

// Eliminar cliente (sin cambios)
const eliminarCliente = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM clientes WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Cliente no encontrado para eliminar.' });
        }
        res.json({ mensaje: 'Cliente eliminado exitosamente.' });
    } catch (error) {
        console.error('Error al eliminar cliente:', error);
        res.status(500).json({ error: 'Error interno del servidor al eliminar el cliente.' });
    }
};

module.exports = {
    crearCliente,
    obtenerClientes, // <--- Esta es la función modificada
    obtenerClientePorId,
    modificarCliente,
    eliminarCliente
};