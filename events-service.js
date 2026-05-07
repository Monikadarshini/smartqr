/**
 * Events Service
 * Handles event management, registration, and notifications
 */

const EventsService = {
    /**
     * Get all events with optional filtering
     */
    async getEvents(filters = {}) {
        let events = await DataService.getEvents(filters);

        if (filters.type) {
            events = events.filter(e => e.type === filters.type);
        }
        if (filters.startDate) {
            events = events.filter(e => new Date(e.date) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            events = events.filter(e => new Date(e.date) <= new Date(filters.endDate));
        }
        if (filters.organizerId) {
            events = events.filter(e => e.organizerId === filters.organizerId);
        }

        events.sort((a, b) => new Date(a.date) - new Date(b.date));
        return events;
    },

    /**
     * Get upcoming events (future events)
     */
    async getUpcomingEvents(limit = 10) {
        const events = await this.getEvents();
        const now = new Date();
        return events.filter(e => new Date(e.date) > now).slice(0, limit);
    },

    /**
     * Get event by ID
     */
    async getEventById(eventId) {
        return await DataService.getEventById(eventId);
    },

    /**
     * Create event (admin/faculty only)
     */
    async createEvent(eventData) {
        const user = Auth.getCurrentUser();
        if (!user || (user.role !== 'admin' && user.role !== 'faculty')) {
            return { success: false, message: 'Only admin and faculty can create events' };
        }

        if (!eventData.title || !eventData.date || !eventData.time) {
            return { success: false, message: 'Missing required fields: title, date, time' };
        }

        eventData.organizerId = user.id;
        eventData.organizer = user.name;

        const result = await DataService.addEvent(eventData);
        if (result.success) {
            await this._notifyUsersOfNewEvent(result.eventId, eventData);
        }
        return result;
    },

    /**
     * Update event (creator or admin only)
     */
    async updateEvent(eventId, updates) {
        const user = Auth.getCurrentUser();
        const event = await this.getEventById(eventId);

        if (!event) return { success: false, message: 'Event not found' };

        const isCreator = event.organizerId === user.id;
        const isAdmin = user.role === 'admin';
        if (!isCreator && !isAdmin) {
            return { success: false, message: 'Only event creator or admin can update' };
        }

        const result = await DataService.updateEvent({ ...event, ...updates });
        return result;
    },

    /**
     * Delete event (creator or admin only)
     */
    async deleteEvent(eventId) {
        const user = Auth.getCurrentUser();
        const event = await this.getEventById(eventId);

        if (!event) return { success: false, message: 'Event not found' };

        const isCreator = event.organizerId === user.id;
        const isAdmin = user.role === 'admin';
        if (!isCreator && !isAdmin) {
            return { success: false, message: 'Only event creator or admin can delete' };
        }

        if (event.registrations && event.registrations.length > 0) {
            for (const reg of event.registrations) {
                const registeredUser = await DataService.getUserById(reg.userId);
                if (registeredUser && EmailService && EmailService.sendEventCancellation) {
                    EmailService.sendEventCancellation(registeredUser, event);
                }
            }
        }

        const result = await DataService.deleteEvent(eventId);
        return result;
    },

    /**
     * Register for event
     */
    async registerForEvent(eventId, userId = null) {
        const user = Auth.getCurrentUser();
        const targetUserId = userId || user?.id;

        if (!user) return { success: false, message: 'Must be logged in to register' };

        const result = await DataService.registerForEvent(eventId, targetUserId);
        if (result.success) {
            const event = await DataService.getEventById(eventId);
            const registeredUser = await DataService.getUserById(targetUserId);
            if (EmailService && EmailService.sendEventRegistrationConfirmation) {
                EmailService.sendEventRegistrationConfirmation(registeredUser, event);
            }
        }
        return result;
    },

    /**
     * Unregister from event
     */
    async unregisterFromEvent(eventId, userId = null) {
        const user = Auth.getCurrentUser();
        const targetUserId = userId || user?.id;

        if (!user) return { success: false, message: 'Must be logged in' };

        const result = await DataService.unregisterFromEvent(eventId, targetUserId);
        return result;
    },

    /**
     * Get user's registered events
     */
    async getUserRegistrations(userId = null) {
        const user = Auth.getCurrentUser();
        const targetUserId = userId || user?.id;
        const events = await DataService.getEvents();
        return events.filter(e => (e.registrations || []).some(r => r.userId === targetUserId));
    },

    /**
     * Check if user is registered for event
     */
    async isUserRegistered(eventId, userId = null) {
        const user = Auth.getCurrentUser();
        const targetUserId = userId || user?.id;
        const event = await this.getEventById(eventId);
        if (!event) return false;
        return (event.registrations || []).some(r => r.userId === targetUserId);
    },

    /**
     * Get event registrations with user details
     */
    async getEventRegistrations(eventId) {
        const event = await this.getEventById(eventId);
        if (!event) return [];

        return Promise.all((event.registrations || []).map(async reg => ({
            ...reg,
            user: await DataService.getUserById(reg.userId)
        })));
    },

    /**
     * Get event by type
     */
    async getEventsByType(type) {
        return await this.getEvents({ type });
    },

    /**
     * Get faculty's events
     */
    async getFacultyEvents(facultyId) {
        return await this.getEvents({ organizerId: facultyId });
    },

    /**
     * Get event stats
     */
    async getEventStats() {
        const events = await DataService.getEvents();
        const now = new Date();

        return {
            total: events.length,
            upcoming: events.filter(e => new Date(e.date) > now).length,
            past: events.filter(e => new Date(e.date) <= now).length,
            byType: {
                lecture: events.filter(e => e.type === 'lecture').length,
                seminar: events.filter(e => e.type === 'seminar').length,
                exam: events.filter(e => e.type === 'exam').length,
                holiday: events.filter(e => e.type === 'holiday').length,
                'special-event': events.filter(e => e.type === 'special-event').length
            },
            totalRegistrations: events.reduce((sum, e) => sum + ((e.registrations?.length) || 0), 0)
        };
    },

    /**
     * Format event for display
     */
    async formatEventForDisplay(event) {
        const organizer = await DataService.getUserById(event.organizerId);
        return {
            ...event,
            dateTime: `${event.date} ${event.time}`,
            capacity: event.capacity ? `${(event.registrations || []).length}/${event.capacity}` : `${(event.registrations || []).length} registered`,
            registrationStatus: (event.registrations || []).length >= (event.capacity || Infinity) ? 'Full' : 'Open',
            organizer
        };
    },

    /**
     * PRIVATE HELPER METHODS
     */

    async _notifyUsersOfNewEvent(eventId, eventData) {
        const users = await DataService.getUsers();
        const promises = users.filter(user => user.role !== 'admin' || user.adminLevel !== 'super-admin').map(user => {
            return DataService.addNotification(
                user.id,
                'event_created',
                `New ${eventData.type}: "${eventData.title}" scheduled for ${eventData.date}`,
                eventId
            );
        });
        await Promise.all(promises);
    },

    _sendEventEmails(event, type) {
        const users = MockDB.getUsers();
        const organizer = MockDB.getUserById(event.organizerId);

        users.forEach(user => {
            if (user.role !== 'admin' && user.email) {
                const emailBody = `
New Event: ${event.title}
Type: ${event.type}
Date: ${event.date} ${event.time}
Location: ${event.location || 'TBD'}
Description: ${event.description || 'No description'}
${event.attachments ? `Attachments: ${event.attachments}` : ''}
                `;

                // This would call EmailService if available
                // EmailService.sendEventNotification(user.email, event, emailBody);
            }
        });
    }
};
