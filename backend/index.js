const express = require('express');
const cors = require('cors');
const path = require('path');

const usuariosRoutes = require('./rutas/usuarios');
const productosRoutes = require('./rutas/productos');
const clientesRoutes = require('./rutas/clientes');
const ventasRoutes = require('./rutas/ventas');

const app = express();
const PORT = process.env.PORT || 5000;

const dashboardRoutes = require('./rutas/dashboard');

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas base
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/ventas', ventasRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Ruta raíz de prueba
app.get('/', (req, res) => {
    res.send('✅ API del sistema de ventas operativa');
});

// Middleware para manejar rutas no encontradas (404)
app.use((req, res, next) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Middleware para errores internos del servidor
app.use((err, req, res, next) => {
    console.error('Error interno del servidor:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});

