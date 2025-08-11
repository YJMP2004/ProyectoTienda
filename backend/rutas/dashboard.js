// backend/rutas/dashboard.js
const express = require('express');
const router = express.Router();

const { obtenerEstadisticas } = require('../controladores/dashboardController');

router.get('/stats', obtenerEstadisticas);

module.exports = router;
