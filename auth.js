/**
 * Authentication and Routing Service
 */

const Auth = {
    async login(username, password, role) {
        const useFirebase = window.FirebaseService && FirebaseService.isEnabled();
        let user = null;

        // Use Firebase auth if configured
        if (useFirebase) {
            try {
                const userDoc = await FirebaseService.getUserDocByIdOrEmail(username);
                let authEmail = username;

                if (userDoc && userDoc.email) {
                    authEmail = userDoc.email;
                } else if (!username.includes('@')) {
                    return { success: false, message: 'User profile not found in Firebase. Please use your registered email.' };
                }

                const authResult = await FirebaseService.signInWithPassword(authEmail, password);
                user = userDoc;

                if (!user) {
                    user = await FirebaseService.getUserDocByIdOrEmail(authResult.user.email);
                }

                if (!user) {
                    return { success: false, message: 'No user profile found for this Firebase account.' };
                }
            } catch (error) {
                return { success: false, message: error.message || 'Firebase login failed.' };
            }
        } else {
            const dbUser = await DataService.getUserById(username);
            if (!dbUser) {
                return { success: false, message: 'User not found.' };
            }
            if (dbUser.password !== password) {
                return { success: false, message: 'Invalid password.' };
            }
            user = { ...dbUser };
        }

        if (!user) {
            return { success: false, message: 'Login failed. Please try again.' };
        }

        if (user.role !== role) {
            return { success: false, message: 'Role mismatch for this user.' };
        }

        if (user.status !== 'active') {
            return { success: false, message: 'This account is inactive. Contact administrator.' };
        }

        if (role === 'student') {
            const currentDeviceId = FingerprintService.getDeviceId();
            if (!currentDeviceId) {
                return { success: false, message: 'Could not generate device fingerprint. Try again.' };
            }

            if (user.deviceId && user.deviceId !== currentDeviceId) {
                return { success: false, message: 'Security Alert: This account is bound to another device.' };
            }

            if (!user.deviceId) {
                user.deviceId = currentDeviceId;
                await DataService.updateUser({ ...user, deviceId: currentDeviceId });
                localStorage.setItem('device_' + username, currentDeviceId);
            }
        }

        sessionStorage.setItem('currentUser', JSON.stringify(user));
        return { success: true, user };
    },

    async logout() {
        if (window.FirebaseService && FirebaseService.isEnabled()) {
            await FirebaseService.signOut().catch(err => console.warn('Firebase signOut failed:', err));
        }
        sessionStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    },

    getCurrentUser() {
        const userStr = sessionStorage.getItem('currentUser');
        return userStr ? JSON.parse(userStr) : null;
    },

    requireRole(role) {
        const user = this.getCurrentUser();
        if (!user || user.role !== role) {
            window.location.href = 'index.html';
        }
        return user;
    }
};

// Handle Login Form Submission
document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const alertBox = document.getElementById('alertBox');
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const role = document.getElementById('roleInput').value;

            if (role === 'student' && !FingerprintService.getDeviceId()) {
                await FingerprintService.init();
            }

            const result = await Auth.login(username, password, role);

            if (result.success) {
                alertBox.className = 'alert alert-success';
                alertBox.textContent = 'Login successful! Redirecting...';
                alertBox.style.display = 'block';
                
                setTimeout(() => {
                    if (role === 'faculty') {
                        window.location.href = 'faculty-dashboard.html';
                    } else if (role === 'admin') {
                        window.location.href = 'admin-dashboard.html';
                    } else {
                        window.location.href = 'student-dashboard.html';
                    }
                }, 1000);
            } else {
                alertBox.className = 'alert alert-error';
                alertBox.textContent = result.message;
                alertBox.style.display = 'block';
            }
        });
    }
});
