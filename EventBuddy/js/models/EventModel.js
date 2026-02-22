import { Event } from './Event.js';
import { Participant } from './Participant.js';
import { Tag } from './Tag.js';


/*Main Klasse die die Daten managed*/
export class EventModel extends EventTarget {
    constructor() {
        super();
        this.events = [];
        this.participants = [];
        this.tags = [];
        this.filters = {
            status: ['planned', 'completed'],
            participant: null,
            tags: []
        };
        
        this.loadInitialData();
    }

    /*Initiale Daten aus dem localStorage laden*/
    loadInitialData() {
        const savedData = localStorage.getItem('eventBuddyData');
        
        if (savedData) {
            try {
                const data = JSON.parse(savedData);
                this.events = data.events.map(e => new Event(e));
                this.participants = data.participants.map(p => new Participant(p));
                this.tags = data.tags.map(t => new Tag(t));
            } catch (error) {
                console.error('Error loading data:', error);
                this.createSampleData();
            }
        } else {
            this.createSampleData();
        }
        
        this.notifyChange('dataLoaded');
    }

    
    createSampleData() {
        // Teilnehmer erstellen
        this.participants = [
            new Participant({ name: 'Max Mustermann', email: 'max@example.com' }),
            new Participant({ name: 'Anna Schmidt', email: 'anna@example.com' }),
            new Participant({ name: 'Peter Weber', email: 'peter@example.com' }),
            new Participant({ name: 'Lisa Müller', email: 'lisa@example.com' }),
            new Participant({ name: 'Tom Fischer', email: 'tom@example.com' })
        ];

        // Tags erstellen
        this.tags = [
            new Tag({ name: 'Party' }),
            new Tag({ name: 'Workshop' }),
            new Tag({ name: 'Sport' }),
            new Tag({ name: 'Musik' }),
            new Tag({ name: 'Business' })
        ];

        // Events erstellen
        this.events = [
            new Event({
                title: 'Sommerfest 2026',
                date: '2026-07-15',
                time: '18:00',
                location: 'Stadtpark Wien',
                description: 'Unser jährliches Sommerfest mit Grillen und Musik.',
                status: 'planned',
                tags: ['Party', 'Musik'],
                participantIds: [this.participants[0].id, this.participants[1].id, this.participants[2].id]
            }),
            new Event({
                title: 'JavaScript Workshop',
                date: '2026-03-20',
                time: '14:00',
                location: 'TU Wien, HS 1',
                description: 'Workshop zu modernen JavaScript-Technologien und Web Components.',
                status: 'planned',
                tags: ['Workshop', 'Business'],
                participantIds: [this.participants[0].id, this.participants[3].id]
            }),
            new Event({
                title: 'Fußballturnier',
                date: '2026-02-10',
                time: '10:00',
                location: 'Sportplatz Prater',
                description: 'Vereinsinternes Fußballturnier.',
                status: 'completed',
                tags: ['Sport'],
                participantIds: [this.participants[1].id, this.participants[2].id, this.participants[4].id]
            })
        ];

        this.saveData();
    }

    /*Daten nach localStorage speichern*/
    saveData() {
        const data = {
            events: this.events.map(e => e.toJSON()),
            participants: this.participants.map(p => p.toJSON()),
            tags: this.tags.map(t => t.toJSON())
        };
        localStorage.setItem('eventBuddyData', JSON.stringify(data));
    }


    notifyChange(changeType, data = null) {
        this.dispatchEvent(new CustomEvent(changeType, { detail: data }));
    }

    // -----------------------------------------------------------------------

    /*Alle Events bekommen*/
    getEvents(filtered = false) {
        if (!filtered) {
            return this.events;
        }
        //filtern
        return this.events.filter(event => {
           
            if (!this.filters.status.includes(event.status)) {
                return false;
            }

            
            if (this.filters.participant && !event.participantIds.includes(this.filters.participant)) {
                return false;
            }

            
            if (this.filters.tags.length > 0) {
                const hasMatchingTag = this.filters.tags.some(tag => event.tags.includes(tag));
                if (!hasMatchingTag) {
                    return false;
                }
            }

            return true;
        });
    }

    
    getEventById(id) {
        return this.events.find(e => e.id === id);
    }

    //neues Event
    addEvent(eventData) {
        const event = new Event(eventData);
        const errors = event.validate();
        
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        this.events.push(event);
        this.saveData();
        this.notifyChange('eventAdded', event);
        return event;
    }

    //Updaten
    updateEvent(id, eventData) {
        const index = this.events.findIndex(e => e.id === id);
        if (index === -1) {
            throw new Error('Event nicht gefunden');
        }

        const event = new Event({ ...eventData, id });
        const errors = event.validate();
        
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        this.events[index] = event;
        this.saveData();
        this.notifyChange('eventUpdated', event);
        return event;
    }

    //löschen
    deleteEvent(id) {
        const index = this.events.findIndex(e => e.id === id);
        if (index === -1) {
            throw new Error('Event nicht gefunden');
        }

        const event = this.events[index];
        this.events.splice(index, 1);
        this.saveData();
        this.notifyChange('eventDeleted', event);
    }

    // -------------------------------------------------

    //Teilnehmer bekommen
    getParticipants() {
        return this.participants;
    }

    //per ID
    getParticipantById(id) {
        return this.participants.find(p => p.id === id);
    }

    //Spezifisches Event
    getEventParticipants(eventId) {
        const event = this.getEventById(eventId);
        if (!event) return [];
        
        return event.participantIds
            .map(id => this.getParticipantById(id))
            .filter(p => p !== undefined);
    }

    // -------------------------------------------------------------

    //Tags
    getTags() {
        return this.tags;
    }

    //Tag mit Namen 
    getTagByName(name) {
        return this.tags.find(t => t.name === name);
    }

    //neues Tag
    addTag(tagData) {
        const tag = new Tag(tagData);
        const errors = tag.validate();
        
        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        // Check if tag already exists
        if (this.getTagByName(tag.name)) {
            throw new Error('Tag existiert bereits');
        }

        this.tags.push(tag);
        this.saveData();
        this.notifyChange('tagAdded', tag);
        return tag;
    }

    //Tag updaten
    updateTag(id, newName) {
        const tag = this.tags.find(t => t.id === id);
        if (!tag) {
            throw new Error('Tag nicht gefunden');
        }

        const oldName = tag.name;
        tag.name = newName;

        // Update tag name in all events
        this.events.forEach(event => {
            event.tags = event.tags.map(t => t === oldName ? newName : t);
        });

        this.saveData();
        this.notifyChange('tagUpdated', { oldName, newName });
    }

    //löschen
    deleteTag(id) {
        const tag = this.tags.find(t => t.id === id);
        if (!tag) {
            throw new Error('Tag nicht gefunden');
        }

        // Check if tag is used in any events
        const usedInEvents = this.events.some(event => event.tags.includes(tag.name));
        if (usedInEvents) {
            throw new Error('Tag wird noch in Events verwendet und kann nicht gelöscht werden');
        }

        const index = this.tags.findIndex(t => t.id === id);
        this.tags.splice(index, 1);
        this.saveData();
        this.notifyChange('tagDeleted', tag);
    }

    //Eventanzahl für ein Tag
    getTagEventCount(tagName) {
        return this.events.filter(event => event.tags.includes(tagName)).length;
    }

    // --------------------------------------------------------------------------------------

    //Status filter
    setStatusFilter(statuses) {
        this.filters.status = statuses;
        this.notifyChange('filtersChanged');
    }

    //Teilnehmer filter
    setParticipantFilter(participantId) {
        this.filters.participant = participantId;
        this.notifyChange('filtersChanged');
    }

    //Tag filter
    setTagFilter(tags) {
        this.filters.tags = tags;
        this.notifyChange('filtersChanged');
    }

    //alle Filter resetten
    resetFilters() {
        this.filters = {
            status: ['planned', 'completed'],
            participant: null,
            tags: []
        };
        this.notifyChange('filtersChanged');
    }

    //aktuelle Filter
    getFilters() {
        return { ...this.filters };
    }
}
