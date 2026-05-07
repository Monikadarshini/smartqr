/**
 * Permission and Authorization Service
 * Handles role-based access control for admin levels
 */

const PermissionService = {
    // Define permissions per admin level
    permissions: {
        'super-admin': {
            users: ['create', 'read', 'update', 'delete'],
            classes: ['create', 'read', 'update', 'delete'],
            events: ['create', 'read', 'update', 'delete'],
            reports: ['read', 'export'],
            logs: ['read'],
            notifications: ['read', 'delete'],
            settings: ['read', 'update']
        },
        'admin': {
            users: ['create', 'read', 'update', 'delete'],
            classes: ['create', 'read', 'update', 'delete'],
            events: ['create', 'read', 'update', 'delete'],
            reports: ['read', 'export'],
            logs: ['read'],
            notifications: ['read'],
            settings: []  // No access to settings
        },
        'moderator': {
            users: ['read'],  // View only
            classes: ['read'],
            events: ['read'],
            reports: ['read'],
            logs: ['read'],
            notifications: ['read'],
            settings: []
        }
    },

    /**
     * Check if user has specific permission
     * @param {string} adminLevel - The admin level
     * @param {string} resource - Resource type (users, classes, events, etc.)
     * @param {string} action - Action type (create, read, update, delete)
     * @returns {boolean} - True if user has permission
     */
    hasPermission(adminLevel, resource, action) {
        const perms = this.permissions[adminLevel];
        if (!perms) return false;
        return perms[resource] && perms[resource].includes(action);
    },

    /**
     * Check multiple permissions (ANY match = true)
     */
    hasAnyPermission(adminLevel, resource, actions) {
        return actions.some(action => this.hasPermission(adminLevel, resource, action));
    },

    /**
     * Check multiple permissions (ALL match = true)
     */
    hasAllPermissions(adminLevel, resource, actions) {
        return actions.every(action => this.hasPermission(adminLevel, resource, action));
    },

    /**
     * Verify admin level hierarchy
     * @returns {boolean} - True if current user is admin
     */
    isAdmin() {
        const user = Auth.getCurrentUser();
        return user && user.role === 'admin' && user.adminLevel;
    },

    /**
     * Verify super-admin access
     */
    isSuperAdmin() {
        const user = Auth.getCurrentUser();
        return user && user.role === 'admin' && user.adminLevel === 'super-admin';
    },

    /**
     * Enforce permission - redirect if denied
     */
    enforcePermission(resource, action) {
        const user = Auth.getCurrentUser();
        if (!user || user.role !== 'admin') {
            window.location.href = 'index.html';
            return false;
        }

        if (!this.hasPermission(user.adminLevel, resource, action)) {
            alert('You do not have permission to perform this action.');
            return false;
        }

        return true;
    },

    /**
     * Get available resources for admin level
     */
    getAvailableResources(adminLevel) {
        return Object.keys(this.permissions[adminLevel] || {});
    },

    /**
     * Get available actions for resource
     */
    getAvailableActions(adminLevel, resource) {
        return this.permissions[adminLevel]?.[resource] || [];
    }
};
