// src/main.js
// Archivo principal que inicializa todos los módulos

import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap';
import './style.css';

// Importar todos los módulos
import { initAuth } from './modulos/autenticacion.js';
import { initUsuarios } from './modulos/usuarios.js';
import { initClientes } from './modulos/clientes.js';
import { initProductos } from './modulos/productos.js';
import { initVentas } from './modulos/ventas.js';
import { initDashboard } from './modulos/dashboard.js';


/**
 * Función principal que inicializa toda la aplicación
 */
function initApp() {
    console.log('🚀 Inicializando aplicación...');
    
    try {
        // Inicializar todos los módulos
        initAuth();
        initUsuarios();
        initClientes();
        initProductos();
        initVentas();
        initDashboard();
        
        console.log('✅ Aplicación inicializada correctamente');
    } catch (error) {
        console.error('❌ Error al inicializar la aplicación:', error);
    }
}

/**
 * Esperar a que el DOM esté completamente cargado
 */
document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

// Exportar funciones para uso global si es necesario
export { initApp };