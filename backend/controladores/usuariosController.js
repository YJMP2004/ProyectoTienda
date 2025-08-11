const pool = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Parser } = require('json2csv');
const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

// Crear usuario (Registro) (sin cambios)
const registrarUsuario = async (req, res) => {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
        return res.status(400).json({ error: 'Todos los campos (nombre, email, password) son obligatorios.' });
    }

    try {
        const existingUser = await pool.query('SELECT id FROM usuarios WHERE email = $1', [email]);
        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'El email ya está registrado.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO usuarios (nombre, email, password) VALUES ($1, $2, $3)',
            [nombre, email, hashedPassword]
        );
        res.status(201).json({ mensaje: 'Usuario registrado exitosamente.' });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor al registrar el usuario.' });
    }
};

// Ver todos los usuarios (AHORA CON LÓGICA DE BÚSQUEDA)
const obtenerUsuarios = async (req, res) => {
    try {
        const searchTerm = req.query.search; // Obtiene el parámetro 'search' de la URL
        let query = 'SELECT id, nombre, email FROM usuarios';
        let params = [];

        if (searchTerm) {
            // Si hay un término de búsqueda, añade la cláusula WHERE para buscar por nombre Y/O email
            // ILIKE es para búsqueda insensible a mayúsculas/minúsculas en PostgreSQL
            query += ' WHERE nombre ILIKE $1 OR email ILIKE $1'; // Busca en nombre o email
            params.push(`%${searchTerm}%`); // % para búsqueda parcial (contiene)
        }

        query += ' ORDER BY id ASC'; // Mantén el orden

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({ error: 'Error interno del servidor al obtener la lista de usuarios.' });
    }
};

// Obtener usuario por ID (sin cambios)
const obtenerUsuarioPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT id, nombre, email FROM usuarios WHERE id = $1', [id]);
        if (result.rows.length > 0) {
            res.json(result.rows[0]);
        } else {
            res.status(404).json({ error: 'Usuario no encontrado.' });
        }
    } catch (error) {
        console.error('Error al obtener usuario por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// Modificar usuario (sin cambios)
const modificarUsuario = async (req, res) => {
    const { id } = req.params;
    const { nombre, email, password } = req.body;

    if (!nombre || !email) {
        return res.status(400).json({ error: 'Los campos nombre y email son obligatorios.' });
    }

    try {
        let query, params;

        if (password) {
            const hashedPassword = await bcrypt.hash(password, 10);
            query = 'UPDATE usuarios SET nombre = $1, email = $2, password = $3 WHERE id = $4 RETURNING id';
            params = [nombre, email, hashedPassword, id];
        } else {
            query = 'UPDATE usuarios SET nombre = $1, email = $2 WHERE id = $3 RETURNING id';
            params = [nombre, email, id];
        }

        const result = await pool.query(query, params);

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado para actualizar.' });
        }

        res.json({ mensaje: 'Usuario actualizado exitosamente.' });
    } catch (error) {
        console.error('Error al modificar usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor al actualizar el usuario.' });
    }
};

// Eliminar usuario (sin cambios)
const eliminarUsuario = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM usuarios WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado para eliminar.' });
        }
        res.json({ mensaje: 'Usuario eliminado exitosamente.' });
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor al eliminar el usuario.' });
    }
};

// Login (sin cambios)
const loginUsuario = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email y contraseña son obligatorios.' });
    }

    try {
        const result = await pool.query('SELECT * FROM usuarios WHERE email = $1', [email]);
        if (result.rows.length === 0) return res.status(404).json({ mensaje: 'Usuario no encontrado.' });

        const usuario = result.rows[0];
        const coincide = await bcrypt.compare(password, usuario.password);
        if (!coincide) return res.status(401).json({ mensaje: 'Contraseña incorrecta.' });

        const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET || 'mi_secreto_super_secreto_cambiar_en_produccion', { expiresIn: '1h' });

        res.json({ token, usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email } });
    } catch (error) {
        console.error('Error en el login de usuario:', error);
        res.status(500).json({ error: 'Error interno del servidor al iniciar sesión.' });
    }
};

// Exportar en JSON (sin cambios, ya que estas funciones siempre deben exportar todos los datos para el reporte)
const exportarUsuariosJSON = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, nombre, email FROM usuarios ORDER BY id ASC');
        res.setHeader('Content-Type', 'application/json');
        res.send(JSON.stringify(result.rows, null, 2));
    } catch (error) {
        console.error('Error al exportar JSON:', error);
        res.status(500).json({ error: 'Error al exportar en formato JSON' });
    }
};

// Exportar en CSV (sin cambios)
const exportarUsuariosCSV = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, nombre, email FROM usuarios ORDER BY id ASC');
        const parser = new Parser();
        const csv = parser.parse(result.rows);

        res.header('Content-Type', 'text/csv');
        res.attachment('usuarios.csv');
        res.send(csv);
    } catch (error) {
        console.error('Error al exportar CSV:', error);
        res.status(500).json({ error: 'Error al exportar en formato CSV' });
    }
};

// Exportar en Excel (sin cambios)
const exportarUsuariosExcel = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, nombre, email FROM usuarios ORDER BY id ASC');
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Usuarios');

        worksheet.columns = [
            { header: 'ID', key: 'id' },
            { header: 'Nombre', key: 'nombre' },
            { header: 'Email', key: 'email' },
        ];

        result.rows.forEach(usuario => {
            worksheet.addRow(usuario);
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=usuarios.xlsx');
        await workbook.xlsx.write(res);
        res.end();
    } catch (error) {
        console.error('Error al exportar Excel:', error);
        res.status(500).json({ error: 'Error al exportar en formato Excel' });
    }
};

// Exportar en PDF (sin cambios)
const exportarUsuariosPDF = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, nombre, email FROM usuarios ORDER BY id ASC');
        const doc = new PDFDocument();

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=usuarios.pdf');

        doc.pipe(res);
        doc.fontSize(20).text('Lista de Usuarios', { align: 'center' });
        doc.moveDown();

        result.rows.forEach(user => {
            doc.fontSize(12).text(`ID: ${user.id} | Nombre: ${user.nombre} | Email: ${user.email}`);
        });

        doc.end();
    } catch (error) {
        console.error('Error al exportar PDF:', error);
        res.status(500).json({ error: 'Error al exportar en formato PDF' });
    }
};

module.exports = {
    registrarUsuario,
    obtenerUsuarios, // <--- Esta es la función modificada
    obtenerUsuarioPorId,
    modificarUsuario,
    eliminarUsuario,
    loginUsuario,
    exportarUsuariosJSON,
    exportarUsuariosCSV,
    exportarUsuariosExcel,
    exportarUsuariosPDF
};