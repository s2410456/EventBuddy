//Modal für Tag management
export class TagManager extends HTMLElement {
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
        
        // nach änderungen schaun
        this.model.addEventListener('tagAdded', () => this.renderTagList());
        this.model.addEventListener('tagUpdated', () => this.renderTagList());
        this.model.addEventListener('tagDeleted', () => this.renderTagList());
    }

    open() {
        this.render();
        this.classList.add('modal--visible');
        this.attachEventListeners();
    }

    close() {
        this.classList.remove('modal--visible');
    }

    render() {
        this.innerHTML = `
            <div class="modal__backdrop"></div>
            <div class="modal__container">
                <div class="modal__header">
                    <h2 class="modal__title">Tags verwalten</h2>
                    <button class="modal__close" type="button">&times;</button>
                </div>
                
                <div class="modal__body">
                    <div class="tag-manager-list" id="tagList"></div>
                    
                    <div class="tag-manager__add">
                        <input type="text" class="form-group__input tag-manager__input" 
                               id="newTagInput" placeholder="Neuer Tag...">
                        <button class="button button--primary" id="addTagBtn">Hinzufügen</button>
                    </div>
                </div>
                
                <div class="modal__footer">
                    <button class="button button--outline" id="closeBtn">Schließen</button>
                </div>
            </div>
        `;

        this.renderTagList();
    }

    renderTagList() {
        const container = this.querySelector('#tagList');
        if (!container || !this.controller) return;

        const tags = this.controller.getTags();

        if (tags.length === 0) {
            container.innerHTML = '<p class="detail-section__content">Keine Tags vorhanden</p>';
            return;
        }

        container.innerHTML = tags.map(tag => {
            const eventCount = this.controller.getTagEventCount(tag.name);
            return `
                <div class="tag-manager-item" data-tag-id="${tag.id}">
                    <span class="tag tag--large" style="background: ${tag.color}">
                        ${this.escapeHtml(tag.name)}
                    </span>
                    <span class="tag-manager-item__count">${eventCount} Event(s)</span>
                    <div class="tag-manager-item__actions">
                        <button class="button button--outline button--small edit-tag-btn" 
                                data-tag-id="${tag.id}">
                            Bearbeiten
                        </button>
                        <button class="button button--outline button--small delete-tag-btn" 
                                data-tag-id="${tag.id}"
                                ${eventCount > 0 ? 'disabled' : ''}>
                            Löschen
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        this.attachTagListeners();
    }

    attachEventListeners() {
        // Close button
        const closeBtn = this.querySelector('.modal__close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.close());
        }

        // Close button in footer
        const closeBtnFooter = this.querySelector('#closeBtn');
        if (closeBtnFooter) {
            closeBtnFooter.addEventListener('click', () => this.close());
        }

        // Backdrop click
        const backdrop = this.querySelector('.modal__backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => this.close());
        }

        // Add tag button
        const addBtn = this.querySelector('#addTagBtn');
        const input = this.querySelector('#newTagInput');
        
        if (addBtn && input) {
            addBtn.addEventListener('click', () => this.handleAddTag());
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleAddTag();
                }
            });
        }

        this.attachTagListeners();
    }

    attachTagListeners() {
        // Edit tag buttons
        const editBtns = this.querySelectorAll('.edit-tag-btn');
        editBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tagId = btn.dataset.tagId;
                this.handleEditTag(tagId);
            });
        });

        // Delete tag buttons
        const deleteBtns = this.querySelectorAll('.delete-tag-btn');
        deleteBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tagId = btn.dataset.tagId;
                this.handleDeleteTag(tagId);
            });
        });
    }

    handleAddTag() {
        const input = this.querySelector('#newTagInput');
        if (!input) return;

        const tagName = input.value.trim();
        if (!tagName) {
            alert('Bitte geben Sie einen Tag-Namen ein');
            return;
        }

        try {
            this.controller.createTag(tagName);
            input.value = '';
        } catch (error) {
            alert('Fehler: ' + error.message);
        }
    }

    handleEditTag(tagId) {
        const tag = this.controller.getTags().find(t => t.id === tagId);
        if (!tag) return;

        const newName = prompt('Neuer Tag-Name:', tag.name);
        if (newName === null || newName.trim() === '') return;

        try {
            this.controller.updateTag(tagId, newName.trim());
        } catch (error) {
            alert('Fehler: ' + error.message);
        }
    }

    handleDeleteTag(tagId) {
        this.dispatchEvent(new CustomEvent('deleteTag', {
            detail: { tagId },
            bubbles: true
        }));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

customElements.define('tag-manager', TagManager);
