//Stellt Listen von Events als Cards dar
export class EventList extends HTMLElement {
    constructor() {
        super();
        this.controller = null;
        this.model = null;
    }

    connectedCallback() {
        this.render();
    }

    setController(controller) {
        this.controller = controller;
    }

    setModel(model) {
        this.model = model;
        
        // Listener für Änderungen
        this.model.addEventListener('eventAdded', () => this.render());
        this.model.addEventListener('eventUpdated', () => this.render());
        this.model.addEventListener('eventDeleted', () => this.render());
        this.model.addEventListener('filtersChanged', () => this.render());
        this.model.addEventListener('dataLoaded', () => this.render());
    }

    render() {
        if (!this.controller) return;

        const events = this.controller.getEvents();
        
        if (events.length === 0) {
            this.innerHTML = `
                <div class="event-list__empty">
                    <div class="event-list__empty-icon">📅</div>
                    <div class="event-list__empty-text">Keine Events gefunden</div>
                </div>
            `;
            return;
        }

        this.innerHTML = `
            <div class="event-list">
                ${events.map(event => this.renderEventCard(event)).join('')}
            </div>
        `;

        this.attachEventListeners();
    }

    renderEventCard(event) {
        const participants = this.controller.getEventParticipants(event.id);
        const date = this.controller.formatDate(event.date);
        
        return `
            <div class="event-card" data-event-id="${event.id}">
                <div class="event-card__header">
                    <div>
                        <h3 class="event-card__title">${this.escapeHtml(event.title)}</h3>
                    </div>
                    <span class="event-card__status event-card__status--${event.status}">
                        ${event.status === 'planned' ? 'Geplant' : 'Abgeschlossen'}
                    </span>
                </div>
                
                <div class="event-card__meta">
                    <div class="event-card__meta-item">
                        📅 ${date} um ${event.time}
                    </div>
                    <div class="event-card__meta-item">
                        📍 ${this.escapeHtml(event.location)}
                    </div>
                </div>
                
                ${event.description ? `
                    <p class="event-card__description">
                        ${this.escapeHtml(this.truncate(event.description, 120))}
                    </p>
                ` : ''}
                
                ${event.tags.length > 0 ? `
                    <div class="event-card__tags">
                        ${event.tags.map(tag => `
                            <span class="tag">${this.escapeHtml(tag)}</span>
                        `).join('')}
                    </div>
                ` : ''}
                
                ${participants.length > 0 ? `
                    <div class="event-card__participants">
                        <div class="event-card__avatars">
                            ${participants.slice(0, 3).map(p => `
                                <div class="event-card__avatar" title="${this.escapeHtml(p.name)}">
                                    ${p.initials}
                                </div>
                            `).join('')}
                        </div>
                        <span class="event-card__participant-count">
                            ${participants.length} ${participants.length === 1 ? 'Teilnehmer' : 'Teilnehmer'}
                        </span>
                    </div>
                ` : ''}
            </div>
        `;
    }

    attachEventListeners() {
        const cards = this.querySelectorAll('.event-card');
        cards.forEach(card => {
            card.addEventListener('click', (e) => {
                const eventId = card.dataset.eventId;
                this.dispatchEvent(new CustomEvent('eventClick', {
                    detail: { eventId },
                    bubbles: true
                }));
            });
        });
    }

    truncate(text, length) {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

customElements.define('event-list', EventList);
