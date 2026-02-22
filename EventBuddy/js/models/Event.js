export class Event {
    constructor(data) {
        this.id = data.id || this.generateId();
        this.title = data.title || '';
        this.date = data.date || '';
        this.time = data.time || '';
        this.location = data.location || '';
        this.description = data.description || '';
        this.status = data.status || 'planned'; 
        this.tags = data.tags || [];
        this.participantIds = data.participantIds || [];
        this.createdAt = data.createdAt || new Date().toISOString();
    }

    generateId() {
        return 'event_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    toJSON() {
        return {
            id: this.id,
            title: this.title,
            date: this.date,
            time: this.time,
            location: this.location,
            description: this.description,
            status: this.status,
            tags: this.tags,
            participantIds: this.participantIds,
            createdAt: this.createdAt
        };
    }

    validate() {
        const errors = [];
        
        if (!this.title || this.title.trim() === '') {
            errors.push('Titel ist erforderlich');
        }
        
        if (!this.date) {
            errors.push('Datum ist erforderlich');
        }
        
        if (!this.time) {
            errors.push('Uhrzeit ist erforderlich');
        }
        
        if (!this.location || this.location.trim() === '') {
            errors.push('Ort ist erforderlich');
        }
        
        return errors;
    }

    addTag(tag) {
        if (!this.tags.includes(tag)) {
            this.tags.push(tag);
        }
    }

    removeTag(tag) {
        this.tags = this.tags.filter(t => t !== tag);
    }

    addParticipant(participantId) {
        if (!this.participantIds.includes(participantId)) {
            this.participantIds.push(participantId);
        }
    }

    removeParticipant(participantId) {
        this.participantIds = this.participantIds.filter(id => id !== participantId);
    }
}
