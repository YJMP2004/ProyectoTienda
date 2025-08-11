const express = require('express');
const router = express.Router();
const {
  crearProducto,
  obtenerProductos,
  obtenerProductoPorId, // <--- ¡Importar la nueva función!
  modificarProducto,
  eliminarProducto
} = require('../controladores/productosController');

// Crear producto
router.post('/', crearProducto);

// Obtener todos los productos
router.get('/', obtenerProductos);

// Modificar producto
router.put('/:id', modificarProducto);

// Eliminar producto
router.delete('/:id', eliminarProducto);

// NUEVA RUTA: Obtener un solo producto por ID
router.get('/:id', obtenerProductoPorId); // <--- ¡Añadir esta línea!

module.exports = router;