//EventDetails Modal
export class EventDetail extends HTMLElement {
    constructor() {
        super();
        this.controller = null;
        this.model = null;
        this.currentEvent = null;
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
        this.model.addEventListener('eventUpdated', (e) => {
            if (this.currentEvent && e.detail.id === this.currentEvent.id) {
                this.open(this.currentEvent.id);
            }
        });
        
        this.model.addEventListener('eventDeleted', (e) => {
            if (this.currentEvent && e.detail.id === this.currentEvent.id) {
                this.close();
            }
        });
    }

    open(eventId) {
        this.currentEvent = this.controller.getEvent(eventId);
        if (!this.currentEvent) return;
        
        this.render();
        this.classList.add('modal--visible');
        this.attachEventListeners();
    }

    close() {
        this.classList.remove('modal--visible');
        this.currentEvent = null;
    }

    render() {
        if (!this.currentEvent) {
            this.innerHTML = '';
            return;
        }

        const event = this.currentEvent;
        const participants = this.controller.getEventParticipants(event.id);
        const date = this.controller.formatDate(event.date);

        this.innerHTML = `
            <div class="modal__backdrop"></div>
            <div class="modal__container">
                <div class="modal__header">
                    <button class="modal__close" type="button">&times;</button>
                </div>
                
                <div class="modal__body">
                    <div class="detail-header">
                        <div class="detail-header__info">
                            <h2 class="detail-header__title">${this.escapeHtml(event.title)}</h2>
                            <span class="event-card__status event-card__status--${event.status}">
                                ${event.status === 'planned' ? 'Geplant' : 'Abgeschlossen'}
                            </span>
                        </div>
                        <div class="detail-header__actions">
                            <button class="button button--outline button--small" id="editBtn">Bearbeiten</button>
                            <button class="button button--outline button--small" id="deleteBtn">Löschen</button>
                        </div>
                    </div>

                    <div class="detail-meta">
                        <div class="detail-meta__item">
                            <div class="detail-meta__label">Datum</div>
                            <div class="detail-meta__value">📅 ${date}</div>
                        </div>
                        <div class="detail-meta__item">
                            <div class="detail-meta__label">Uhrzeit</div>
                            <div class="detail-meta__value">🕐 ${event.time}</div>
                        </div>
                        <div class="detail-meta__item">
                            <div class="detail-meta__label">Ort</div>
                            <div class="detail-meta__value">📍 ${this.escapeHtml(event.location)}</div>
                        </div>
                    </div>

                    ${event.description ? `
                        <div class="detail-section">
                            <h3 class="detail-section__title">Beschreibung</h3>
                            <div class="detail-section__content">${this.escapeHtml(event.description)}</div>
                        </div>
                    ` : ''}

                    ${event.tags.length > 0 ? `
                        <div class="detail-section">
                            <h3 class="detail-section__title">Tags</h3>
                            <div class="event-card__tags">
                                ${event.tags.map(tag => `
                                    <span class="tag tag--large">${this.escapeHtml(tag)}</span>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <div class="detail-section">
                        <h3 class="detail-section__title">Teilnehmer (${participants.length})</h3>
                        ${participants.length > 0 ? `
                            <div class="detail-participants">
                                ${participants.map(p => `
                                    <div class="detail-participant">
                                        <div class="detail-participant__avatar">${p.initials}</div>
                                        <div class="detail-participant__info">
                                            <div class="detail-participant__name">${this.escapeHtml(p.name)}</div>
                                            <div class="detail-participant__email">${this.escapeHtml(p.email)}</div>
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : '<p class="detail-section__content">Keine Teilnehmer eingeladen</p>'}
                    </div>
                </div>
            </div>
        `;

        this.attachEventListeners();
    }

    attachEventListeners() {
        // Schließen
        const closeBtn = this.querySelector('.modal__close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }

        // zurück klick
        const backdrop = this.querySelector('.modal__backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => this.close());
        }

        // bearbeiten button
        const editBtn = this.querySelector('#editBtn');
        if (editBtn) {
            editBtn.addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('editEvent', {
                    detail: { eventId: this.currentEvent.id },
                    bubbles: true
                }));
                this.close();
            });
        }

        // löschen button
        const deleteBtn = this.querySelector('#deleteBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.dispatchEvent(new CustomEvent('deleteEvent', {
                    detail: { eventId: this.currentEvent.id },
                    bubbles: true
                }));
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

customElements.define('event-detail', EventDetail);
