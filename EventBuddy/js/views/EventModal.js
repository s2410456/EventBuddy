//Modal für events erstellen und ändern
export class EventModal extends HTMLElement {
    constructor() {
        super();
        this.controller = null;
        this.model = null;
        this.currentEvent = null;
        this.mode = 'create'; 
    }

    connectedCallback() {
        console.log('EventModal connectedCallback');
        this.render();
        this.attachEventListeners();
        console.log('EventModal connected and rendered');
    }

    setController(controller) {
        this.controller = controller;
    }

    setModel(model) {
        this.model = model;
    }

    open(eventId = null) {
        console.log('EventModal.open() called', { eventId, mode: eventId ? 'edit' : 'create' });
        
        if (eventId) {
            this.mode = 'edit';
            this.currentEvent = this.controller.getEvent(eventId);
        } else {
            this.mode = 'create';
            this.currentEvent = null;
        }
        
        console.log('Rendering modal...');
        this.render();
        console.log('Adding modal--visible class');
        this.classList.add('modal--visible');
        console.log('Attaching event listeners...');
        this.attachEventListeners(); 
        console.log('Populating form...');
        this.populateForm();
        console.log('Modal opened successfully');
    }

    close() {
        this.classList.remove('modal--visible');
        this.currentEvent = null;
        this.mode = 'create';
    }

    render() {
        const title = this.mode === 'create' ? 'Neues Event erstellen' : 'Event bearbeiten';
        console.log('EventModal.render() - mode:', this.mode, 'title:', title);
        
        this.innerHTML = `
            <div class="modal__backdrop"></div>
            <div class="modal__container">
                <div class="modal__header">
                    <h2 class="modal__title">${title}</h2>
                    <button class="modal__close" type="button">&times;</button>
                </div>
                
                <div class="modal__body">
                    <form id="eventForm">
                        <div class="form-group">
                            <label class="form-group__label form-group__label--required">Titel</label>
                            <input type="text" class="form-group__input" name="title" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label form-group__label--required">Datum</label>
                            <input type="date" class="form-group__input" name="date" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label form-group__label--required">Uhrzeit</label>
                            <input type="time" class="form-group__input" name="time" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label form-group__label--required">Ort</label>
                            <input type="text" class="form-group__input" name="location" required>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label">Beschreibung</label>
                            <textarea class="form-group__textarea" name="description" rows="4"></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label">Status</label>
                            <select class="form-group__select" name="status">
                                <option value="planned">Geplant</option>
                                <option value="completed">Abgeschlossen</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label">Tags</label>
                            <div class="tag-input" id="tagInput">
                                <div class="tag-input__selected" id="selectedTags"></div>
                            </div>
                            <div class="tag-input__available" id="availableTags"></div>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-group__label">Teilnehmer</label>
                            <div class="participant-list" id="participantList"></div>
                        </div>
                    </form>
                </div>
                
                <div class="modal__footer">
                    <button class="button button--outline" type="button" id="cancelBtn">Abbrechen</button>
                    <button class="button button--primary" type="button" id="saveBtn">Speichern</button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        console.log('EventModal.attachEventListeners called');
        
        // schließen
        const closeBtn = this.querySelector('.modal__close');
        if (closeBtn) {
            console.log('Close button found, attaching listener');
            closeBtn.addEventListener('click', () => this.close());
        } else {
            console.warn('Close button not found');
        }

        // zurück klick
        const backdrop = this.querySelector('.modal__backdrop');
        if (backdrop) {
            console.log('Backdrop found, attaching listener');
            backdrop.addEventListener('click', () => this.close());
        } else {
            console.warn('Backdrop not found');
        }

        // Cancel button
        const cancelBtn = this.querySelector('#cancelBtn');
        if (cancelBtn) {
            console.log('Cancel button found, attaching listener');
            cancelBtn.addEventListener('click', () => this.close());
        } else {
            console.warn('Cancel button not found');
        }

        // speichern button
        const saveBtn = this.querySelector('#saveBtn');
        if (saveBtn) {
            console.log('Save button found, attaching listener');
            saveBtn.addEventListener('click', () => {
                console.log('Save button clicked!');
                this.handleSave();
            });
        } else {
            console.error('❌ Save button NOT found!');
        }
        
        console.log('EventModal event listeners attached');
    }

    populateForm() {
        const form = this.querySelector('#eventForm');
        if (!form) return;

        if (this.currentEvent) {
            // Populate form with existing event data
            form.title.value = this.currentEvent.title;
            form.date.value = this.currentEvent.date;
            form.time.value = this.currentEvent.time;
            form.location.value = this.currentEvent.location;
            form.description.value = this.currentEvent.description;
            form.status.value = this.currentEvent.status;
        }

        // Render tags
        this.renderTags();
        
        // Render Teilnehmer
        this.renderParticipants();
    }

    renderTags() {
        const allTags = this.controller.getTags();
        const selectedTags = this.currentEvent ? this.currentEvent.tags : [];
        
        const selectedContainer = this.querySelector('#selectedTags');
        const availableContainer = this.querySelector('#availableTags');
        
        if (!selectedContainer || !availableContainer) return;

        // Render ausgewählte Tags
        selectedContainer.innerHTML = selectedTags.map(tagName => `
            <span class="tag tag--large" data-tag="${this.escapeHtml(tagName)}">
                ${this.escapeHtml(tagName)}
                <button class="tag__remove" type="button">&times;</button>
            </span>
        `).join('');

        // Render Verfügbare Tags
        const availableTags = allTags.filter(tag => !selectedTags.includes(tag.name));
        availableContainer.innerHTML = `
            <p class="form-group__hint">Verfügbare Tags:</p>
            ${availableTags.map(tag => `
                <span class="tag tag--filter" data-tag="${this.escapeHtml(tag.name)}">
                    ${this.escapeHtml(tag.name)}
                </span>
            `).join('')}
        `;

        // Attach tag event listeners
        selectedContainer.querySelectorAll('.tag__remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const tag = btn.closest('.tag').dataset.tag;
                this.removeTag(tag);
            });
        });

        availableContainer.querySelectorAll('.tag').forEach(tagEl => {
            tagEl.addEventListener('click', () => {
                const tag = tagEl.dataset.tag;
                this.addTag(tag);
            });
        });
    }

    addTag(tagName) {
        if (!this.currentEvent) {
            this.currentEvent = { tags: [] };
        }
        if (!this.currentEvent.tags) {
            this.currentEvent.tags = [];
        }
        if (!this.currentEvent.tags.includes(tagName)) {
            this.currentEvent.tags.push(tagName);
            this.renderTags();
        }
    }

    removeTag(tagName) {
        if (this.currentEvent && this.currentEvent.tags) {
            this.currentEvent.tags = this.currentEvent.tags.filter(t => t !== tagName);
            this.renderTags();
        }
    }

    renderParticipants() {
        const allParticipants = this.controller.getParticipants();
        const selectedIds = this.currentEvent ? this.currentEvent.participantIds : [];
        
        const container = this.querySelector('#participantList');
        if (!container) return;

        container.innerHTML = allParticipants.map(participant => {
            const isSelected = selectedIds.includes(participant.id);
            return `
                <div class="participant-item ${isSelected ? 'participant-item--selected' : ''}" 
                     data-participant-id="${participant.id}">
                    <div class="participant-item__avatar">${participant.initials}</div>
                    <div class="participant-item__info">
                        <div class="participant-item__name">${this.escapeHtml(participant.name)}</div>
                        <div class="participant-item__email">${this.escapeHtml(participant.email)}</div>
                    </div>
                    <input type="checkbox" class="participant-item__checkbox" ${isSelected ? 'checked' : ''}>
                </div>
            `;
        }).join('');

        // Attach participant event listeners
        container.querySelectorAll('.participant-item').forEach(item => {
            item.addEventListener('click', () => {
                const participantId = item.dataset.participantId;
                const checkbox = item.querySelector('.participant-item__checkbox');
                checkbox.checked = !checkbox.checked;
                this.toggleParticipant(participantId);
            });
        });
    }

    toggleParticipant(participantId) {
        if (!this.currentEvent) {
            this.currentEvent = { participantIds: [] };
        }
        if (!this.currentEvent.participantIds) {
            this.currentEvent.participantIds = [];
        }

        const index = this.currentEvent.participantIds.indexOf(participantId);
        if (index > -1) {
            this.currentEvent.participantIds.splice(index, 1);
        } else {
            this.currentEvent.participantIds.push(participantId);
        }
        
        this.renderParticipants();
    }

    handleSave() {
        console.log('handleSave called');
        const form = this.querySelector('#eventForm');
        if (!form) {
            console.error('Form not found!');
            return;
        }
        console.log('Form found:', form);

        // Form Daten bekommen
        const formData = {
            title: form.title.value.trim(),
            date: form.date.value,
            time: form.time.value,
            location: form.location.value.trim(),
            description: form.description.value.trim(),
            status: form.status.value,
            tags: this.currentEvent?.tags || [],
            participantIds: this.currentEvent?.participantIds || []
        };

        console.log('Form data:', formData);

        // Validate
        const errors = this.controller.validateEvent(formData);
        if (errors.length > 0) {
            console.error('Validation errors:', errors);
            alert(errors.join('\n'));
            return;
        }

        try {
            if (this.mode === 'create') {
                console.log('Creating new event...');
                this.controller.createEvent(formData);
                console.log('Event created successfully');
            } else {
                console.log('Updating event...');
                this.controller.updateEvent(this.currentEvent.id, formData);
                console.log('Event updated successfully');
            }
            this.close();
        } catch (error) {
            console.error('Error saving event:', error);
            alert('Fehler: ' + error.message);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

customElements.define('event-modal', EventModal);
