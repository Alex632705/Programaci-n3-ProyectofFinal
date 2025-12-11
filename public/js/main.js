let currentFilter = 'all'; // Filtro actual
let currentSearch = '';    // Término de búsqueda actual
// Sistema Principal de Gestión de Productos
// Integra Historias 3, 6 y 12

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Inicializando sistema de inventario...');
    
    // Elementos del DOM
    const productoForm = document.getElementById('producto-form');
    const productosList = document.getElementById('productos-list');
    const cancelBtn = document.getElementById('cancel-btn');
    const formTitle = document.getElementById('form-title');
    const fotoUpload = document.getElementById('foto-upload');
    const fotoPreview = document.getElementById('foto-preview');
    const searchInput = document.getElementById('search-products');
    
    let editingId = null;
    let allProducts = [];

    // ============ INICIALIZAR SISTEMA DE NOTIFICACIONES ============
    if (typeof NotificationSystem !== 'undefined') {
        window.notificationSystem = new NotificationSystem();
    }
    
    function showNotification(type, message, duration = 3000) {
        if (window.notificationSystem) {
            window.notificationSystem.show(type, message, duration);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }

    // ============ SISTEMA DE BÚSQUEDA (Historia 3) ============
    if (searchInput) {
        console.log('🔍 Inicializando sistema de búsqueda...');
        
        // Configurar evento de búsqueda en tiempo real
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.trim().toLowerCase();
            performSearch(searchTerm);
            
            // Mostrar/ocultar botón de limpiar
            const clearBtn = document.querySelector('.btn-clear-search');
            if (clearBtn) {
                clearBtn.style.display = searchTerm ? 'block' : 'none';
            }
            
            // Actualizar estadísticas
            updateSearchStats(searchTerm);
        });
        
        // Agregar botón de limpiar búsqueda
        const inputGroup = searchInput.parentElement;
        if (inputGroup) {
            const clearBtn = document.createElement('button');
            clearBtn.type = 'button';
            clearBtn.className = 'btn-clear-search';
            clearBtn.innerHTML = '&times;';
            clearBtn.title = 'Limpiar búsqueda';
            
            clearBtn.addEventListener('click', function() {
                searchInput.value = '';
                performSearch('');
                searchInput.focus();
                clearBtn.style.display = 'none';
            });
            
            inputGroup.appendChild(clearBtn);
        }
    }

    function performSearch(searchTerm) {
        const productCards = document.querySelectorAll('.producto-card');
        let visibleCount = 0;
        
        productCards.forEach(card => {
            const cardText = card.textContent.toLowerCase();
            const matches = searchTerm === '' || cardText.includes(searchTerm);
            
            card.style.display = matches ? '' : 'none';
            if (matches) visibleCount++;
        });
        
        // Actualizar contadores
        document.getElementById('product-count').textContent = visibleCount;
        document.getElementById('search-results').textContent = visibleCount;
        
        // Mostrar mensaje si no hay resultados
        toggleNoResultsMessage(searchTerm && visibleCount === 0);
    }
    
    function toggleNoResultsMessage(show) {
        const emptyMessage = document.getElementById('empty-message');
        const productGrid = document.getElementById('productos-list');
        
        if (show) {
            if (emptyMessage) emptyMessage.style.display = 'block';
            if (productGrid) productGrid.style.display = 'none';
        } else {
            if (emptyMessage) emptyMessage.style.display = 'none';
            if (productGrid) productGrid.style.display = 'grid';
        }
    }
    
    function updateSearchStats(searchTerm) {
        // Esta función actualiza las estadísticas según la búsqueda
        // Por ahora solo actualizamos el contador de resultados
        const visibleCards = document.querySelectorAll('.producto-card:not([style*="display: none"])');
        document.getElementById('search-results').textContent = visibleCards.length;
    }

    // ============ SISTEMA DE CONFIRMACIÓN (Historia 6) ============
    // ============ SISTEMA DE CONFIRMACIÓN (Historia 6) - CORREGIDO ============
function setupDeleteConfirmations() {
    console.log('🔧 Configurando confirmaciones de eliminación...');
    
    // Usar event delegation PARA TODO EL DOCUMENTO
    document.addEventListener('click', async function(e) {
        console.log('Clic detectado en:', e.target);
        
        // Buscar si el clic fue en un botón de eliminar o en su icono
        let deleteBtn = e.target.closest('.delete-btn');
        
        // Si se hizo clic en el icono dentro del botón
        if (!deleteBtn && e.target.classList.contains('fa-trash')) {
            deleteBtn = e.target.closest('button');
        }
        
        if (deleteBtn) {
            console.log('Botón eliminar encontrado:', deleteBtn);
            e.preventDefault();
            e.stopPropagation();
            
            const productId = deleteBtn.dataset.id;
            const productCard = deleteBtn.closest('.producto-card');
            let productName = 'este producto';
            
            // Obtener nombre del producto
            if (productCard) {
                const titleElement = productCard.querySelector('.card-title');
                if (titleElement) {
                    productName = titleElement.textContent.trim();
                }
            }
            
            console.log('ID del producto:', productId, 'Nombre:', productName);
            await showDeleteConfirmation(productId, productName);
        }
    });
}
    
    async function showDeleteConfirmation(productId, productName) {
        // Crear modal de confirmación
        const modalHtml = `
            <div class="modal fade" id="deleteConfirmationModal" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header bg-danger text-white">
                            <h5 class="modal-title">
                                <i class="fas fa-exclamation-triangle me-2"></i>
                                Confirmar Eliminación
                            </h5>
                            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-warning border-warning">
                                <h6 class="alert-heading">¿Está seguro de eliminar este producto?</h6>
                                <p class="mb-2"><strong>"${escapeHtml(productName)}"</strong></p>
                                <hr>
                                <p class="mb-0 small">
                                    <i class="fas fa-info-circle me-1"></i>
                                    Esta acción no se puede deshacer. El producto será eliminado permanentemente.
                                </p>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-1"></i> Cancelar
                            </button>
                            <button type="button" class="btn btn-danger" id="confirmDeleteBtn">
                                <i class="fas fa-trash me-1"></i> Sí, Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const modalElement = document.getElementById('deleteConfirmationModal');
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
        
        const confirmBtn = document.getElementById('confirmDeleteBtn');
        confirmBtn.addEventListener('click', async function() {
            const originalText = confirmBtn.innerHTML;
            confirmBtn.disabled = true;
            confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Eliminando...';
            
            try {
                await deleteProduct(productId);
                modal.hide();
                showNotification('success', 'Producto eliminado correctamente');
                await cargarProductos();
            } catch (error) {
                showNotification('error', 'Error al eliminar el producto');
                console.error('Error:', error);
            } finally {
                confirmBtn.disabled = false;
                confirmBtn.innerHTML = originalText;
            }
        });
        
        modalElement.addEventListener('hidden.bs.modal', function() {
            modalElement.remove();
        });
    }

    // ============ FUNCIONES PRINCIPALES (tu lógica existente) ============
    
    // Cargar productos al inicio
    cargarProductos();
    
    // Evento submit del formulario
    productoForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = this.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Guardando...';
        
        const producto = {
            codigo: document.getElementById('codigo').value,
            nombre: document.getElementById('nombre').value,
            descripcion: document.getElementById('descripcion').value,
            cantidad: parseInt(document.getElementById('cantidad').value),
            precio: parseFloat(document.getElementById('precio').value)
        };
        
        try {
            if (editingId) {
                await actualizarProducto(editingId, producto);
                showNotification('success', 'Producto actualizado correctamente');
            } else {
                await crearProducto(producto);
                showNotification('success', 'Producto creado correctamente');
            }
            
            // Limpiar formulario
            productoForm.reset();
            fotoPreview.style.display = 'none';
            editingId = null;
            formTitle.innerHTML = '<i class="fas fa-plus-circle me-2"></i>Agregar Nuevo Producto';
            
            // Recargar productos
            await cargarProductos();
            
        } catch (error) {
            console.error('Error:', error);
            showNotification('error', 'Error al guardar: ' + (error.message || 'Verifica los datos'));
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    });
    
    // Cancelar edición
    cancelBtn.addEventListener('click', function() {
        editingId = null;
        formTitle.innerHTML = '<i class="fas fa-plus-circle me-2"></i>Agregar Nuevo Producto';
        productoForm.reset();
        fotoPreview.style.display = 'none';
        showNotification('info', 'Edición cancelada');
    });
    
    // Preview de imagen
    fotoUpload.addEventListener('change', function(e) {
        const file = e.target.files[0];
        
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                showNotification('error', 'La imagen es muy grande (máximo 5MB)');
                e.target.value = '';
                return;
            }
            
            if (!file.type.match('image.*')) {
                showNotification('error', 'Solo se permiten archivos de imagen');
                e.target.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                fotoPreview.src = e.target.result;
                fotoPreview.style.display = 'block';
            };
            reader.readAsDataURL(file);
        } else {
            fotoPreview.style.display = 'none';
        }
    });

    // ============ FUNCIONES DE PRODUCTOS ============
    
    async function cargarProductos() {
        try {
            const response = await fetch('/api/productos');
            if (!response.ok) throw new Error('Error al cargar productos');
            
            const data = await response.json();
            allProducts = data;
            
            // Renderizar productos
            renderProductos(data);
            
            // Actualizar estadísticas
            updateStats(data);
            
            // Configurar confirmaciones
            setupDeleteConfirmations();
            
        } catch (error) {
            console.error('Error:', error);
            showNotification('error', 'Error al cargar productos');
        }
    }
    
    function renderProductos(productos) {
        const container = document.getElementById('productos-list');
        if (!container) return;
        
        container.innerHTML = '';
        
        if (productos.length === 0) {
            container.style.display = 'none';
            document.getElementById('empty-message').style.display = 'block';
            return;
        }
        
        container.style.display = 'grid';
        document.getElementById('empty-message').style.display = 'none';
        
        productos.forEach(producto => {
            const card = createProductCard(producto);
            container.appendChild(card);
        });
    }
    
    function createProductCard(producto) {
        const card = document.createElement('div');
        card.className = 'col';
        card.dataset.stock = producto.cantidad;
        
        const stockClass = getStockClass(producto.cantidad);
        const stockText = getStockText(producto.cantidad);
        const imagenSrc = producto.foto && producto.foto !== 'default.jpg' 
            ? `/uploads/${producto.foto}` 
            : 'https://via.placeholder.com/300x200?text=Sin+Imagen';
        
        card.innerHTML = `
            <div class="card producto-card h-100 shadow-sm">
                <div style="height: 200px; overflow: hidden;">
                    <img src="${imagenSrc}" 
                         class="card-img-top h-100" 
                         alt="${producto.nombre}"
                         style="object-fit: cover;"
                         onerror="this.src='https://via.placeholder.com/300x200?text=Sin+Imagen'">
                </div>
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start mb-2">
                        <h5 class="card-title mb-0">${escapeHtml(producto.nombre)}</h5>
                        <span class="badge ${stockClass}">
                            <span class="stock-indicator ${stockClass.replace('bg-', '')}"></span>
                            ${stockText}
                        </span>
                    </div>
                    <p class="card-text text-muted small">
                        <i class="fas fa-barcode me-1"></i>Código: ${producto.codigo}
                    </p>
                    <p class="card-text">${escapeHtml(producto.descripcion || 'Sin descripción')}</p>
                    <div class="d-flex justify-content-between align-items-center">
                        <div>
                            <span class="fw-bold text-primary">$${producto.precio.toFixed(2)}</span>
                            <span class="text-muted ms-2">Stock: ${producto.cantidad}</span>
                        </div>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-primary edit-btn" 
                                    data-id="${producto._id}"
                                    title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-outline-danger delete-btn" 
                                    data-id="${producto._id}"
                                    data-name="${escapeHtml(producto.nombre)}"
                                    title="Eliminar">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Configurar eventos
        card.querySelector('.edit-btn').addEventListener('click', () => editarProducto(producto._id));
        
        return card;
    }
    
    function getStockClass(stock) {
        if (stock >= 20) return 'bg-success';
        if (stock >= 10) return 'bg-warning';
        return 'bg-danger';
    }
    
    function getStockText(stock) {
        if (stock >= 20) return 'Alto';
        if (stock >= 10) return 'Medio';
        return 'Bajo';
    }
    
    function updateStats(productos) {
        const totalProducts = productos.length;
        const totalValue = productos.reduce((sum, p) => sum + (p.precio * p.cantidad), 0);
        const lowStock = productos.filter(p => p.cantidad < 10).length;
        
        document.getElementById('total-products').textContent = totalProducts;
        document.getElementById('total-value').textContent = '$' + totalValue.toFixed(2);
        document.getElementById('low-stock').textContent = lowStock;
        document.getElementById('product-count').textContent = totalProducts;
        document.getElementById('search-results').textContent = totalProducts;
    }
    
    async function crearProducto(producto) {
        const formData = new FormData();
        
        for (const key in producto) {
            formData.append(key, producto[key]);
        }
        
        if (fotoUpload.files[0]) {
            formData.append('foto', fotoUpload.files[0]);
        }
        
        const response = await fetch('/api/productos', {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) throw new Error('Error al crear producto');
        return await response.json();
    }
    
    async function editarProducto(id) {
        try {
            const response = await fetch(`/api/productos/${id}`);
            if (!response.ok) throw new Error('Error al cargar producto');
            
            const data = await response.json();
            editingId = data._id;
            formTitle.innerHTML = '<i class="fas fa-edit me-2"></i>Editar Producto';
            
            // Rellenar formulario
            document.getElementById('producto-id').value = data._id;
            document.getElementById('codigo').value = data.codigo;
            document.getElementById('nombre').value = data.nombre;
            document.getElementById('descripcion').value = data.descripcion;
            document.getElementById('cantidad').value = data.cantidad;
            document.getElementById('precio').value = data.precio;
            
            // Mostrar imagen si existe
            if (data.foto && data.foto !== 'default.jpg') {
                fotoPreview.src = `/uploads/${data.foto}`;
                fotoPreview.style.display = 'block';
            } else {
                fotoPreview.style.display = 'none';
            }
            
            // Scroll al formulario
            document.querySelector('.form-container').scrollIntoView({ 
                behavior: 'smooth',
                block: 'start'
            });
            
            showNotification('info', 'Modo edición activado');
            
        } catch (error) {
            console.error('Error:', error);
            showNotification('error', 'Error al cargar producto para editar');
        }
    }
    
    async function actualizarProducto(id, producto) {
        const formData = new FormData();
        
        for (const key in producto) {
            formData.append(key, producto[key]);
        }
        
        if (fotoUpload.files[0]) {
            formData.append('foto', fotoUpload.files[0]);
        }
        
        const response = await fetch(`/api/productos/${id}`, {
            method: 'PATCH',
            body: formData
        });
        
        if (!response.ok) throw new Error('Error al actualizar producto');
        return await response.json();
    }
    
    async function deleteProduct(id) {
        const response = await fetch(`/api/productos/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Error al eliminar producto');
        return await response.json();
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    console.log('✅ Sistema completamente inicializado');
    console.log('✅ Historia 3: Búsqueda implementada');
    console.log('✅ Historia 6: Confirmaciones implementadas');
    console.log('✅ Historia 12: Notificaciones implementadas');
});