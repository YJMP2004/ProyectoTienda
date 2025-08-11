
const express = require('express');
const router = express.Router();
const {
   crearVenta,
  obtenerVentas,
  actualizarVenta,
  eliminarVenta,
  obtenerVentaPorId 
} = require('../controladores/ventasController');

// Crear cliente
router.post('/', crearVenta);

// Obtener todos los clientes
router.get('/', obtenerVentas);

// Modificar cliente
router.put('/:id', actualizarVenta);

// Eliminar cliente
router.delete('/:id', eliminarVenta);

// NUEVA RUTA: Obtener un solo cliente por ID
router.get('/:id', obtenerVentaPorId); // <--- ¡Añadir esta línea!

module.exports = router;