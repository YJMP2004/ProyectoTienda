// src/modulos/productos.js
import { API_BASE_URL, showResponseMessage, getAuthToken, formatPrice } from '../utilidades.js';
import { logout } from './autenticacion.js';

/**
 * Inicializa el módulo de productos
 */
export function initProductos() {
    setupProductForm();
    setupSearchFunctionality();
    setupAddButton();
}

/**
 * Configura el formulario de productos (agregar/editar)
 */
function setupProductForm() {
    const productForm = document.getElementById('productForm');
    const productFormRespuestaDiv = document.getElementById("product-form-respuesta");

    productForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById('product-id').value;
        const nombre = document.getElementById('product-nombre').value;
        const descripcion = document.getElementById('product-descripcion').value;
        const precio = parseFloat(document.getElementById('product-precio').value);
        const stock = parseInt(document.getElementById('product-stock').value);

        const token = getAuthToken();
        if (!token) {
            showResponseMessage(productFormRespuestaDiv, "No autorizado. Inicie sesión.", false);
            return;
        }

        const body = { nombre, descripcion, precio, stock };
        let url = `${API_BASE_URL}/productos`;
        let method = 'POST';

        if (id) { // Editando producto existente
            url = `${API_BASE_URL}/productos/${id}`;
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
                showResponseMessage(productFormRespuestaDiv, data.mensaje || 'Producto guardado exitosamente.', true);
                
                // Cerrar modal
                const productModal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
                productModal?.hide();
                
                cargarProductos();
            } else {
                showResponseMessage(productFormRespuestaDiv, data.error || 'Error al guardar producto.', false);
            }
        } catch (err) {
            console.error(`Error al ${id ? 'actualizar' : 'crear'} producto:`, err);
            showResponseMessage(productFormRespuestaDiv, `No se pudo conectar al servidor para ${id ? 'actualizar' : 'crear'} el producto.`, false);
        }
    });
}

/**
 * Configura la funcionalidad de búsqueda
 */
function setupSearchFunctionality() {
    const productSearchButton = document.getElementById('product-search-button');
    const productSearchInput = document.getElementById('product-search-input');

    productSearchButton?.addEventListener("click", () => {
        cargarProductos(productSearchInput.value);
    });

    productSearchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            cargarProductos(productSearchInput.value);
        }
    });
}

/**
 * Configura el botón de agregar producto
 */
function setupAddButton() {
    const addProductButton = document.getElementById('add-product-button');
    const productForm = document.getElementById('productForm');
    const productFormRespuestaDiv = document.getElementById('product-form-respuesta');

    addProductButton?.addEventListener("click", () => {
        productForm?.reset();
        document.getElementById('product-id').value = ''; // Limpiar ID para nueva entrada
        
        const productModal = new bootstrap.Modal(document.getElementById('productModal'));
        productModal.show();
        
        // Actualizar título del modal
        const productModalLabel = document.getElementById('productModalLabel');
        if (productModalLabel) productModalLabel.textContent = 'Agregar Producto';
        
        productFormRespuestaDiv.style.display = 'none';
    });
}

/**
 * Carga la lista de productos desde el backend
 * @param {string} searchTerm - Término de búsqueda opcional
 */
export async function cargarProductos(searchTerm = '') {
    const productsTableBody = document.getElementById("products-table-body");
    const productRespuestaDiv = document.getElementById("product-respuesta");
    
    if (!productsTableBody) return;
    
    productsTableBody.innerHTML = '<tr><td colspan="6">Cargando productos...</td></tr>';
    productRespuestaDiv.style.display = 'none';
    
    try {
        const token = getAuthToken();
        if (!token) {
            console.warn("No hay token de autenticación para cargar productos.");
            logout();
            return;
        }

        const url = searchTerm ? 
            `${API_BASE_URL}/productos?search=${encodeURIComponent(searchTerm)}` : 
            `${API_BASE_URL}/productos`;
            
        const res = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            console.error("Error al obtener productos:", errorData.message || errorData.error);
            showResponseMessage(productRespuestaDiv, "Error al cargar productos: " + (errorData.message || errorData.error || "Desconocido"), false);
            productsTableBody.innerHTML = '<tr><td colspan="6">No se pudieron cargar los productos.</td></tr>';
            return;
        }

        const productos = await res.json();
        productsTableBody.innerHTML = '';

        if (productos.length === 0) {
            productsTableBody.innerHTML = '<tr><td colspan="6">No hay productos registrados.</td></tr>';
            return;
        }

        productos.forEach(producto => {
            const row = `
                <tr>
                    <td>${producto.id}</td>
                    <td>${producto.nombre || 'N/A'}</td>
                    <td>${producto.descripcion || 'N/A'}</td>
                    <td>${formatPrice(producto.precio)}</td>
                    <td>${producto.stock || '0'}</td>
                    <td>
                        <button class="btn btn-sm btn-info me-2" onclick="editProduct(${producto.id})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteProduct(${producto.id})">Eliminar</button>
                    </td>
                </tr>
            `;
            productsTableBody.innerHTML += row;
        });

    } catch (err) {
        console.error("Error al conectar con el servidor para productos:", err);
        showResponseMessage(productRespuestaDiv, "No se pudo conectar al servidor.", false);
        productsTableBody.innerHTML = '<tr><td colspan="6">Error de conexión.</td></tr>';
    }
}

/**
 * Función para editar un producto
 * @param {number} id - ID del producto a editar
 */
export async function editProduct(id) {
    const productRespuestaDiv = document.getElementById("product-respuesta");
    
    try {
        const token = getAuthToken();
        if (!token) {
            showResponseMessage(productRespuestaDiv, "No autorizado. Inicie sesión para editar productos.", false);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/productos/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            showResponseMessage(productRespuestaDiv, "Error al obtener datos del producto: " + (errorData.message || errorData.error), false);
            return;
        }

        const producto = await res.json();

        // Prellenar formulario del modal
        document.getElementById('product-id').value = producto.id;
        document.getElementById('product-nombre').value = producto.nombre;
        document.getElementById('product-descripcion').value = producto.descripcion;
        document.getElementById('product-precio').value = producto.precio;
        document.getElementById('product-stock').value = producto.stock;

        document.getElementById('product-form-respuesta').style.display = 'none';
        
        // Actualizar título del modal
        const productModalLabel = document.getElementById('productModalLabel');
        if (productModalLabel) productModalLabel.textContent = 'Editar Producto';
        
        // Mostrar modal
        const productModal = new bootstrap.Modal(document.getElementById('productModal'));
        productModal.show();

    } catch (err) {
        console.error("Error al obtener producto para edición:", err);
        showResponseMessage(productRespuestaDiv, "No se pudo conectar al servidor.", false);
    }
}

/**
 * Función para eliminar un producto
 * @param {number} id - ID del producto a eliminar
 */
export async function deleteProduct(id) {
    if (!confirm(`¿Estás seguro de que quieres eliminar el producto con ID ${id}? Esta acción es irreversible.`)) {
        return;
    }

    const productRespuestaDiv = document.getElementById("product-respuesta");

    try {
        const token = getAuthToken();
        if (!token) {
            showResponseMessage(productRespuestaDiv, "No autorizado. Inicie sesión para eliminar productos.", false);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/productos/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();

        if (res.ok) {
            showResponseMessage(productRespuestaDiv, data.mensaje || 'Producto eliminado exitosamente.', true);
            cargarProductos();
        } else {
            showResponseMessage(productRespuestaDiv, data.error || 'Error al eliminar producto.', false);
        }
    } catch (err) {
        console.error("Error al eliminar producto:", err);
        showResponseMessage(productRespuestaDiv, "No se pudo conectar con el servidor.", false);
    }
}

// Hacer las funciones disponibles globalmente
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;