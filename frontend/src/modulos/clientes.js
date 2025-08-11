// src/modulos/clientes.js
import { API_BASE_URL, showResponseMessage, getAuthToken } from '../utilidades.js';
import { logout } from './autenticacion.js';

/**
 * Inicializa el módulo de clientes
 */
export function initClientes() {
    setupClientForm();
    setupSearchFunctionality();
    setupAddButton();
}

/**
 * Configura el formulario de clientes (agregar/editar)
 */
function setupClientForm() {
    const clientForm = document.getElementById('clientForm');
    const clientFormRespuestaDiv = document.getElementById("client-form-respuesta");

    clientForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById('client-id').value;
        const nombre = document.getElementById('client-nombre').value;
        const cedula = document.getElementById('client-cedula').value;
        const direccion = document.getElementById('client-direccion').value;
        const telefono = document.getElementById('client-telefono').value;

        const token = getAuthToken();
        if (!token) {
            showResponseMessage(clientFormRespuestaDiv, "No autorizado. Inicie sesión.", false);
            return;
        }

        const body = { nombre, cedula, direccion, telefono };
        let url = `${API_BASE_URL}/clientes`;
        let method = 'POST';

        if (id) { // Editando cliente existente
            url = `${API_BASE_URL}/clientes/${id}`;
            method = 'PUT';
        }

        try {
            const res = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            const data = await res.json();

            if (res.ok) {
                showResponseMessage(clientFormRespuestaDiv, data.mensaje || 'Cliente guardado exitosamente.', true);
                
                // Cerrar modal
                const clientModal = bootstrap.Modal.getInstance(document.getElementById('clientModal'));
                clientModal?.hide();
                
                cargarClientes();
            } else {
                showResponseMessage(clientFormRespuestaDiv, data.error || 'Error al guardar cliente.', false);
            }
        } catch (err) {
            console.error(`Error al ${id ? 'actualizar' : 'crear'} cliente:`, err);
            showResponseMessage(clientFormRespuestaDiv, `No se pudo conectar al servidor para ${id ? 'actualizar' : 'crear'} el cliente.`, false);
        }
    });
}

/**
 * Configura la funcionalidad de búsqueda
 */
function setupSearchFunctionality() {
    const clientSearchButton = document.getElementById('client-search-button');
    const clientSearchInput = document.getElementById('client-search-input');

    clientSearchButton?.addEventListener("click", () => {
        cargarClientes(clientSearchInput.value);
    });

    clientSearchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            cargarClientes(clientSearchInput.value);
        }
    });
}

/**
 * Configura el botón de agregar cliente
 */
function setupAddButton() {
    const addClientButton = document.getElementById('add-client-button');
    const clientForm = document.getElementById('clientForm');
    const clientFormRespuestaDiv = document.getElementById('client-form-respuesta');

    addClientButton?.addEventListener("click", () => {
        clientForm?.reset();
        document.getElementById('client-id').value = ''; // Limpiar ID para nueva entrada
        
        const clientModal = new bootstrap.Modal(document.getElementById('clientModal'));
        clientModal.show();
        
        // Actualizar título del modal
        const clientModalLabel = document.getElementById('clientModalLabel');
        if (clientModalLabel) clientModalLabel.textContent = 'Agregar Cliente';
        
        clientFormRespuestaDiv.style.display = 'none';
    });
}

/**
 * Carga la lista de clientes desde el backend
 * @param {string} searchTerm - Término de búsqueda opcional
 */
export async function cargarClientes(searchTerm = '') {
    const clientsTableBody = document.getElementById("clients-table-body");
    const clientRespuestaDiv = document.getElementById("client-respuesta");
    
    if (!clientsTableBody) return;
    
    clientsTableBody.innerHTML = '<tr><td colspan="6">Cargando clientes...</td></tr>';
    clientRespuestaDiv.style.display = 'none';
    
    try {
        const token = getAuthToken();
        if (!token) {
            console.warn("No hay token de autenticación para cargar clientes.");
            logout();
            return;
        }

        const url = searchTerm ? 
            `${API_BASE_URL}/clientes?search=${encodeURIComponent(searchTerm)}` : 
            `${API_BASE_URL}/clientes`;
            
        const res = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            console.error("Error al obtener clientes:", errorData.message || errorData.error);
            showResponseMessage(clientRespuestaDiv, "Error al cargar clientes: " + (errorData.message || errorData.error || "Desconocido"), false);
            clientsTableBody.innerHTML = '<tr><td colspan="6">No se pudieron cargar los clientes.</td></tr>';
            return;
        }

        const clientes = await res.json();
        clientsTableBody.innerHTML = '';

        if (clientes.length === 0) {
            clientsTableBody.innerHTML = '<tr><td colspan="6">No hay clientes registrados.</td></tr>';
            return;
        }

        clientes.forEach(cliente => {
            const row = `
                <tr>
                    <td>${cliente.id}</td>
                    <td>${cliente.nombre || 'N/A'}</td>
                    <td>${cliente.cedula || 'N/A'}</td>
                    <td>${cliente.direccion || 'N/A'}</td>
                    <td>${cliente.telefono || 'N/A'}</td>
                    <td>
                        <button class="btn btn-sm btn-info me-2" onclick="editClient(${cliente.id})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteClient(${cliente.id})">Eliminar</button>
                    </td>
                </tr>
            `;
            clientsTableBody.innerHTML += row;
        });

    } catch (err) {
        console.error("Error al conectar con el servidor para clientes:", err);
        showResponseMessage(clientRespuestaDiv, "No se pudo conectar al servidor.", false);
        clientsTableBody.innerHTML = '<tr><td colspan="6">Error de conexión.</td></tr>';
    }
}

/**
 * Función para editar un cliente
 * @param {number} id - ID del cliente a editar
 */
export async function editClient(id) {
    const clientRespuestaDiv = document.getElementById("client-respuesta");
    
    try {
        const token = getAuthToken();
        if (!token) {
            showResponseMessage(clientRespuestaDiv, "No autorizado. Inicie sesión para editar clientes.", false);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/clientes/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            showResponseMessage(clientRespuestaDiv, "Error al obtener datos del cliente: " + (errorData.message || errorData.error), false);
            return;
        }

        const cliente = await res.json();

        // Prellenar formulario del modal
        document.getElementById('client-id').value = cliente.id;
        document.getElementById('client-nombre').value = cliente.nombre;
        document.getElementById('client-cedula').value = cliente.cedula;
        document.getElementById('client-direccion').value = cliente.direccion;
        document.getElementById('client-telefono').value = cliente.telefono;

        document.getElementById('client-form-respuesta').style.display = 'none';
        
        // Actualizar título del modal
        const clientModalLabel = document.getElementById('clientModalLabel');
        if (clientModalLabel) clientModalLabel.textContent = 'Editar Cliente';
        
        // Mostrar modal
        const clientModal = new bootstrap.Modal(document.getElementById('clientModal'));
        clientModal.show();

    } catch (err) {
        console.error("Error al obtener cliente para edición:", err);
        showResponseMessage(clientRespuestaDiv, "No se pudo conectar al servidor.", false);
    }
}

/**
 * Función para eliminar un cliente
 * @param {number} id - ID del cliente a eliminar
 */
export async function deleteClient(id) {
    if (!confirm(`¿Estás seguro de que quieres eliminar al cliente con ID ${id}? Esta acción es irreversible.`)) {
        return;
    }

    const clientRespuestaDiv = document.getElementById("client-respuesta");

    try {
        const token = getAuthToken();
        if (!token) {
            showResponseMessage(clientRespuestaDiv, "No autorizado. Inicie sesión para eliminar clientes.", false);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/clientes/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();

        if (res.ok) {
            showResponseMessage(clientRespuestaDiv, data.mensaje || 'Cliente eliminado exitosamente.', true);
            cargarClientes();
        } else {
            showResponseMessage(clientRespuestaDiv, data.error || 'Error al eliminar cliente.', false);
        }
    } catch (err) {
        console.error("Error al eliminar cliente:", err);
        showResponseMessage(clientRespuestaDiv, "No se pudo conectar con el servidor.", false);
    }
}

// Hacer las funciones disponibles globalmente
window.editClient = editClient;
window.deleteClient = deleteClient;