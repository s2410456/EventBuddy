
export class EventController {
    constructor(model) {
        this.model = model;
    }

    // -----------------------------------------------------------------

    /*Neues Event erstellen*/
    createEvent(eventData) {
        try {
            return this.model.addEvent(eventData);
        } catch (error) {
            throw error;
        }
    }

    /*Event updaten erstellen*/
    updateEvent(id, eventData) {
        try {
            return this.model.updateEvent(id, eventData);
        } catch (error) {
            throw error;
        }
    }

    /*Event löschen*/
    async deleteEvent(id) {
        try {
            this.model.deleteEvent(id);
            return true;
        } catch (error) {
            throw error;
        }
    }

    /*alle Events bekommen*/
    getEvents() {
        return this.model.getEvents(true);
    }

    /*Events per ID bekommen*/
    getEvent(id) {
        return this.model.getEventById(id);
    }

    /*Teilnehmer bekommen*/
    getEventParticipants(eventId) {
        return this.model.getEventParticipants(eventId);
    }

    // -----------------------------------------------------------------

    /*Alle Teilnehmer bekomme*/
    getParticipants() {
        return this.model.getParticipants();
    }

    /*Teilnehmer per ID bekommen*/
    getParticipant(id) {
        return this.model.getParticipantById(id);
    }

    // -----------------------------------------------------------------

    /*Alle Tags bekommen*/
    getTags() {
        return this.model.getTags();
    }

    /*neues Tag erstellen*/
    createTag(tagName) {
        try {
            return this.model.addTag({ name: tagName });
        } catch (error) {
            throw error;
        }
    }

    /*Tag updaten*/
    updateTag(id, newName) {
        try {
            return this.model.updateTag(id, newName);
        } catch (error) {
            throw error;
        }
    }

    /*Tag löschen*/
    async deleteTag(id) {
        try {
            this.model.deleteTag(id);
            return true;
        } catch (error) {
            throw error;
        }
    }

    /*Eventanzahl für bestimmte Tags anzeigen*/
    getTagEventCount(tagName) {
        return this.model.getTagEventCount(tagName);
    }

    // -----------------------------------------------------------------

    /*Filter anwenden*/
    filterByStatus(statuses) {
        this.model.setStatusFilter(statuses);
    }

    /*Teilnehmer-Filter anwenden*/
    filterByParticipant(participantId) {
        this.model.setParticipantFilter(participantId);
    }

    /*Tag Filter anwenden*/
    filterByTags(tags) {
        this.model.setTagFilter(tags);
    }

    /*Alle Filter resetten*/
    
    resetFilters() {
        this.model.resetFilters();
    }

    /*aktuelle Filter*/
    getFilters() {
        return this.model.getFilters();
    }

    // -----------------------------------------------------------------

    /*Eventdaten validieren*/
    validateEvent(eventData) {
        const errors = [];
        
        if (!eventData.title || eventData.title.trim() === '') {
            errors.push('Titel ist erforderlich');
        }
        
        if (!eventData.date) {
            errors.push('Datum ist erforderlich');
        }
        
        if (!eventData.time) {
            errors.push('Uhrzeit ist erforderlich');
        }
        
        if (!eventData.location || eventData.location.trim() === '') {
            errors.push('Ort ist erforderlich');
        }
        
        return errors;
    }

    /*Datum formattieren*/
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('de-DE', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    /*Zeitpunkt formatieren*/
    formatTime(timeString) {
        return timeString;
    }
}
