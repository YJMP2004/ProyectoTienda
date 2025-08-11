import { API_BASE_URL, showResponseMessage, getAuthToken, formatDate } from '../utilidades.js';
import { logout } from './autenticacion.js';

export function initVentas() {
    setupSaleForm();
    setupSearchFunctionality();
    setupAddButton();
    cargarVentas(); // carga inicial
}

function setupSaleForm() {
    const saleForm = document.getElementById('saleForm');
    const saleFormRespuestaDiv = document.getElementById("sale-form-respuesta");

    saleForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById('sale-id').value;
        const id_cliente = parseInt(document.getElementById('sale-id-cliente').value);
        const id_producto = parseInt(document.getElementById('sale-id-producto').value);
        const cantidad = parseInt(document.getElementById('sale-cantidad').value);

        const token = getAuthToken();
        if (!token) {
            showResponseMessage(saleFormRespuestaDiv, "No autorizado. Inicie sesión.", false);
            return;
        }

        const body = { id_cliente, id_producto, cantidad };
        let url = `${API_BASE_URL}/ventas`;
        let method = 'POST';

        if (id) {
            url = `${API_BASE_URL}/ventas/${id}`;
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
                showResponseMessage(saleFormRespuestaDiv, data.mensaje || 'Venta guardada exitosamente.', true);
                const saleModal = bootstrap.Modal.getInstance(document.getElementById('saleModal'));
                saleModal?.hide();
                cargarVentas();
            } else {
                showResponseMessage(saleFormRespuestaDiv, data.error || 'Error al guardar venta.', false);
            }
        } catch (err) {
            console.error(`Error al ${id ? 'actualizar' : 'crear'} venta:`, err);
            showResponseMessage(saleFormRespuestaDiv, `No se pudo conectar al servidor.`, false);
        }
    });
}

function setupSearchFunctionality() {
    const saleSearchButton = document.getElementById('sale-search-button');
    const saleSearchInput = document.getElementById('sale-search-input');

    saleSearchButton?.addEventListener("click", () => {
        cargarVentas(saleSearchInput.value);
    });

    saleSearchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            cargarVentas(saleSearchInput.value);
        }
    });
}

function setupAddButton() {
    const addSaleButton = document.getElementById('add-sale-button');
    const saleForm = document.getElementById('saleForm');
    const saleFormRespuestaDiv = document.getElementById('sale-form-respuesta');

    addSaleButton?.addEventListener("click", () => {
        saleForm?.reset();
        document.getElementById('sale-id').value = '';
        const saleModal = new bootstrap.Modal(document.getElementById('saleModal'));
        saleModal.show();
        const saleModalLabel = document.getElementById('saleModalLabel');
        if (saleModalLabel) saleModalLabel.textContent = 'Agregar Venta';
        saleFormRespuestaDiv.style.display = 'none';
    });
}

export async function cargarVentas(searchTerm = '') {
    const salesTableBody = document.getElementById("sales-table-body");
    const saleRespuestaDiv = document.getElementById("sale-respuesta");

    if (!salesTableBody) return;

    salesTableBody.innerHTML = '<tr><td colspan="6">Cargando ventas...</td></tr>';
    saleRespuestaDiv.style.display = 'none';

    try {
        const token = getAuthToken();
        if (!token) {
            logout();
            return;
        }

        const url = searchTerm ?
            `${API_BASE_URL}/ventas?search=${encodeURIComponent(searchTerm)}` :
            `${API_BASE_URL}/ventas`;

        const res = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            showResponseMessage(saleRespuestaDiv, "Error al cargar ventas: " + (errorData.message || "Desconocido"), false);
            salesTableBody.innerHTML = '<tr><td colspan="6">No se pudieron cargar las ventas.</td></tr>';
            return;
        }

        const ventas = await res.json();
        salesTableBody.innerHTML = '';

        if (ventas.length === 0) {
            salesTableBody.innerHTML = '<tr><td colspan="6">No hay ventas registradas.</td></tr>';
            return;
        }

        ventas.forEach(venta => {
            const row = `
                <tr>
                    <td>${venta.id}</td>
                    <td>${venta.id_cliente || 'N/A'}</td>
                    <td>${venta.id_producto || 'N/A'}</td>
                    <td>${venta.cantidad || '0'}</td>
                    <td>${formatDate(venta.fecha)}</td>
                    <td>
                        <button class="btn btn-sm btn-info me-2" data-id="${venta.id}" data-action="edit">Editar</button>
                        <button class="btn btn-sm btn-danger" data-id="${venta.id}" data-action="delete">Eliminar</button>
                    </td>
                </tr>
            `;
            salesTableBody.innerHTML += row;
        });

        setupTableActionListeners();

    } catch (err) {
        console.error("Error al conectar con el servidor para ventas:", err);
        showResponseMessage(saleRespuestaDiv, "No se pudo conectar al servidor.", false);
        salesTableBody.innerHTML = '<tr><td colspan="6">Error de conexión.</td></tr>';
    }
}

/**
 * Listeners para botones de editar y eliminar dentro de la tabla
 */
function setupTableActionListeners() {
    const buttons = document.querySelectorAll('#sales-table-body button');

    buttons.forEach(button => {
        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "edit") {
            button.addEventListener("click", () => editSale(id));
        } else if (action === "delete") {
            button.addEventListener("click", () => deleteSale(id));
        }
    });
}

/**
 * Cargar datos de venta en el formulario para editar
 */
export async function editSale(id) {
    try {
        const token = getAuthToken();
        const res = await fetch(`${API_BASE_URL}/ventas/${id}`, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });
        const venta = await res.json();

        if (!res.ok) throw new Error(venta.message || venta.error);

        document.getElementById('sale-id').value = venta.id;
        document.getElementById('sale-id-cliente').value = venta.id_cliente;
        document.getElementById('sale-id-producto').value = venta.id_producto;
        document.getElementById('sale-cantidad').value = venta.cantidad;

        const saleModal = new bootstrap.Modal(document.getElementById('saleModal'));
        saleModal.show();

        const saleModalLabel = document.getElementById('saleModalLabel');
        if (saleModalLabel) saleModalLabel.textContent = 'Editar Venta';

    } catch (err) {
        console.error("Error al cargar venta para edición:", err);
        alert("No se pudo cargar la venta.");
    }
}

/**
 * Eliminar una venta
 */
export async function deleteSale(id) {
    if (!confirm("¿Estás seguro de que deseas eliminar esta venta?")) return;

    try {
        const token = getAuthToken();
        const res = await fetch(`${API_BASE_URL}/ventas/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const data = await res.json();
            throw new Error(data.message || "Error al eliminar");
        }

        cargarVentas();
    } catch (err) {
        console.error("Error al eliminar venta:", err);
        alert("No se pudo eliminar la venta.");
    }
}
