// src/modulos/autenticacion.js
import { API_BASE_URL, showResponseMessage, showSection } from '../utilidades.js';

/**
 * Inicializa el módulo de autenticación
 */
export function initAuth() {
    setupLoginForm();
    setupRegisterForm();
    setupNavigationLinks();
    checkActiveSession();
}

/**
 * Configura el formulario de login
 */
function setupLoginForm() {
    const loginForm = document.getElementById("loginForm");
    const respuestaDiv = document.getElementById("respuesta");

    loginForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        try {
            const response = await fetch(`${API_BASE_URL}/usuarios/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                showResponseMessage(respuestaDiv, 'Inicio de sesión exitoso', true);
                localStorage.setItem("token", data.token);
                localStorage.setItem("usuario", JSON.stringify(data.usuario));
                
                // Importar dinámicamente el dashboard para evitar dependencias circulares
                const { mostrarDashboard } = await import('./dashboard.js');
                mostrarDashboard(data.usuario.nombre);
                
                loginForm.reset();
            } else {
                showResponseMessage(respuestaDiv, data.message || data.error || "Credenciales incorrectas.", false);
            }
        } catch (err) {
            console.error("Error al iniciar sesión:", err);
            showResponseMessage(respuestaDiv, "No se pudo conectar con el servidor.", false);
        }
    });
}

/**
 * Configura el formulario de registro público
 */
function setupRegisterForm() {
    const registerForm = document.getElementById("registerForm");
    const registerRespuestaDiv = document.getElementById("register-respuesta");

    registerForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nombre = document.getElementById("register-nombre").value;
        const email = document.getElementById("register-email").value;
        const password = document.getElementById("register-password").value;

        try {
            const response = await fetch(`${API_BASE_URL}/usuarios`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ nombre, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                showResponseMessage(registerRespuestaDiv, data.mensaje || 'Usuario registrado exitosamente.', true);
                registerForm.reset();
            } else {
                showResponseMessage(registerRespuestaDiv, data.error || 'Error al registrar usuario.', false);
            }
        } catch (err) {
            console.error("Error al registrar usuario:", err);
            showResponseMessage(registerRespuestaDiv, "No se pudo conectar con el servidor.", false);
        }
    });
}

/**
 * Configura los enlaces de navegación entre login y registro
 */
function setupNavigationLinks() {
    const showRegisterLink = document.getElementById("show-register-link");
    const showLoginLink = document.getElementById("show-login-link");
    const respuestaDiv = document.getElementById("respuesta");
    const registerRespuestaDiv = document.getElementById("register-respuesta");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");

    showRegisterLink?.addEventListener("click", (e) => {
        e.preventDefault();
        showSection("register-section");
        // Limpiar mensajes y formularios
        registerRespuestaDiv.style.display = 'none';
        respuestaDiv.style.display = 'none';
        loginForm?.reset();
    });

    showLoginLink?.addEventListener("click", (e) => {
        e.preventDefault();
        showSection("login-section");
        // Limpiar mensajes y formularios
        respuestaDiv.style.display = 'none';
        registerRespuestaDiv.style.display = 'none';
        registerForm?.reset();
    });
}

/**
 * Verifica si hay una sesión activa al cargar la página
 */
function checkActiveSession() {
    const storedUser = JSON.parse(localStorage.getItem("usuario"));
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
        // Importar dinámicamente el dashboard
        import('./dashboard.js').then(({ mostrarDashboard }) => {
            mostrarDashboard(storedUser.nombre);
        });
    } else {
        showSection("login-section");
    }
}

/**
 * Función para cerrar sesión
 */
export function logout() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("token");
    showSection("login-section");
    
    // Limpiar formularios
    const loginForm = document.getElementById("loginForm");
    loginForm?.reset();
    
    // Ocultar todos los mensajes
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
        if (element) element.style.display = 'none';
    });

    // Limpiar tablas
    const tableIds = [
        'users-table-body',
        'clients-table-body',
        'products-table-body',
        'sales-table-body'
    ];
    
    tableIds.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.innerHTML = '';
    });

    // Resetear estadísticas
    document.getElementById('active-users').textContent = '0';
    document.getElementById('today-sessions').textContent = '0';
    document.getElementById('total-registers').textContent = '0';
}

// Hacer logout disponible globalmente
window.logout = logout;