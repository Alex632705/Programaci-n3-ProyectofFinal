/**
 * Sistema de Búsqueda para Productos
 * Historia de Usuario 3
 */
class ProductSearch {
    constructor() {
        this.searchInput = document.getElementById('search-products');
        this.productTable = document.querySelector('.product-table');
        
        if (this.searchInput && this.productTable) {
            this.init();
        }
    }
    
    init() {
        // Guardar referencia a todas las filas
        this.productRows = Array.from(
            this.productTable.querySelectorAll('tbody tr')
        ).filter(row => !row.classList.contains('no-products'));
        
        // Configurar evento de búsqueda
        this.searchInput.addEventListener('input', (e) => {
            this.performSearch(e.target.value);
        });
        
        // Agregar botón de limpiar
        this.addClearButton();
        
        console.log('🔍 Sistema de búsqueda inicializado');
    }
    
    addClearButton() {
        const clearBtn = document.createElement('button');
        clearBtn.type = 'button';
        clearBtn.className = 'btn-clear-search';
        clearBtn.innerHTML = '&times;';
        clearBtn.title = 'Limpiar búsqueda';
        
        clearBtn.addEventListener('click', () => {
            this.searchInput.value = '';
            this.performSearch('');
            this.searchInput.focus();
        });
        
        this.searchInput.parentNode.style.position = 'relative';
        this.searchInput.parentNode.appendChild(clearBtn);
        this.clearButton = clearBtn;
    }
    
    performSearch(searchTerm) {
        const term = searchTerm.toLowerCase().trim();
        let hasMatches = false;
        
        // Mostrar/ocultar filas según búsqueda
        this.productRows.forEach(row => {
            const rowText = row.textContent.toLowerCase();
            const matches = term === '' || rowText.includes(term);
            
            if (matches) {
                row.classList.remove('hidden');
                hasMatches = true;
            } else {
                row.classList.add('hidden');
            }
        });
        
        // Mostrar/ocultar botón de limpiar
        if (this.clearButton) {
            this.clearButton.style.display = term ? 'block' : 'none';
        }
        
        // Mostrar mensaje si no hay resultados
        this.toggleNoResultsMessage(term && !hasMatches);
    }
    
    toggleNoResultsMessage(show) {
        let messageRow = this.productTable.querySelector('.no-results-row');
        
        if (show) {
            if (!messageRow) {
                messageRow = document.createElement('tr');
                messageRow.className = 'no-results-row';
                messageRow.innerHTML = `
                    <td colspan="100%" class="text-center py-4">
                        <div class="no-results-message">
                            <i class="fas fa-search fa-lg text-muted mb-3"></i>
                            <h5 class="text-muted">No se encontraron productos</h5>
                            <p class="small">Intenta con otros términos de búsqueda</p>
                        </div>
                    </td>
                `;
                this.productTable.querySelector('tbody').appendChild(messageRow);
            }
        } else if (messageRow) {
            messageRow.remove();
        }
    }
}