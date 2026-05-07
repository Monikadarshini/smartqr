/**
 * QR Code Service
 * Generates dynamic, time-sensitive QR codes.
 */

const QRService = {
    // Generate a secure payload containing class info and an expiry timestamp
    generatePayload(classId, lat, lng, validitySeconds = 15) {
        const timestamp = Date.now();
        const expiry = timestamp + (validitySeconds * 1000);
        
        const data = {
            classId,
            lat,
            lng,
            ts: timestamp,
            exp: expiry,
            // A simple hash to prevent manual manipulation (in a real app, use HMAC)
            signature: btoa(`${classId}-${expiry}-secretKey`)
        };

        return JSON.stringify(data);
    },

    verifyPayload(payloadStr) {
        try {
            const data = JSON.parse(payloadStr);
            const now = Date.now();

            if (!data.classId || !data.exp || !data.signature) {
                return { valid: false, message: 'Invalid QR Code Format.' };
            }

            if (now > data.exp) {
                return { valid: false, message: 'QR Code Expired. Please scan the latest code.' };
            }

            const expectedSignature = btoa(`${data.classId}-${data.exp}-secretKey`);
            if (data.signature !== expectedSignature) {
                return { valid: false, message: 'QR Code Signature Mismatch.' };
            }

            return { valid: true, data };
        } catch (e) {
            return { valid: false, message: 'Failed to read QR code.' };
        }
    }
};
