/**
 * Device Fingerprinting Service
 * Generates a unique ID based on the browser and device characteristics.
 * Helps prevent buddy punching (multiple scans from same device).
 */

const FingerprintService = {
    visitorId: null,

    async init() {
        try {
            // Initialize the agent at application startup.
            const fpPromise = window.FingerprintJS.load();
            const fp = await fpPromise;
            const result = await fp.get();
            this.visitorId = result.visitorId;
            console.log("Device Fingerprint generated:", this.visitorId);
            return this.visitorId;
        } catch (error) {
            console.error("Failed to generate fingerprint", error);
            // Fallback for demo if library fails to load
            this.visitorId = 'fallback-device-id-' + Math.random().toString(36).substring(7);
            return this.visitorId;
        }
    },

    getDeviceId() {
        return this.visitorId;
    }
};

// Initialize immediately
document.addEventListener('DOMContentLoaded', () => {
    if(window.FingerprintJS) {
        FingerprintService.init();
    }
});
