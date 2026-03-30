export class MessageLog {
    constructor() {
        this.container = document.getElementById('message-content');
        this.maxMessages = 50;
    }

    add(text) {
        const line = document.createElement('div');
        line.className = 'msg-line';
        line.textContent = `> ${text}`;
        this.container.appendChild(line);

        while (this.container.children.length > this.maxMessages) {
            this.container.removeChild(this.container.firstChild);
        }

        this.container.parentElement.scrollTop = this.container.parentElement.scrollHeight;
    }
}
