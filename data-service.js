/**
 * Data Service
 * Abstracts data access between local MockDB and Firestore.
 */

const DataService = {
    isFirebaseActive() {
        return window.FirebaseService && FirebaseService.isEnabled();
    },

    async getUsers() {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getCollection('users');
        }
        return MockDB.getUsers();
    },

    async getUserById(id) {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getDoc('users', id);
        }
        return MockDB.getUserById(id);
    },

    async getUserByIdOrEmail(identifier) {
        if (this.isFirebaseActive()) {
            const byId = await FirebaseService.getDoc('users', identifier);
            if (byId) return byId;
            if (identifier.includes('@')) {
                const matches = await FirebaseService.queryCollection('users', 'email', '==', identifier);
                return matches[0] || null;
            }
        }

        const users = MockDB.getUsers();
        return users.find(u => u.id === identifier || u.email === identifier) || null;
    },

    async addUser(user) {
        if (this.isFirebaseActive()) {
            await FirebaseService.syncUser(user);
            return { success: true, message: 'User stored in Firestore' };
        }
        return MockDB.addUser(user);
    },

    async updateUser(user) {
        if (this.isFirebaseActive()) {
            await FirebaseService.syncUser(user);
            return { success: true, message: 'User updated in Firestore' };
        }
        return MockDB.updateUser(user);
    },

    async deleteUser(userId) {
        if (this.isFirebaseActive()) {
            await FirebaseService.deleteDoc('users', userId);
            return { success: true, message: 'User deleted from Firestore' };
        }
        return MockDB.deleteUser(userId);
    },

    async getClasses() {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getCollection('classes');
        }
        return MockDB.getClasses();
    },

    async getClassById(id) {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getDoc('classes', id);
        }
        return MockDB.getClassById(id);
    },

    async addClass(classData) {
        if (this.isFirebaseActive()) {
            await FirebaseService.syncClass(classData);
            return { success: true, message: 'Class stored in Firestore' };
        }
        return MockDB.addClass(classData);
    },

    async updateClass(classData) {
        if (this.isFirebaseActive()) {
            await FirebaseService.syncClass(classData);
            return { success: true, message: 'Class updated in Firestore' };
        }
        return MockDB.updateClass(classData);
    },

    async deleteClass(classId) {
        if (this.isFirebaseActive()) {
            await FirebaseService.deleteDoc('classes', classId);
            return { success: true, message: 'Class deleted from Firestore' };
        }
        return MockDB.deleteClass(classId);
    },

    async getEvents(filters = {}) {
        if (this.isFirebaseActive()) {
            let events = await FirebaseService.getCollection('events');
            if (filters.type) {
                events = events.filter(e => e.type === filters.type);
            }
            if (filters.organizerId) {
                events = events.filter(e => e.organizerId === filters.organizerId);
            }
            if (filters.startDate) {
                events = events.filter(e => new Date(e.date) >= new Date(filters.startDate));
            }
            if (filters.endDate) {
                events = events.filter(e => new Date(e.date) <= new Date(filters.endDate));
            }
            events.sort((a, b) => new Date(a.date) - new Date(b.date));
            return events;
        }
        return MockDB.getEvents();
    },

    async getEventById(eventId) {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getDoc('events', eventId);
        }
        return MockDB.getEventById(eventId);
    },

    async addEvent(eventData) {
        if (this.isFirebaseActive()) {
            await FirebaseService.syncEvent(eventData);
            return { success: true, eventId: eventData.id, message: 'Event stored in Firestore' };
        }
        return MockDB.addEvent(eventData);
    },

    async updateEvent(eventData) {
        if (this.isFirebaseActive()) {
            await FirebaseService.syncEvent(eventData);
            return { success: true, message: 'Event updated in Firestore' };
        }
        return MockDB.updateEvent(eventData);
    },

    async deleteEvent(eventId) {
        if (this.isFirebaseActive()) {
            await FirebaseService.deleteDoc('events', eventId);
            return { success: true, message: 'Event deleted from Firestore' };
        }
        return MockDB.deleteEvent(eventId);
    },

    async getAttendance() {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getCollection('attendance');
        }
        return MockDB.getAttendance();
    },

    async addAttendanceRecord(record) {
        if (this.isFirebaseActive()) {
            const attendanceId = record.id || `ATT_${Date.now()}`;
            await FirebaseService.syncAttendance({ ...record, id: attendanceId });
            return { success: true, message: 'Attendance marked successfully!' };
        }
        return MockDB.addAttendanceRecord(record);
    },

    async getAdminLogs() {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getCollection('adminLogs');
        }
        return MockDB.getAdminLogs();
    },

    async logAdminAction(adminId, action, targetType, targetId, details = {}) {
        const record = {
            adminId,
            action,
            targetType,
            targetId,
            details,
            timestamp: new Date().toISOString()
        };
        if (this.isFirebaseActive()) {
            await FirebaseService.syncLog(record);
            return;
        }
        MockDB.logAdminAction(adminId, action, targetType, targetId, details);
    },

    async getNotifications() {
        if (this.isFirebaseActive()) {
            return await FirebaseService.getCollection('notifications');
        }
        return MockDB.getNotifications();
    },

    async addNotification(userId, type, message, relatedEventId = null) {
        const notification = {
            userId,
            type,
            message,
            relatedEventId,
            timestamp: new Date().toISOString(),
            read: false
        };
        if (this.isFirebaseActive()) {
            await FirebaseService.syncNotification(notification);
            return;
        }
        MockDB.addNotification(userId, type, message, relatedEventId);
    },

    async markNotificationAsRead(notificationId) {
        if (this.isFirebaseActive()) {
            const notification = await FirebaseService.getDoc('notifications', notificationId);
            if (notification) {
                notification.read = true;
                await FirebaseService.setDoc('notifications', notificationId, notification);
            }
            return;
        }
        MockDB.markNotificationAsRead(notificationId);
    },

    async registerForEvent(eventId, userId) {
        if (this.isFirebaseActive()) {
            const event = await this.getEventById(eventId);
            if (!event) return { success: false, message: 'Event not found' };
            if (!event.registrations) event.registrations = [];
            if (event.registrations.some(r => r.userId === userId)) {
                return { success: false, message: 'Already registered for this event' };
            }
            if (event.capacity && event.registrations.length >= event.capacity) {
                return { success: false, message: 'Event is at full capacity' };
            }
            event.registrations.push({ userId, registeredAt: new Date().toISOString() });
            await FirebaseService.syncEvent(event);
            return { success: true, message: 'Registered for event successfully' };
        }
        return MockDB.registerForEvent(eventId, userId);
    },

    async unregisterFromEvent(eventId, userId) {
        if (this.isFirebaseActive()) {
            const event = await this.getEventById(eventId);
            if (!event) return { success: false, message: 'Event not found' };
            event.registrations = (event.registrations || []).filter(r => r.userId !== userId);
            await FirebaseService.syncEvent(event);
            return { success: true, message: 'Unregistered from event successfully' };
        }
        return MockDB.unregisterFromEvent(eventId, userId);
    },

    async seedFirestoreFromMockDb() {
        if (!this.isFirebaseActive()) {
            return { success: false, message: 'Firebase is not enabled' };
        }

        const users = MockDB.getUsers();
        const classes = MockDB.getClasses();
        const attendance = MockDB.getAttendance();
        const events = MockDB.getEvents();
        const logs = MockDB.getAdminLogs();
        const notifications = MockDB.getNotifications();

        for (const user of users) {
            await FirebaseService.syncUser(user);
        }

        for (const cls of classes) {
            await FirebaseService.syncClass(cls);
        }

        for (const record of attendance) {
            await FirebaseService.setDoc('attendance', record.id || `ATT_${Date.now()}`, record);
        }

        for (const event of events) {
            await FirebaseService.syncEvent(event);
        }

        for (const log of logs) {
            await FirebaseService.syncLog(log);
        }

        for (const notification of notifications) {
            await FirebaseService.syncNotification(notification);
        }

        return { success: true, message: 'MockDB data seeded to Firestore' };
    }
};
