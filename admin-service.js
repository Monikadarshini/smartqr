/**
 * Admin Service
 * Handles admin operations with permission checking and logging
 */

const AdminService = {
    /**
     * USER OPERATIONS
     */
    
    async getUsers() {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'users', 'read')) {
            console.warn('User does not have permission to read users');
            return [];
        }
        return await DataService.getUsers();
    },

    async getUsersByRole(role) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'users', 'read')) {
            return [];
        }
        const users = await DataService.getUsers();
        return users.filter(u => u.role === role);
    },

    async createUser(user) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'users', 'create')) {
            return { success: false, message: 'Permission denied' };
        }

        const result = await DataService.addUser(user);
        if (result.success) {
            await this._logAdminAction('CREATE_USER', 'user', user.id, { role: user.role, name: user.name });
        }
        return result;
    },

    async updateUser(userId, updates) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'users', 'update')) {
            return { success: false, message: 'Permission denied' };
        }

        const user = await DataService.getUserById(userId);
        if (!user) return { success: false, message: 'User not found' };

        const result = await DataService.updateUser({ ...user, ...updates });
        if (result.success) {
            await this._logAdminAction('UPDATE_USER', 'user', userId, { changes: updates });
        }
        return result;
    },

    async deleteUser(userId) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'users', 'delete')) {
            return { success: false, message: 'Permission denied' };
        }

        const result = await DataService.deleteUser(userId);
        if (result.success) {
            await this._logAdminAction('DELETE_USER', 'user', userId);
        }
        return result;
    },

    async suspendUser(userId) {
        return await this.updateUser(userId, { status: 'inactive' });
    },

    async activateUser(userId) {
        return await this.updateUser(userId, { status: 'active' });
    },

    /**
     * CLASS OPERATIONS
     */

    async getClasses() {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'classes', 'read')) {
            return [];
        }
        return await DataService.getClasses();
    },

    async getClassesByFaculty(facultyId) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'classes', 'read')) {
            return [];
        }
        const classes = await DataService.getClasses();
        return classes.filter(c => c.facultyId === facultyId);
    },

    async createClass(classData) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'classes', 'create')) {
            return { success: false, message: 'Permission denied' };
        }

        const result = await DataService.addClass(classData);
        if (result.success) {
            await this._logAdminAction('CREATE_CLASS', 'class', classData.id, { name: classData.name });
        }
        return result;
    },

    async updateClass(classId, updates) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'classes', 'update')) {
            return { success: false, message: 'Permission denied' };
        }

        const cls = await DataService.getClassById(classId);
        if (!cls) return { success: false, message: 'Class not found' };

        const result = await DataService.updateClass({ ...cls, ...updates });
        if (result.success) {
            await this._logAdminAction('UPDATE_CLASS', 'class', classId, { changes: updates });
        }
        return result;
    },

    async deleteClass(classId) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'classes', 'delete')) {
            return { success: false, message: 'Permission denied' };
        }

        const result = await DataService.deleteClass(classId);
        if (result.success) {
            await this._logAdminAction('DELETE_CLASS', 'class', classId);
        }
        return result;
    },

    /**
     * EVENT OPERATIONS
     */

    async getEvents() {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'events', 'read')) {
            return [];
        }
        return await DataService.getEvents();
    },

    async createEvent(eventData) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'events', 'create')) {
            return { success: false, message: 'Permission denied' };
        }

        eventData.organizerId = Auth.getCurrentUser().id;

        const result = await DataService.addEvent(eventData);
        if (result.success) {
            await this._logAdminAction('CREATE_EVENT', 'event', result.eventId, {
                title: eventData.title,
                type: eventData.type
            });
            await this._notifyUsersOfEvent(result.eventId, eventData);
        }
        return result;
    },

    async updateEvent(eventId, updates) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'events', 'update')) {
            return { success: false, message: 'Permission denied' };
        }

        const event = await DataService.getEventById(eventId);
        if (!event) return { success: false, message: 'Event not found' };

        const result = await DataService.updateEvent({ ...event, ...updates });
        if (result.success) {
            await this._logAdminAction('UPDATE_EVENT', 'event', eventId, { changes: updates });
        }
        return result;
    },

    async deleteEvent(eventId) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'events', 'delete')) {
            return { success: false, message: 'Permission denied' };
        }

        const result = await DataService.deleteEvent(eventId);
        if (result.success) {
            await this._logAdminAction('DELETE_EVENT', 'event', eventId);
        }
        return result;
    },

    /**
     * REPORTS & ANALYTICS
     */

    async getAttendanceReport(filters = {}) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'reports', 'read')) {
            return { data: [], message: 'Permission denied' };
        }

        let attendance = await DataService.getAttendance();

        if (filters.classId) {
            attendance = attendance.filter(a => a.classId === filters.classId);
        }
        if (filters.studentId) {
            attendance = attendance.filter(a => a.studentId === filters.studentId);
        }
        if (filters.startDate || filters.endDate) {
            const start = filters.startDate ? new Date(filters.startDate) : null;
            const end = filters.endDate ? new Date(filters.endDate) : null;

            attendance = attendance.filter(a => {
                const date = new Date(a.timestamp);
                if (start && date < start) return false;
                if (end && date > end) return false;
                return true;
            });
        }

        return { data: attendance, total: attendance.length };
    },

    async getDashboardStats() {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'reports', 'read')) {
            return {};
        }

        const users = await DataService.getUsers();
        const classes = await DataService.getClasses();
        const attendance = await DataService.getAttendance();
        const events = await DataService.getEvents();

        return {
            totalUsers: users.length,
            totalStudents: users.filter(u => u.role === 'student').length,
            totalFaculty: users.filter(u => u.role === 'faculty').length,
            totalAdmins: users.filter(u => u.role === 'admin').length,
            totalClasses: classes.length,
            totalAttendanceRecords: attendance.length,
            totalEvents: events.length,
            upcomingEvents: events.filter(e => new Date(e.date) > new Date()).length,
            todayAttendance: attendance.filter(a => {
                const date = new Date(a.timestamp);
                const today = new Date();
                return date.toDateString() === today.toDateString();
            }).length
        };
    },

    /**
     * LOGS & AUDIT TRAIL
     */

    async getAdminLogs(limit = 100) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'logs', 'read')) {
            return [];
        }
        const logs = await DataService.getAdminLogs();
        return logs.slice(-limit).reverse();
    },

    /**
     * NOTIFICATIONS
     */

    async getNotifications(userId) {
        if (!PermissionService.hasPermission(this._getAdminLevel(), 'notifications', 'read')) {
            return [];
        }
        const notifications = await DataService.getNotifications();
        return notifications.filter(n => n.userId === userId);
    },

    /**
     * PRIVATE HELPER METHODS
     */

    _getAdminLevel() {
        const user = Auth.getCurrentUser();
        return user?.adminLevel || 'moderator';
    },

    async _logAdminAction(action, targetType, targetId, details = {}) {
        const user = Auth.getCurrentUser();
        await DataService.logAdminAction(user.id, action, targetType, targetId, details);
    },

    async _notifyUsersOfEvent(eventId, eventData) {
        const users = await DataService.getUsers();
        const notificationPromises = users.filter(user => user.role !== 'admin').map(user => {
            return DataService.addNotification(
                user.id,
                'event_created',
                `New event: ${eventData.title} on ${eventData.date}`,
                eventId
            );
        });
        await Promise.all(notificationPromises);
    }
};
