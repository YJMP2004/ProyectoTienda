const express = require('express');
const router = express.Router();
const {
  crearCliente,
  obtenerClientes,
  obtenerClientePorId, // <--- ¡Importar la nueva función!
  modificarCliente,
  eliminarCliente
} = require('../controladores/clientesController');

// Crear cliente
router.post('/', crearCliente);

// Obtener todos los clientes
router.get('/', obtenerClientes);

// Modificar cliente
router.put('/:id', modificarCliente);

// Eliminar cliente
router.delete('/:id', eliminarCliente);

// NUEVA RUTA: Obtener un solo cliente por ID
router.get('/:id', obtenerClientePorId); // <--- ¡Añadir esta línea!

module.exports = router;