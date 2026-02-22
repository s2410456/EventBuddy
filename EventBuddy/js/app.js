import { EventModel } from './models/EventModel.js';
import { EventController } from './controllers/EventController.js';
import { EventList } from './views/EventList.js';
import { EventModal } from './views/EventModal.js';
import { EventDetail } from './views/EventDetail.js';
import { TagManager } from './views/TagManager.js';
import { ConfirmDialog } from './views/ConfirmDialog.js';

//initialisiert ganze App
class EventBuddyApp {
    constructor() {
        this.model = null;
        this.controller = null;
        this.views = {};
        
        this.init();
    }

    init() {
        console.log('EventBuddy App initializing...');
        
        // initialisiert Model
        this.model = new EventModel();
        console.log('Model initialized');
        
        // initialisiert Controller
        this.controller = new EventController(this.model);
        console.log('Controller initialized');
        
        // initialisiert Views
        this.initializeViews();
        console.log('Views initialized');
        
        // Setup event listeners
        this.setupEventListeners();
        console.log('Event listeners setup complete');
        
        // initialisiert filters
        this.initializeFilters();
        console.log('Filters initialized');
        
        console.log('✅ EventBuddy App ready!');
    }

    initializeViews() {
        // Event List
        this.views.eventList = document.getElementById('eventList');
        this.views.eventList.setController(this.controller);
        this.views.eventList.setModel(this.model);
        
        // Event Modal
        this.views.eventModal = document.getElementById('eventModal');
        this.views.eventModal.setController(this.controller);
        this.views.eventModal.setModel(this.model);
        
        // Event Detail
        this.views.eventDetail = document.getElementById('eventDetail');
        this.views.eventDetail.setController(this.controller);
        this.views.eventDetail.setModel(this.model);
        
        // Tag Manager
        this.views.tagManager = document.getElementById('tagManager');
        this.views.tagManager.setController(this.controller);
        this.views.tagManager.setModel(this.model);
        
        // Confirm Dialog
        this.views.confirmDialog = document.getElementById('confirmDialog');
    }

    setupEventListeners() {
        // Create Event button
        const createEventBtn = document.getElementById('createEventBtn');
        console.log('Create Event Button:', createEventBtn);
        if (createEventBtn) {
            console.log('Adding click listener to Create Event button');
            createEventBtn.addEventListener('click', () => {
                console.log('Create Event button clicked!');
                this.views.eventModal.open();
            });
        } else {
            console.error('Create Event button not found!');
        }

        // Event click (show detail)
        document.addEventListener('eventClick', (e) => {
            this.views.eventDetail.open(e.detail.eventId);
        });

        // Edit event
        document.addEventListener('editEvent', (e) => {
            this.views.eventModal.open(e.detail.eventId);
        });

        // Delete event
        document.addEventListener('deleteEvent', (e) => {
            this.views.confirmDialog.open(
                'Möchten Sie dieses Event wirklich löschen?',
                () => {
                    try {
                        this.controller.deleteEvent(e.detail.eventId);
                        this.views.eventDetail.close();
                    } catch (error) {
                        alert('Fehler beim Löschen: ' + error.message);
                    }
                }
            );
        });

        // Manage Tags button
        const manageTagsBtn = document.getElementById('manageTagsBtn');
        if (manageTagsBtn) {
            manageTagsBtn.addEventListener('click', () => {
                this.views.tagManager.open();
            });
        }

        // Delete tag
        document.addEventListener('deleteTag', (e) => {
            this.views.confirmDialog.open(
                'Möchten Sie diesen Tag wirklich löschen?',
                () => {
                    try {
                        this.controller.deleteTag(e.detail.tagId);
                    } catch (error) {
                        alert('Fehler beim Löschen: ' + error.message);
                    }
                }
            );
        });

        // Status filter checkboxes
        const statusCheckboxes = document.querySelectorAll('input[name="status"]');
        statusCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateStatusFilter();
            });
        });

        // Teilnehmer filter
        const participantFilter = document.getElementById('participantFilter');
        if (participantFilter) {
            participantFilter.addEventListener('change', (e) => {
                const participantId = e.target.value || null;
                this.controller.filterByParticipant(participantId);
            });
        }

        // Reset filters button
        const resetFiltersBtn = document.getElementById('resetFiltersBtn');
        if (resetFiltersBtn) {
            resetFiltersBtn.addEventListener('click', () => {
                this.resetFilters();
            });
        }

        // Listen to model changes to update filters UI
        this.model.addEventListener('dataLoaded', () => {
            this.initializeFilters();
        });
        
        this.model.addEventListener('tagAdded', () => {
            this.updateTagFilters();
        });
        
        this.model.addEventListener('tagUpdated', () => {
            this.updateTagFilters();
        });
        
        this.model.addEventListener('tagDeleted', () => {
            this.updateTagFilters();
        });
    }

    initializeFilters() {
        this.updateParticipantFilter();
        this.updateTagFilters();
    }

    updateStatusFilter() {
        const checkedBoxes = Array.from(document.querySelectorAll('input[name="status"]:checked'));
        const statuses = checkedBoxes.map(cb => cb.value);
        this.controller.filterByStatus(statuses);
    }

    updateParticipantFilter() {
        const participantFilter = document.getElementById('participantFilter');
        if (!participantFilter) return;

        const participants = this.controller.getParticipants();
        
        participantFilter.innerHTML = `
            <option value="">Alle Teilnehmer</option>
            ${participants.map(p => `
                <option value="${p.id}">${this.escapeHtml(p.name)}</option>
            `).join('')}
        `;
    }

    updateTagFilters() {
        const container = document.getElementById('tagFilterContainer');
        if (!container) return;

        const tags = this.controller.getTags();
        const currentFilters = this.controller.getFilters();
        
        if (tags.length === 0) {
            container.innerHTML = '<p class="form-group__hint">Keine Tags vorhanden</p>';
            return;
        }

        container.innerHTML = tags.map(tag => {
            const isActive = currentFilters.tags.includes(tag.name);
            return `
                <span class="tag tag--filter ${isActive ? 'tag--active' : ''}" 
                      data-tag-name="${this.escapeHtml(tag.name)}"
                      style="${isActive ? 'background: ' + tag.color : ''}">
                    ${this.escapeHtml(tag.name)}
                </span>
            `;
        }).join('');

        // Attach event listeners
        container.querySelectorAll('.tag').forEach(tagEl => {
            tagEl.addEventListener('click', () => {
                const tagName = tagEl.dataset.tagName;
                this.toggleTagFilter(tagName);
            });
        });
    }

    toggleTagFilter(tagName) {
        const currentFilters = this.controller.getFilters();
        const index = currentFilters.tags.indexOf(tagName);
        
        if (index > -1) {
            currentFilters.tags.splice(index, 1);
        } else {
            currentFilters.tags.push(tagName);
        }
        
        this.controller.filterByTags(currentFilters.tags);
        this.updateTagFilters();
    }

    resetFilters() {
        // status checkboxen resetten
        const statusCheckboxes = document.querySelectorAll('input[name="status"]');
        statusCheckboxes.forEach(cb => cb.checked = true);
        
        // Reset teilnehmer filter
        const participantFilter = document.getElementById('participantFilter');
        if (participantFilter) {
            participantFilter.value = '';
        }
        
        // Reset controller filters
        this.controller.resetFilters();
        
        // Update UI
        this.updateTagFilters();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded - Starting EventBuddy App');
    new EventBuddyApp();
});
