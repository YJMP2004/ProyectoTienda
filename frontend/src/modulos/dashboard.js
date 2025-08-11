// src/modulos/dashboard.js
import { API_BASE_URL, showResponseMessage, getAuthToken, showSection, showDashboardView } from '../utilidades.js';
import { logout } from './autenticacion.js';
import { cargarUsuarios } from './usuarios.js';
import { cargarClientes } from './clientes.js';
import { cargarProductos } from './productos.js';
import { cargarVentas } from './ventas.js';

/**
 * Inicializa el módulo del dashboard
 */
export function initDashboard() {
    setupDashboardNavigation();
}

/**
 * Muestra el dashboard, carga el nombre del usuario y las estadísticas
 * @param {string} nombre - El nombre del usuario logueado
 */
export function mostrarDashboard(nombre) {
    showSection("dashboard");
    
    const usernameSpan = document.getElementById("user-name");
    if (usernameSpan) {
        usernameSpan.textContent = nombre;
    }
    
    const statsView = document.getElementById("stats-view");
    showDashboardView(statsView);
    cargarEstadisticas();
}

/**
 * Configura la navegación del dashboard
 */
function setupDashboardNavigation() {
    const menuDashboard = document.getElementById("menu-dashboard");
    const menuRegisterUser = document.getElementById("menu-register-user");
    const menuUserReport = document.getElementById("menu-user-report");
    const menuClientes = document.getElementById("menu-clientes");
    const menuProductos = document.getElementById("menu-productos");
    const menuVentas = document.getElementById("menu-ventas");

    const statsView = document.getElementById("stats-view");
    const registerUserView = document.getElementById("register-user-view");
    const userReportView = document.getElementById("user-report-view");
    const clientsView = document.getElementById("clients-view");
    const productsView = document.getElementById("products-view");
    const salesView = document.getElementById("sales-view");

    // Navegación a estadísticas/dashboard principal
    menuDashboard?.addEventListener("click", (e) => {
        e.preventDefault();
        showDashboardView(statsView);
        cargarEstadisticas();
    });

    // Navegación a registro de usuarios
    menuRegisterUser?.addEventListener("click", (e) => {
        e.preventDefault();
        showDashboardView(registerUserView);
        
        // Limpiar formulario y mensajes
        const dashboardRegisterForm = document.getElementById("dashboard-register-form");
        const dashboardRegisterRespuestaDiv = document.getElementById("dashboard-register-respuesta");
        
        dashboardRegisterForm?.reset();
        if (dashboardRegisterRespuestaDiv) {
            dashboardRegisterRespuestaDiv.style.display = 'none';
        }
    });

    // Navegación a reporte de usuarios
    menuUserReport?.addEventListener("click", async (e) => {
        e.preventDefault();
        showDashboardView(userReportView);
        await cargarUsuarios();
    });

    // Navegación a clientes
    menuClientes?.addEventListener("click", async (e) => {
        e.preventDefault();
        showDashboardView(clientsView);
        await cargarClientes();
    });

    // Navegación a productos
    menuProductos?.addEventListener("click", async (e) => {
        e.preventDefault();
        showDashboardView(productsView);
        await cargarProductos();
    });

    // Navegación a ventas
    menuVentas?.addEventListener("click", async (e) => {
        e.preventDefault();
        showDashboardView(salesView);
        await cargarVentas();
    });
}

/**
 * Carga las estadísticas desde el backend y actualiza la UI
 */
async function cargarEstadisticas() {
    try {
        const token = getAuthToken();
        if (!token) {
            console.warn("No hay token de autenticación para cargar estadísticas.");
            logout();
            return;
        }

        const res = await fetch(`${API_BASE_URL}/dashboard/stats`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            console.error("Error al obtener estadísticas:", errorData.message || errorData.error);
            
            const respuestaDiv = document.getElementById("respuesta");
            showResponseMessage(respuestaDiv, "Error al cargar las estadísticas: " + (errorData.message || errorData.error || "Desconocido"), false);
            return;
        }

        const data = await res.json();

        // Actualizar los elementos del DOM con los datos del backend
        updateStatElement('active-users', data.activos_hoy || '0');
        updateStatElement('today-sessions', data.sesiones_hoy || '0');
        updateStatElement('total-registers', data.usuarios_totales || '0');

    } catch (err) {
        console.error("Error al conectar con el servidor para estadísticas:", err);
        const respuestaDiv = document.getElementById("respuesta");
        showResponseMessage(respuestaDiv, "No se pudo conectar al servidor para obtener las estadísticas.", false);
    }
}

/**
 * Actualiza un elemento de estadística en el DOM
 * @param {string} elementId - ID del elemento a actualizar
 * @param {string} value - Valor a mostrar
 */
function updateStatElement(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

/**
 * Obtiene las estadísticas actuales para uso externo
 * @returns {Promise<Object>} Objeto con las estadísticas
 */
export async function obtenerEstadisticas() {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("No hay token de autenticación");
        }

        const res = await fetch(`${API_BASE_URL}/dashboard/stats`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            throw new Error("Error al obtener estadísticas");
        }

        return await res.json();
    } catch (error) {
        console.error("Error al obtener estadísticas:", error);
        return {
            activos_hoy: 0,
            sesiones_hoy: 0,
            usuarios_totales: 0
        };
    }
}