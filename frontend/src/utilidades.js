// src/utilidades.js
// Configuración y utilidades generales

// URL base de tu API de backend
export const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Muestra un mensaje en un elemento div de respuesta.
 * @param {HTMLElement} divElement El elemento div donde mostrar el mensaje.
 * @param {string} message El mensaje a mostrar.
 * @param {boolean} isSuccess Indica si es un mensaje de éxito (true) o error (false).
 */
export function showResponseMessage(divElement, message, isSuccess) {
    if (!divElement) return;
    
    divElement.style.display = 'block';
    divElement.className = `mt-3 alert alert-${isSuccess ? 'success' : 'danger'}`;
    divElement.innerText = message;
    
    // Ocultar el mensaje después de 5 segundos
    setTimeout(() => {
        divElement.style.display = 'none';
    }, 5000);
}

/**
 * Oculta todas las secciones principales y muestra la deseada.
 * @param {string} sectionId El ID de la sección principal a mostrar.
 */
export function showSection(sectionId) {
    const loginSection = document.getElementById("login-section");
    const registerSection = document.getElementById("register-section");
    const dashboardSection = document.getElementById("dashboard");
    
    loginSection?.classList.add("d-none");
    registerSection?.classList.add("d-none");
    dashboardSection?.classList.add("d-none");
    
    document.getElementById(sectionId)?.classList.remove("d-none");
}

/**
 * Oculta todas las vistas dentro del dashboard y muestra la deseada.
 * @param {HTMLElement} viewElement El elemento de vista del dashboard a mostrar.
 */
export function showDashboardView(viewElement) {
    const views = [
        'stats-view',
        'register-user-view', 
        'user-report-view',
        'clients-view',
        'products-view',
        'sales-view'
    ];
    
    // Ocultar todas las vistas
    views.forEach(viewId => {
        document.getElementById(viewId)?.classList.add("d-none");
    });
    
    // Mostrar la vista deseada
    viewElement?.classList.remove("d-none");
    
    // Ocultar todos los mensajes de respuesta
    hideAllResponseMessages();
}

/**
 * Oculta todos los mensajes de respuesta
 */
export function hideAllResponseMessages() {
    const responseIds = [
        'respuesta',
        'register-respuesta',
        'dashboard-register-respuesta',
        'user-report-respuesta',
        'edit-respuesta',
        'client-respuesta',
        'product-respuesta',
        'sale-respuesta',
        'client-form-respuesta',
        'product-form-respuesta',
        'sale-form-respuesta'
    ];
    
    responseIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.style.display = 'none';
        }
    });
}

/**
 * Obtiene el token de autenticación del localStorage
 * @returns {string|null} Token de autenticación o null si no existe
 */
export function getAuthToken() {
    return localStorage.getItem('token');
}

/**
 * Verifica si hay una sesión activa
 * @returns {boolean} True si hay sesión, false si no
 */
export function hasActiveSession() {
    const token = getAuthToken();
    const user = JSON.parse(localStorage.getItem("usuario") || 'null');
    return !!(token && user);
}

/**
 * Formatea fecha para mostrar
 * @param {string} dateString Fecha en string
 * @returns {string} Fecha formateada
 */
export function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
}

/**
 * Formatea precio para mostrar
 * @param {number|string} price Precio
 * @returns {string} Precio formateado
 */
export function formatPrice(price) {
    const numericPrice = parseFloat(price);
    return !isNaN(numericPrice) ? `$${numericPrice.toFixed(2)}` : '$0.00';
}