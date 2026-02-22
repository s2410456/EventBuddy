//Bestätigungs Dialog Fenster
export class ConfirmDialog extends HTMLElement {
    constructor() {
        super();
        this.message = '';
        this.onConfirm = null;
        this.onCancel = null;
    }

    connectedCallback() {
        this.render();
    }

    open(message, onConfirm, onCancel = null) {
        this.message = message;
        this.onConfirm = onConfirm;
        this.onCancel = onCancel;
        
        this.render();
        this.classList.add('modal--visible');
        this.attachEventListeners();
    }

    close() {
        this.classList.remove('modal--visible');
        this.message = '';
        this.onConfirm = null;
        this.onCancel = null;
    }

    render() {
        this.innerHTML = `
            <div class="modal__backdrop"></div>
            <div class="modal__container" style="max-width: 500px;">
                <div class="modal__header">
                    <h2 class="modal__title">Bestätigung erforderlich</h2>
                </div>
                
                <div class="modal__body">
                    <div class="confirm-dialog__message">
                        ${this.escapeHtml(this.message)}
                    </div>
                </div>
                
                <div class="modal__footer">
                    <button class="button button--outline" id="cancelBtn">Abbrechen</button>
                    <button class="button button--primary" id="confirmBtn">Bestätigen</button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        // Backdrop click
        const backdrop = this.querySelector('.modal__backdrop');
        if (backdrop) {
            backdrop.addEventListener('click', () => {
                if (this.onCancel) this.onCancel();
                this.close();
            });
        }

        // Cancel button
        const cancelBtn = this.querySelector('#cancelBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                if (this.onCancel) this.onCancel();
                this.close();
            });
        }

        // Confirm button
        const confirmBtn = this.querySelector('#confirmBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                if (this.onConfirm) this.onConfirm();
                this.close();
            });
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

customElements.define('confirm-dialog', ConfirmDialog);
