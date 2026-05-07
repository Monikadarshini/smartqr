/**
 * Mock Database using LocalStorage
 * Simulates a backend with seeded data for testing.
 * Includes admin users, events, logs, and CSV import functionality.
 */

const MockDB = {
    init() {
        if (!localStorage.getItem('users')) {
            this.seedData();
        }
        // Ensure all required tables exist
        if (!localStorage.getItem('events')) localStorage.setItem('events', JSON.stringify([]));
        if (!localStorage.getItem('adminLogs')) localStorage.setItem('adminLogs', JSON.stringify([]));
        if (!localStorage.getItem('notifications')) localStorage.setItem('notifications', JSON.stringify([]));
    },

    seedData() {
        const users = [
            // Existing users
            { id: 'student1', role: 'student', name: 'John Doe', password: 'password', deviceId: null, email: 'john@uni.edu', status: 'active', createdAt: new Date().toISOString() },
            { id: 'student2', role: 'student', name: 'Jane Smith', password: 'password', deviceId: null, email: 'jane@uni.edu', status: 'active', createdAt: new Date().toISOString() },
            { id: 'faculty1', role: 'faculty', name: 'Dr. Alan Turing', password: 'password', email: 'turing@uni.edu', status: 'active', createdAt: new Date().toISOString() },
            // Faculty from CSV
            { id: 'MAD@2301', role: 'faculty', name: 'Kokila', password: 'alikok$890', email: 'kokila@uni.edu', designation: 'Guest Faculty', qualification: 'PHD. Computer Science', status: 'active', createdAt: new Date().toISOString() },
            { id: 'ML@1002', role: 'faculty', name: 'Afshana', password: 'anahsfa$123', email: 'afshana@uni.edu', designation: 'Guest Faculty', qualification: 'PHD. Computer Science', status: 'active', createdAt: new Date().toISOString() },
            { id: 'ST#24005', role: 'faculty', name: 'Shaziya', password: 'ayizahs$456', email: 'shaziya@uni.edu', designation: 'Guest Faculty', qualification: 'PHD. Computer Science', status: 'active', createdAt: new Date().toISOString() },
            { id: 'ECD@4561', role: 'faculty', name: 'Ashwini', password: 'iniwhsa$789', email: 'ashwini@uni.edu', designation: 'Guest Faculty', qualification: 'PHD. Computer Science', status: 'active', createdAt: new Date().toISOString() },
            { id: 'PD$5678', role: 'faculty', name: 'Hemanth', password: 'thnameh$8901', email: 'hemanth@uni.edu', designation: 'Guest Faculty', qualification: 'PHD. Computer Science', status: 'active', createdAt: new Date().toISOString() },
            // Admin users
            { id: 'admin', role: 'admin', name: 'Super Admin', password: 'admin', email: 'admin@uni.edu', adminLevel: 'super-admin', status: 'active', createdAt: new Date().toISOString() },
            { id: 'admin2', role: 'admin', name: 'Admin User', password: 'admin123', email: 'admin2@uni.edu', adminLevel: 'admin', status: 'active', createdAt: new Date().toISOString() },
            { id: 'moderator1', role: 'admin', name: 'Moderator', password: 'moderate123', email: 'moderator@uni.edu', adminLevel: 'moderator', status: 'active', createdAt: new Date().toISOString() }
        ];

        const classes = [
            { id: 'CS101', name: 'Introduction to Computer Science', course: 'CS', semester: '1', section: 'A', facultyId: 'MAD@2301', lat: 37.7749, lng: -122.4194, createdAt: new Date().toISOString() },
            { id: 'MATH201', name: 'Advanced Calculus', course: 'MATH', semester: '2', section: 'B', facultyId: 'faculty1', lat: 37.7749, lng: -122.4194, createdAt: new Date().toISOString() }
        ];

        const attendance = [];

        const events = [];

        const adminLogs = [];

        const notifications = [];

        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('classes', JSON.stringify(classes));
        localStorage.setItem('attendance', JSON.stringify(attendance));
        localStorage.setItem('events', JSON.stringify(events));
        localStorage.setItem('adminLogs', JSON.stringify(adminLogs));
        localStorage.setItem('notifications', JSON.stringify(notifications));
    },

    // ==================== USER OPERATIONS ====================
    getUsers() {
        return JSON.parse(localStorage.getItem('users')) || [];
    },

    getUserById(id) {
        return this.getUsers().find(u => u.id === id) || null;
    },

    addUser(user) {
        const users = this.getUsers();
        if (users.find(u => u.id === user.id)) {
            return { success: false, message: 'User ID already exists' };
        }
        user.createdAt = new Date().toISOString();
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
        return { success: true, message: 'User added successfully' };
    },

    updateUser(updatedUser) {
        let users = this.getUsers();
        const index = users.findIndex(u => u.id === updatedUser.id);
        if (index === -1) return { success: false, message: 'User not found' };
        users[index] = { ...users[index], ...updatedUser };
        localStorage.setItem('users', JSON.stringify(users));
        return { success: true, message: 'User updated successfully' };
    },

    deleteUser(userId) {
        let users = this.getUsers();
        users = users.filter(u => u.id !== userId);
        localStorage.setItem('users', JSON.stringify(users));
        return { success: true, message: 'User deleted successfully' };
    },

    // ==================== CLASS OPERATIONS ====================
    getClasses() {
        return JSON.parse(localStorage.getItem('classes')) || [];
    },

    getClassById(id) {
        return this.getClasses().find(c => c.id === id) || null;
    },

    addClass(classData) {
        const classes = this.getClasses();
        if (classes.find(c => c.id === classData.id)) {
            return { success: false, message: 'Class ID already exists' };
        }
        classData.createdAt = new Date().toISOString();
        classes.push(classData);
        localStorage.setItem('classes', JSON.stringify(classes));
        return { success: true, message: 'Class added successfully' };
    },

    updateClass(updatedClass) {
        let classes = this.getClasses();
        const index = classes.findIndex(c => c.id === updatedClass.id);
        if (index === -1) return { success: false, message: 'Class not found' };
        classes[index] = { ...classes[index], ...updatedClass };
        localStorage.setItem('classes', JSON.stringify(classes));
        return { success: true, message: 'Class updated successfully' };
    },

    deleteClass(classId) {
        let classes = this.getClasses();
        classes = classes.filter(c => c.id !== classId);
        localStorage.setItem('classes', JSON.stringify(classes));
        return { success: true, message: 'Class deleted successfully' };
    },

    // ==================== ATTENDANCE OPERATIONS ====================
    getAttendance() {
        return JSON.parse(localStorage.getItem('attendance')) || [];
    },

    addAttendanceRecord(record) {
        const attendance = this.getAttendance();
        // Check if already marked for this class within the last 2 hours (simple dup check)
        const twoHours = 2 * 60 * 60 * 1000;
        const isDuplicate = attendance.some(a => 
            a.studentId === record.studentId && 
            a.classId === record.classId && 
            (Date.now() - new Date(a.timestamp).getTime() < twoHours)
        );

        if (isDuplicate) {
            return { success: false, message: 'Attendance already marked for this session.' };
        }

        record.id = `ATT_${Date.now()}`;
        record.timestamp = new Date().toISOString();
        attendance.push(record);
        localStorage.setItem('attendance', JSON.stringify(attendance));
        return { success: true, message: 'Attendance marked successfully!' };
    },

    // ==================== EVENT OPERATIONS ====================
    getEvents() {
        return JSON.parse(localStorage.getItem('events')) || [];
    },

    getEventById(id) {
        return this.getEvents().find(e => e.id === id) || null;
    },

    addEvent(event) {
        const events = this.getEvents();
        event.id = `EVT_${Date.now()}`;
        event.createdAt = new Date().toISOString();
        event.registrations = event.registrations || [];
        events.push(event);
        localStorage.setItem('events', JSON.stringify(events));
        return { success: true, message: 'Event created successfully', eventId: event.id };
    },

    updateEvent(updatedEvent) {
        let events = this.getEvents();
        const index = events.findIndex(e => e.id === updatedEvent.id);
        if (index === -1) return { success: false, message: 'Event not found' };
        events[index] = { ...events[index], ...updatedEvent };
        localStorage.setItem('events', JSON.stringify(events));
        return { success: true, message: 'Event updated successfully' };
    },

    deleteEvent(eventId) {
        let events = this.getEvents();
        events = events.filter(e => e.id !== eventId);
        localStorage.setItem('events', JSON.stringify(events));
        return { success: true, message: 'Event deleted successfully' };
    },

    registerForEvent(eventId, userId) {
        let events = this.getEvents();
        const event = events.find(e => e.id === eventId);
        if (!event) return { success: false, message: 'Event not found' };
        
        // Check if already registered
        if (event.registrations.some(r => r.userId === userId)) {
            return { success: false, message: 'Already registered for this event' };
        }
        
        // Check capacity
        if (event.capacity && event.registrations.length >= event.capacity) {
            return { success: false, message: 'Event is at full capacity' };
        }
        
        event.registrations.push({ userId, registeredAt: new Date().toISOString() });
        localStorage.setItem('events', JSON.stringify(events));
        return { success: true, message: 'Registered for event successfully' };
    },

    unregisterFromEvent(eventId, userId) {
        let events = this.getEvents();
        const event = events.find(e => e.id === eventId);
        if (!event) return { success: false, message: 'Event not found' };
        
        event.registrations = event.registrations.filter(r => r.userId !== userId);
        localStorage.setItem('events', JSON.stringify(events));
        return { success: true, message: 'Unregistered from event successfully' };
    },

    // ==================== ADMIN LOG OPERATIONS ====================
    getAdminLogs() {
        return JSON.parse(localStorage.getItem('adminLogs')) || [];
    },

    logAdminAction(adminId, action, targetType, targetId, details = {}) {
        const logs = this.getAdminLogs();
        logs.push({
            id: `LOG_${Date.now()}`,
            adminId,
            action,
            targetType,
            targetId,
            details,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('adminLogs', JSON.stringify(logs));
    },

    // ==================== NOTIFICATION OPERATIONS ====================
    getNotifications() {
        return JSON.parse(localStorage.getItem('notifications')) || [];
    },

    addNotification(userId, type, message, relatedEventId = null) {
        const notifications = this.getNotifications();
        notifications.push({
            id: `NOTIF_${Date.now()}`,
            userId,
            type,
            message,
            relatedEventId,
            timestamp: new Date().toISOString(),
            read: false
        });
        localStorage.setItem('notifications', JSON.stringify(notifications));
    },

    markNotificationAsRead(notificationId) {
        let notifications = this.getNotifications();
        const notif = notifications.find(n => n.id === notificationId);
        if (notif) {
            notif.read = true;
            localStorage.setItem('notifications', JSON.stringify(notifications));
        }
    }
};

// Initialize DB on script load
MockDB.init();
