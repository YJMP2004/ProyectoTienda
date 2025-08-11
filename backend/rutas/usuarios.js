const express = require('express');
const router = express.Router();
const {
  registrarUsuario,
  obtenerUsuarios,
  modificarUsuario,
  eliminarUsuario,
  loginUsuario,
  obtenerUsuarioPorId,
  exportarUsuariosJSON,
  exportarUsuariosCSV,
  exportarUsuariosExcel,
  exportarUsuariosPDF, 
} = require('../controladores/usuariosController');

// Crear usuario (Registro)
router.post('/', registrarUsuario);
// Ver todos los usuarios
router.get('/', obtenerUsuarios);
// Modificar usuario
router.put('/:id', modificarUsuario);
// Eliminar usuario
router.delete('/:id', eliminarUsuario);
// Login de usuario
router.post('/login', loginUsuario);
// NUEVA RUTA: Obtener un solo usuario por ID
router.get('/:id', obtenerUsuarioPorId); // <--- ¡Añadir esta línea!
// Exportar usuarios en varios formatos
router.get('/export/json', exportarUsuariosJSON);
router.get('/export/csv', exportarUsuariosCSV);
router.get('/export/excel', exportarUsuariosExcel);
router.get('/export/pdf', exportarUsuariosPDF);


module.exports = router; 