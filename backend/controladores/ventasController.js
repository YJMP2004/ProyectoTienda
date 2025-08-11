const pool = require('../db');

// Crear venta (sin cambios)
const crearVenta = async (req, res) => {
    const { id_cliente, id_producto, cantidad } = req.body;

    if (!id_cliente || !id_producto || cantidad === undefined) {
        return res.status(400).json({ error: 'Todos los campos (id_cliente, id_producto, cantidad) son obligatorios.' });
    }

    try {
        const producto = await pool.query('SELECT precio FROM productos WHERE id = $1', [id_producto]);

        if (producto.rows.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado para calcular el total.' });
        }

        const precio = producto.rows[0].precio;
        const total = precio * cantidad;

        const result = await pool.query(
            'INSERT INTO ventas (id_cliente, id_producto, cantidad, total) VALUES ($1, $2, $3, $4) RETURNING *',
            [id_cliente, id_producto, cantidad, total]
        );

        res.status(201).json({ mensaje: 'Venta realizada exitosamente.', venta: result.rows[0] });
    } catch (error) {
        console.error('Error al crear venta:', error);
        res.status(500).json({ error: 'Error interno del servidor al crear la venta.' });
    }
};

// Obtener todas las ventas (AHORA CON LÓGICA DE BÚSQUEDA POR ID)
const obtenerVentas = async (req, res) => {
    try {
        const searchTerm = req.query.search; // Obtiene el parámetro 'search' de la URL
        let query = 'SELECT * FROM ventas';
        let params = [];

        if (searchTerm) {
            // Intenta convertir el searchTerm a un número para buscar por ID
            const searchId = parseInt(searchTerm, 10); // Base 10 para enteros

            if (!isNaN(searchId)) { // Si es un número válido
                query += ' WHERE id = $1'; // Busca por ID exacto
                params.push(searchId);
            } else {
                // Si el searchTerm no es un número válido, no hay resultados para un ID
                // Puedes optar por devolver un array vacío o un error, aquí devolvemos vacío.
                return res.json([]);
            }
        }

        query += ' ORDER BY id ASC'; // Mantén el orden

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener ventas:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener la lista de ventas.' });
    }
};

// Obtener una venta por ID (sin cambios, ya que esta es para la ruta /ventas/:id)
const obtenerVentaPorId = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query('SELECT * FROM ventas WHERE id = $1', [id]);

        if (result.rows.length > 0) {
            res.json(result.rows[0]);
        } else {
            res.status(404).json({ error: 'Venta no encontrada.' });
        }
    } catch (error) {
        console.error('Error al obtener venta por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener la venta.' });
    }
};

// Modificar venta (sin cambios)
const actualizarVenta = async (req, res) => {
    const { id } = req.params;
    const { id_cliente, id_producto, cantidad } = req.body;

    if (!id_cliente || !id_producto || cantidad === undefined) {
        return res.status(400).json({ error: 'Todos los campos (id_cliente, id_producto, cantidad) son obligatorios.' });
    }

    try {
        const producto = await pool.query('SELECT precio FROM productos WHERE id = $1', [id_producto]);

        if (producto.rows.length === 0) {
            return res.status(404).json({ error: 'Producto no encontrado para calcular el total.' });
        }

        const precio = producto.rows[0].precio;
        const total = precio * cantidad;

        const result = await pool.query(
            'UPDATE ventas SET id_cliente = $1, id_producto = $2, cantidad = $3, total = $4 WHERE id = $5 RETURNING *',
            [id_cliente, id_producto, cantidad, total, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Venta no encontrada para actualizar.' });
        }

        res.json({ mensaje: 'Venta actualizada exitosamente.', venta: result.rows[0] });
    } catch (error) {
        console.error('Error al actualizar venta:', error);
        res.status(500).json({ error: 'Error interno del servidor al actualizar la venta.' });
    }
};

// Eliminar venta (sin cambios)
const eliminarVenta = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query('DELETE FROM ventas WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Venta no encontrada para eliminar.' });
        }

        res.json({ mensaje: 'Venta eliminada exitosamente.' });
    } catch (error) {
        console.error('Error al eliminar venta:', error);
        res.status(500).json({ error: 'Error interno del servidor al eliminar la venta.' });
    }
};


module.exports = {
    crearVenta,
    obtenerVentas, // <--- Esta es la función modificada
    obtenerVentaPorId,
    actualizarVenta,
    eliminarVenta
};