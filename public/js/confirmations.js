/**
 * Sistema de Confirmación para Eliminación
 * Historia de Usuario 6
 */
class DeleteConfirmation {
    constructor() {
        this.init();
    }
    
    init() {
        // Usar event delegation para manejar clics
        document.addEventListener('click', (e) => {
            const deleteBtn = this.getDeleteButton(e.target);
            if (deleteBtn) {
                e.preventDefault();
                this.showConfirmation(deleteBtn);
            }
        });
        
        console.log('✅ Sistema de confirmaciones inicializado');
    }
    
    getDeleteButton(element) {
        return element.closest('.btn-delete, [data-action="delete"], .delete-product');
    }
    
    showConfirmation(button) {
        const productId = button.dataset.id;
        const productName = button.dataset.name || button.dataset.productName || 'este elemento';
        const deleteUrl = button.href || button.dataset.url;
        
        // Crear modal de confirmación
        const modalHtml = `
            <div class="modal fade confirmation-modal" id="deleteConfirmationModal" tabindex="-1">
                <div class="modal-dialog modal-dialog-centered">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="fas fa-exclamation-triangle text-warning me-2"></i>
                                Confirmar Eliminación
                            </h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-warning mb-0">
                                <p class="mb-2">
                                    <strong>¿Está seguro de eliminar <span class="text-danger">"${this.escapeHtml(productName)}"</span>?</strong>
                                </p>
                                <p class="mb-0 small">
                                    <i class="fas fa-info-circle me-1"></i>
                                    Esta acción no se puede deshacer y eliminará permanentemente el producto del sistema.
                                </p>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                                <i class="fas fa-times me-1"></i> Cancelar
                            </button>
                            <button type="button" class="btn btn-danger" id="confirmDeleteAction">
                                <i class="fas fa-trash me-1"></i> Sí, Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Insertar modal en el DOM
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const modalElement = document.getElementById('deleteConfirmationModal');
        
        // Inicializar modal de Bootstrap
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
        
        // Configurar acción de confirmación
        document.getElementById('confirmDeleteAction').addEventListener('click', async () => {
            await this.executeDeletion(deleteUrl, productId, modalElement);
        });
        
        // Limpiar modal cuando se cierre
        modalElement.addEventListener('hidden.bs.modal', () => {
            modalElement.remove();
        });
    }
    
    async executeDeletion(url, productId, modalElement) {
        const confirmBtn = document.getElementById('confirmDeleteAction');
        const originalText = confirmBtn.innerHTML;
        
        try {
            // Mostrar estado de carga
            confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i> Eliminando...';
            confirmBtn.disabled = true;
            
            // Realizar petición DELETE
            const response = await fetch(url, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                }
            });
            
            const result = await response.json();
            
            if (response.ok) {
                // Cerrar modal
                const modal = bootstrap.Modal.getInstance(modalElement);
                modal.hide();
                
                // Mostrar notificación de éxito
                if (window.showNotification) {
                    window.showNotification('success', result.message || 'Producto eliminado correctamente');
                }
                
                // Eliminar producto de la vista
                this.removeProductFromView(productId);
                
            } else {
                throw new Error(result.message || 'Error al eliminar el producto');
            }
            
        } catch (error) {
            // Restaurar botón
            confirmBtn.innerHTML = originalText;
            confirmBtn.disabled = false;
            
            // Mostrar error
            if (window.showNotification) {
                window.showNotification('error', error.message);
            }
        }
    }
    
    removeProductFromView(productId) {
        // Buscar y eliminar la fila del producto
        const productRow = document.querySelector(`tr[data-id="${productId}"], tr[data-product-id="${productId}"]`);
        
        if (productRow) {
            // Animación de desvanecimiento
            productRow.style.transition = 'all 0.3s ease';
            productRow.style.opacity = '0';
            productRow.style.transform = 'translateX(-20px)';
            
            // Eliminar después de la animación
            setTimeout(() => {
                productRow.remove();
                
                // Verificar si la tabla quedó vacía
                this.checkEmptyTable();
            }, 300);
        }
    }
    
    checkEmptyTable() {
        const tbody = document.querySelector('.product-table tbody');
        if (tbody && tbody.children.length === 0) {
            this.showEmptyTableMessage();
        }
    }
    
    showEmptyTableMessage() {
        const tbody = document.querySelector('.product-table tbody');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="100%" class="text-center py-5">
                        <div class="empty-state">
                            <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
                            <h5 class="text-muted">No hay productos registrados</h5>
                            <p class="text-muted mb-3">Comienza agregando tu primer producto</p>
                            <a href="/products/create" class="btn btn-primary">
                                <i class="fas fa-plus me-1"></i> Agregar Producto
                            </a>
                        </div>
                    </td>
                </tr>
            `;
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}