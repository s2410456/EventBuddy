//Repräsentiert einen Tag
export class Tag {
    constructor(data) {
        this.id = data.id || this.generateId();
        this.name = data.name || '';
        this.color = data.color || this.generateColor();
    }

    generateId() {
        return 'tag_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    generateColor() {
        const colors = [
            '#E85D35', '#10B981', '#3B82F6', '#8B5CF6', 
            '#F59E0B', '#EC4899', '#14B8A6', '#6366F1'
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    toJSON() {
        return {
            id: this.id,
            name: this.name,
            color: this.color
        };
    }

    validate() {
        const errors = [];
        
        if (!this.name || this.name.trim() === '') {
            errors.push('Tag-Name ist erforderlich');
        }
        
        return errors;
    }
}
