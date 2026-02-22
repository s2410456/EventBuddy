//Teilnehmer Klasse die einen Teilnehmer im System repräsentiert
export class Participant {
    constructor(data) {
        this.id = data.id || this.generateId();
        this.name = data.name || '';
        this.email = data.email || '';
        this.avatar = data.avatar || null;
        this.initials = data.initials || this.generateInitials(data.name);
    }

    generateId() {
        return 'participant_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateInitials(name) {
        if (!name) return '??';
        const parts = name.trim().split(' ');
        if (parts.length === 1) {
            return parts[0].substring(0, 2).toUpperCase();
        }
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            avatar: this.avatar,
            initials: this.initials
        };
    }

    validate() {
        const errors = [];
        
        if (!this.name || this.name.trim() === '') {
            errors.push('Name ist erforderlich');
        }
        
        if (!this.email || this.email.trim() === '') {
            errors.push('E-Mail ist erforderlich');
        } else if (!this.isValidEmail(this.email)) {
            errors.push('Ungültige E-Mail-Adresse');
        }
        
        return errors;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}
