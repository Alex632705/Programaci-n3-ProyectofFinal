/**
 * Sistema de Notificaciones
 * Historia de Usuario 12
 */
class NotificationSystem {
    constructor() {
        this.containerId = 'notification-container';
        this.init();
    }
    
    init() {
        this.createContainer();
        
        // Escuchar eventos personalizados
        document.addEventListener('show-notification', (e) => {
            if (e.detail && e.detail.type && e.detail.message) {
                this.show(e.detail.type, e.detail.message, e.detail.duration);
            }
        });
        
        console.log('🔔 Sistema de notificaciones inicializado');
    }
    
    createContainer() {
        if (!document.getElementById(this.containerId)) {
            const container = document.createElement('div');
            container.id = this.containerId;
            document.body.appendChild(container);
        }
        this.container = document.getElementById(this.containerId);
    }
    
    show(type, message, duration = 3000) {
        const notification = this.createNotificationElement(type, message);
        this.container.appendChild(notification);
        
        // Animación de entrada
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Auto-eliminación
        const removeTimer = setTimeout(() => {
            this.removeNotification(notification);
        }, duration);
        
        // Permitir cierre manual
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            clearTimeout(removeTimer);
            this.removeNotification(notification);
        });
    }
    
    createNotificationElement(type, message) {
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-times-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="${icons[type] || icons.info}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-message">${this.escapeHtml(message)}</div>
            </div>
            <button class="notification-close" aria-label="Cerrar">&times;</button>
        `;
        
        return notification;
    }
    
    removeNotification(notification) {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
    
    // Métodos de conveniencia
    success(message, duration) {
        this.show('success', message, duration);
    }
    
    error(message, duration) {
        this.show('error', message, duration);
    }
    
    warning(message, duration) {
        this.show('warning', message, duration);
    }
    
    info(message, duration) {
        this.show('info', message, duration);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Crear instancia global
window.notificationSystem = new NotificationSystem();

// Función global para usar fácilmente
window.showNotification = function(type, message, duration = 3000) {
    if (window.notificationSystem) {
        window.notificationSystem.show(type, message, duration);
    } else {
        console.log(`[${type.toUpperCase()}] ${message}`);
    }
};