// backend/controladores/dashboardController.js

const obtenerEstadisticas = async (req, res) => {
  try {
    // Aquí podrías hacer consultas reales a la base de datos,
    // pero de momento un ejemplo con datos simulados:

    const estadisticas = { 
      Usuariosactivos: 5,        // número de usuarios activos hoy (ejemplo)
      Sesioneshoy: 12,              // número de sesiones hoy (ejemplo)
      Registrostotales: 100,  // total de usuarios registrados (ejemplo)
    };

    res.json(estadisticas);
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ error: 'Error interno al obtener estadísticas' });
  }
};

module.exports = { obtenerEstadisticas };
