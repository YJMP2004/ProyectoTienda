// src/modulos/usuarios.js
import { API_BASE_URL, showResponseMessage, getAuthToken, formatDate } from '../utilidades.js';
import { logout } from './autenticacion.js';

/**
 * Inicializa el módulo de usuarios
 */
export function initUsuarios() {
    setupDashboardRegisterForm();
    setupEditUserForm();
    setupSearchFunctionality();
    setupExportButtons();
}

/**
 * Configura el formulario de registro dentro del dashboard
 */
function setupDashboardRegisterForm() {
    const dashboardRegisterForm = document.getElementById("dashboard-register-form");
    const dashboardRegisterRespuestaDiv = document.getElementById("dashboard-register-respuesta");

    dashboardRegisterForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nombre = document.getElementById("dashboard-register-nombre").value;
        const email = document.getElementById("dashboard-register-email").value;
        const password = document.getElementById("dashboard-register-password").value;
        const token = getAuthToken();

        if (!token) {
            showResponseMessage(dashboardRegisterRespuestaDiv, "No autorizado. Inicie sesión para registrar usuarios.", false);
            return;
        }

        try {
            const response = await fetch(`${API_BASE_URL}/usuarios`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ nombre, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                showResponseMessage(dashboardRegisterRespuestaDiv, data.mensaje || 'Usuario registrado exitosamente.', true);
                dashboardRegisterForm.reset();
                
                // Si la tabla de usuarios está visible, recargarla
                const userReportView = document.getElementById('user-report-view');
                if (userReportView && !userReportView.classList.contains('d-none')) {
                    cargarUsuarios();
                }
            } else {
                showResponseMessage(dashboardRegisterRespuestaDiv, data.error || 'Error al registrar usuario.', false);
            }
        } catch (err) {
            console.error("Error al registrar usuario desde dashboard:", err);
            showResponseMessage(dashboardRegisterRespuestaDiv, "No se pudo conectar con el servidor.", false);
        }
    });
}

/**
 * Configura el formulario de edición de usuarios
 */
function setupEditUserForm() {
    const editUserForm = document.getElementById('editUserForm');
    const editRespuestaDiv = document.getElementById('edit-respuesta');

    editUserForm?.addEventListener("submit", async (e) => {
        e.preventDefault();

        const id = document.getElementById('edit-id').value;
        const nombre = document.getElementById('edit-nombre').value;
        const email = document.getElementById('edit-email').value;
        const password = document.getElementById('edit-password').value;

        const token = getAuthToken();
        if (!token) {
            showResponseMessage(editRespuestaDiv, "No autorizado. Inicie sesión.", false);
            return;
        }

        const body = { nombre, email };
        if (password) {
            body.password = password;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            const data = await res.json();

            if (res.ok) {
                showResponseMessage(editRespuestaDiv, data.mensaje || 'Usuario actualizado exitosamente.', true);
                
                // Cerrar modal
                const editUserModal = bootstrap.Modal.getInstance(document.getElementById('editUserModal'));
                editUserModal?.hide();
                
                cargarUsuarios();
            } else {
                showResponseMessage(editRespuestaDiv, data.error || 'Error al actualizar usuario.', false);
            }
        } catch (err) {
            console.error("Error al actualizar usuario:", err);
            showResponseMessage(editRespuestaDiv, "No se pudo conectar con el servidor.", false);
        }
    });
}

/**
 * Configura la funcionalidad de búsqueda de usuarios
 */
function setupSearchFunctionality() {
    const userSearchButton = document.getElementById('user-search-button');
    const userSearchInput = document.getElementById('user-search-input');

    userSearchButton?.addEventListener("click", () => {
        cargarUsuarios(userSearchInput.value);
    });

    userSearchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            cargarUsuarios(userSearchInput.value);
        }
    });
}

/**
 * Carga la lista de usuarios desde el backend
 * @param {string} searchTerm - Término de búsqueda opcional
 */
export async function cargarUsuarios(searchTerm = '') {
    const usersTableBody = document.getElementById("users-table-body");
    const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
    
    if (!usersTableBody) return;
    
    usersTableBody.innerHTML = '<tr><td colspan="4">Cargando usuarios...</td></tr>';
    userReportRespuestaDiv.style.display = 'none';
    
    try {
        const token = getAuthToken();
        if (!token) {
            console.warn("No hay token de autenticación para cargar usuarios.");
            logout();
            return;
        }

        const url = searchTerm ? 
            `${API_BASE_URL}/usuarios?search=${encodeURIComponent(searchTerm)}` : 
            `${API_BASE_URL}/usuarios`;
            
        const res = await fetch(url, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            console.error("Error al obtener usuarios:", errorData.message || errorData.error);
            showResponseMessage(userReportRespuestaDiv, "Error al cargar usuarios: " + (errorData.message || errorData.error || "Desconocido"), false);
            usersTableBody.innerHTML = '<tr><td colspan="4">No se pudieron cargar los usuarios.</td></tr>';
            return;
        }

        const usuarios = await res.json();
        usersTableBody.innerHTML = '';

        if (usuarios.length === 0) {
            usersTableBody.innerHTML = '<tr><td colspan="4">No hay usuarios registrados.</td></tr>';
            return;
        }

        usuarios.forEach(usuario => {
            const row = `
                <tr>
                    <td>${usuario.id}</td>
                    <td>${usuario.nombre || 'N/A'}</td>
                    <td>${usuario.email}</td>
                    <td>
                        <button class="btn btn-sm btn-info me-2" onclick="editUser(${usuario.id})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="deleteUser(${usuario.id})">Eliminar</button>
                    </td>
                </tr>
            `;
            usersTableBody.innerHTML += row;
        });

    } catch (err) {
        console.error("Error al conectar con el servidor para usuarios:", err);
        showResponseMessage(userReportRespuestaDiv, "No se pudo conectar al servidor.", false);
        usersTableBody.innerHTML = '<tr><td colspan="4">Error de conexión.</td></tr>';
    }
}

/**
 * Función para editar un usuario
 * @param {number} id - ID del usuario a editar
 */
export async function editUser(id) {
    const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
    
    try {
        const token = getAuthToken();
        if (!token) {
            showResponseMessage(userReportRespuestaDiv, "No autorizado. Inicie sesión para editar usuarios.", false);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            const errorData = await res.json();
            showResponseMessage(userReportRespuestaDiv, "Error al obtener datos del usuario: " + (errorData.message || errorData.error), false);
            return;
        }

        const usuario = await res.json();

        // Prellenar formulario del modal
        document.getElementById('edit-id').value = usuario.id;
        document.getElementById('edit-nombre').value = usuario.nombre;
        document.getElementById('edit-email').value = usuario.email;
        document.getElementById('edit-password').value = '';

        document.getElementById('edit-respuesta').style.display = 'none';

        // Mostrar modal
        const editUserModal = new bootstrap.Modal(document.getElementById('editUserModal'));
        editUserModal.show();

    } catch (err) {
        console.error("Error al obtener usuario para edición:", err);
        showResponseMessage(userReportRespuestaDiv, "No se pudo conectar al servidor.", false);
    }
}

/**
 * Función para eliminar un usuario
 * @param {number} id - ID del usuario a eliminar
 */
export async function deleteUser(id) {
    if (!confirm(`¿Estás seguro de que quieres eliminar al usuario con ID ${id}? Esta acción es irreversible.`)) {
        return;
    }

    const userReportRespuestaDiv = document.getElementById("user-report-respuesta");

    try {
        const token = getAuthToken();
        if (!token) {
            showResponseMessage(userReportRespuestaDiv, "No autorizado. Inicie sesión para eliminar usuarios.", false);
            return;
        }

        const res = await fetch(`${API_BASE_URL}/usuarios/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const data = await res.json();

        if (res.ok) {
            showResponseMessage(userReportRespuestaDiv, data.mensaje || 'Usuario eliminado exitosamente.', true);
            cargarUsuarios();
        } else {
            showResponseMessage(userReportRespuestaDiv, data.error || 'Error al eliminar usuario.', false);
        }
    } catch (err) {
        console.error("Error al eliminar usuario:", err);
        showResponseMessage(userReportRespuestaDiv, "No se pudo conectar con el servidor.", false);
    }
}

/**
 * Configura los botones de exportación
 */
function setupExportButtons() {
    const downloadPdfButton = document.getElementById("download-users-pdf");
    const downloadExcelButton = document.getElementById("download-users-excel");
    const downloadCsvButton = document.getElementById("download-users-csv");
    const downloadJsonButton = document.getElementById("download-users-json");

    downloadJsonButton?.addEventListener("click", descargarUsuariosJSON);
    downloadCsvButton?.addEventListener("click", descargarUsuariosCSV);
    downloadExcelButton?.addEventListener("click", descargarUsuariosExcel);
    downloadPdfButton?.addEventListener("click", descargarUsuariosPDF);
}

/**
 * Obtiene todos los usuarios para exportación
 */
async function obtenerUsuariosParaExportacion() {
    try {
        const token = getAuthToken();
        if (!token) {
            throw new Error("No hay token de autenticación");
        }

        const res = await fetch(`${API_BASE_URL}/usuarios`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            }
        });

        if (!res.ok) {
            throw new Error("Error al obtener usuarios para exportación");
        }

        return await res.json();
    } catch (error) {
        console.error("Error al obtener usuarios:", error);
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Error al obtener datos para exportación: " + error.message, false);
        return [];
    }
}

// Funciones de exportación (mantengo las originales)
async function descargarUsuariosJSON() {
    try {
        const usuarios = await obtenerUsuariosParaExportacion();
        if (usuarios.length === 0) return;

        const dataStr = JSON.stringify(usuarios, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `usuarios_${new Date().toISOString().split('T')[0]}.json`;
       
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
       
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Reporte JSON descargado exitosamente", true);
    } catch (error) {
        console.error("Error al descargar JSON:", error);
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Error al descargar reporte JSON", false);
    }
}

async function descargarUsuariosCSV() {
    try {
        const usuarios = await obtenerUsuariosParaExportacion();
        if (usuarios.length === 0) return;

        const headers = ['ID', 'Nombre', 'Email', 'Fecha Creación'];
        let csvContent = headers.join(',') + '\n';

        usuarios.forEach(usuario => {
            const row = [
               usuario.id || '',
               `"${(usuario.nombre || '').replace(/"/g, '""')}"`,
               `"${(usuario.email || '').replace(/"/g, '""')}"`,
               usuario.fecha_creacion ? formatDate(usuario.fecha_creacion) : ''
            ];
            csvContent += row.join(',') + '\n';
        });

       const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
       const link = document.createElement('a');
       const url = URL.createObjectURL(blob);
       link.setAttribute('href', url);
       link.setAttribute('download', `usuarios_${new Date().toISOString().split('T')[0]}.csv`);
       link.style.visibility = 'hidden';
       document.body.appendChild(link);
       link.click();
       document.body.removeChild(link);
       
       const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
       showResponseMessage(userReportRespuestaDiv, "Reporte CSV descargado exitosamente", true);
   } catch (error) {
       console.error("Error al descargar CSV:", error);
       const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
       showResponseMessage(userReportRespuestaDiv, "Error al descargar reporte CSV", false);
   }
}

async function descargarUsuariosExcel() {
    try {
        const usuarios = await obtenerUsuariosParaExportacion();
        if (usuarios.length === 0) return;

        const worksheetData = usuarios.map(usuario => ({
            'ID': usuario.id || '',
            'Nombre': usuario.nombre || '',
            'Email': usuario.email || '',
            'Fecha Creación': usuario.fecha_creacion ? formatDate(usuario.fecha_creacion) : ''
        }));

        const ws = XLSX.utils.json_to_sheet(worksheetData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Usuarios");

        const fileName = `usuarios_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Reporte Excel descargado exitosamente", true);
    } catch (error) {
        console.error("Error al descargar Excel:", error);
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Error al descargar reporte Excel. Asegúrate de que SheetJS esté disponible.", false);
    }
}

async function descargarUsuariosPDF() {
    try {
        const usuarios = await obtenerUsuariosParaExportacion();
        if (usuarios.length === 0) return;

        let jsPDF;
        if (typeof window.jsPDF !== 'undefined') {
            jsPDF = window.jsPDF.jsPDF || window.jsPDF;
        } else if (typeof window.jspdf !== 'undefined') {
            jsPDF = window.jspdf.jsPDF;
        } else {
            throw new Error("jsPDF no está disponible. Agrega la librería jsPDF para usar esta funcionalidad.");
        }

        const doc = new jsPDF();

        doc.setFontSize(16);
        doc.text('Reporte de Usuarios', 20, 20);
        
        doc.setFontSize(10);
        doc.text(`Generado el: ${new Date().toLocaleDateString()}`, 20, 30);
        doc.text(`Total de usuarios: ${usuarios.length}`, 20, 35);

        let yPosition = 50;
        const lineHeight = 8;
        const pageHeight = doc.internal.pageSize.height;

        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('ID', 20, yPosition);
        doc.text('Nombre', 40, yPosition);
        doc.text('Email', 100, yPosition);
        doc.text('Fecha', 160, yPosition);
        
        yPosition += lineHeight;
        doc.line(20, yPosition, 190, yPosition);
        yPosition += 5;

        doc.setFont(undefined, 'normal');
        doc.setFontSize(10);

        usuarios.forEach(usuario => {
            if (yPosition > pageHeight - 30) {
                doc.addPage();
                yPosition = 20;
            }

            doc.text(String(usuario.id || ''), 20, yPosition);
            doc.text(String(usuario.nombre || '').substring(0, 25), 40, yPosition);
            doc.text(String(usuario.email || '').substring(0, 30), 100, yPosition);
            doc.text(
                usuario.fecha_creacion ? formatDate(usuario.fecha_creacion) : '', 
                160, 
                yPosition
            );
            
            yPosition += lineHeight;
        });

        const fileName = `usuarios_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
        
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Reporte PDF descargado exitosamente", true);
    } catch (error) {
        console.error("Error al descargar PDF:", error);
        const userReportRespuestaDiv = document.getElementById("user-report-respuesta");
        showResponseMessage(userReportRespuestaDiv, "Error al descargar reporte PDF: " + error.message, false);
    }
}

// Hacer las funciones disponibles globalmente
window.editUser = editUser;
window.deleteUser = deleteUser;