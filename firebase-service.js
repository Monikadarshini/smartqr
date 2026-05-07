/*
 * Firebase Service Wrapper
 *
 * Replace the config values with your Firebase project settings.
 * After populating the config, the app will sync users, classes,
 * events, attendance, logs, and notifications to Firestore.
 */

const FirebaseService = {
    enabled: false,
    app: null,
    auth: null,
    db: null,

    config: {
        apiKey: "AIzaSyC8qwHsNNUjUi9EiePpan-cPpEdxXWnoUE",
        authDomain: "smart-qr-attendence-tracker.firebaseapp.com",
        projectId: "smart-qr-attendence-tracker",
        storageBucket: "smart-qr-attendence-tracker.firebasestorage.app",
        messagingSenderId: "497001849979",
        appId: "1:497001849979:web:a23ff5fff5814c1b982ede"
    },

    init() {
        try {
            const hasPlaceholder = Object.values(this.config).some(value => value.startsWith('YOUR_'));
            if (hasPlaceholder) {
                console.warn('[FirebaseService] Firebase config is not configured. Using local mock database.');
                return false;
            }

            if (!window.firebase) {
                console.warn('[FirebaseService] Firebase libraries are not loaded.');
                return false;
            }

            if (!firebase.apps.length) {
                this.app = firebase.initializeApp(this.config);
            } else {
                this.app = firebase.app();
            }

            this.auth = firebase.auth();
            this.db = firebase.firestore();
            this.enabled = true;
            console.log('[FirebaseService] Firebase initialized successfully.');
            return true;
        } catch (error) {
            console.warn('[FirebaseService] Initialization failed:', error);
            return false;
        }
    },

    isEnabled() {
        return this.enabled;
    },

    async signInWithPassword(email, password) {
        if (!this.enabled) throw new Error('Firebase is not enabled');
        return await this.auth.signInWithEmailAndPassword(email, password);
    },

    async signOut() {
        if (!this.enabled) return;
        return await this.auth.signOut();
    },

    getCurrentAuthUser() {
        if (!this.enabled) return null;
        return this.auth.currentUser;
    },

    async getUserDocByIdOrEmail(identifier) {
        if (!this.enabled) return null;
        const usersRef = this.db.collection('users');
        let snapshot = await usersRef.where('id', '==', identifier).get();
        if (!snapshot.empty) {
            const doc = snapshot.docs[0];
            return { id: doc.id, ...doc.data() };
        }

        if (identifier.includes('@')) {
            snapshot = await usersRef.where('email', '==', identifier).get();
            if (!snapshot.empty) {
                const doc = snapshot.docs[0];
                return { id: doc.id, ...doc.data() };
            }
        }

        return null;
    },

    async getDoc(collection, id) {
        if (!this.enabled) return null;
        const doc = await this.db.collection(collection).doc(id).get();
        return doc.exists ? { id: doc.id, ...doc.data() } : null;
    },

    async getCollection(collection) {
        if (!this.enabled) return [];
        const snapshot = await this.db.collection(collection).get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async queryCollection(collection, field, op, value) {
        if (!this.enabled) return [];
        const snapshot = await this.db.collection(collection).where(field, op, value).get();
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async setDoc(collection, id, data) {
        if (!this.enabled) return false;
        await this.db.collection(collection).doc(id).set(data, { merge: true });
        return true;
    },

    async addDoc(collection, data) {
        if (!this.enabled) return null;
        const ref = await this.db.collection(collection).add(data);
        return ref.id;
    },

    async deleteDoc(collection, id) {
        if (!this.enabled) return false;
        await this.db.collection(collection).doc(id).delete();
        return true;
    },

    async logAnalytics(record) {
        if (!this.enabled) return false;
        await this.db.collection('analytics').add({ ...record, createdAt: new Date().toISOString() });
        return true;
    },

    async syncUser(user) {
        if (!this.enabled) return false;
        return await this.setDoc('users', user.id, user);
    },

    async syncClass(cls) {
        if (!this.enabled) return false;
        return await this.setDoc('classes', cls.id, cls);
    },

    async syncEvent(event) {
        if (!this.enabled) return false;
        return await this.setDoc('events', event.id, event);
    },

    async syncAttendance(record) {
        if (!this.enabled) return false;
        const attendanceId = record.id || `attendance_${Date.now()}`;
        return await this.setDoc('attendance', attendanceId, record);
    },

    async syncLog(log) {
        if (!this.enabled) return false;
        return await this.addDoc('adminLogs', log);
    },

    async syncNotification(notification) {
        if (!this.enabled) return false;
        return await this.addDoc('notifications', notification);
    },

    async seedFirestoreFromMockDb() {
        if (!this.enabled) return { success: false, message: 'Firebase is not enabled' };

        const users = MockDB.getUsers();
        const classes = MockDB.getClasses();
        const attendance = MockDB.getAttendance();
        const events = MockDB.getEvents();
        const logs = MockDB.getAdminLogs();
        const notifications = MockDB.getNotifications();

        for (const user of users) {
            await this.syncUser(user);
        }

        for (const cls of classes) {
            await this.syncClass(cls);
        }

        for (const record of attendance) {
            await this.syncAttendance(record);
        }

        for (const event of events) {
            await this.syncEvent(event);
        }

        for (const log of logs) {
            await this.syncLog(log);
        }

        for (const notification of notifications) {
            await this.syncNotification(notification);
        }

        return { success: true, message: 'MockDB data seeded to Firestore' };
    }
};

FirebaseService.init();
