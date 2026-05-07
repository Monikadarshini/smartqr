/**
 * Simulated Email/Notification Service
 */

const EmailService = {
    sendNotification(studentId, subject, message) {
        // In a real application, this would call a backend endpoint
        // which would use SendGrid, AWS SES, or similar to send an actual email.
        
        console.log(`[Email Service] Sending to ${studentId}: ${subject}`);
        console.log(`[Email Service] Message: ${message}`);

        // We can simulate an in-app toast notification to show it worked
        this.showToastNotification(subject, message);
    },

    sendAttendanceConfirmation(student, classInfo) {
        const dateStr = new Date().toLocaleString();
        this.sendNotification(
            student.id,
            `Attendance Confirmed: ${classInfo.name}`,
            `Hi ${student.name},\nYour attendance for ${classInfo.name} was successfully recorded on ${dateStr}.\n\nDevice: ${student.deviceId}`
        );
    },

    sendLowAttendanceAlert(student, classInfo, percentage) {
        this.sendNotification(
            student.id,
            `⚠️ Low Attendance Alert: ${classInfo.name}`,
            `Hi ${student.name},\nYour attendance for ${classInfo.name} has fallen to ${percentage}%. Please ensure you meet the minimum requirement.`
        );
    },

    sendEventRegistrationConfirmation(user, event) {
        this.sendNotification(
            user.id,
            `Registration Confirmed: ${event.title}`,
            `Hi ${user.name},\n\nYou have successfully registered for the event "${event.title}".\n\nDate: ${event.date}\nTime: ${event.time}\nLocation: ${event.location || 'TBD'}\n\nWe look forward to seeing you!`
        );
    },

    sendEventCancellation(user, event) {
        this.sendNotification(
            user.id,
            `Event Cancelled: ${event.title}`,
            `Hi ${user.name},\n\nWe regret to inform you that the event "${event.title}" scheduled for ${event.date} has been cancelled.`
        );
    },

    sendEventReminder(user, event) {
        this.sendNotification(
            user.id,
            `Reminder: ${event.title} is coming up!`,
            `Hi ${user.name},\n\nThis is a friendly reminder that you are registered for "${event.title}" happening on ${event.date} at ${event.time}.\n\nLocation: ${event.location || 'TBD'}`
        );
    },

    showToastNotification(title, message) {
        // Create a simple toast if the DOM is ready
        if (document.body) {
            const toast = document.createElement('div');
            toast.className = 'glass-panel animate-fade-in';
            toast.style.position = 'fixed';
            toast.style.bottom = '20px';
            toast.style.right = '20px';
            toast.style.padding = '15px 20px';
            toast.style.zIndex = '9999';
            toast.style.maxWidth = '300px';
            toast.style.borderLeft = '4px solid var(--accent-color)';
            
            toast.innerHTML = `
                <h4 style="margin: 0 0 5px 0; font-size: 14px;">📧 ${title}</h4>
                <p style="margin: 0; font-size: 12px; color: var(--text-secondary);">${message}</p>
            `;

            document.body.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.5s ease';
                setTimeout(() => toast.remove(), 500);
            }, 5000);
        }
    }
};
