class TaskManager {
    constructor() {
        this.apiUrl = '/tasks';
        this.initEventListeners();
        this.loadTasks();
    }

    initEventListeners() {
        document.getElementById('taskForm').addEventListener('submit', (e) => this.createTask(e));
        document.getElementById('description').addEventListener('input', (e) => this.updateCharCount(e));
    }

    async loadTasks() {
        try {
            const response = await fetch(this.apiUrl);
            const tasks = await response.json();

            const tasksList = document.getElementById('tasksList');
            const noTasksMessage = document.getElementById('noTasksMessage');

            if (tasks.length === 0) {
                tasksList.classList.add('hidden');
                noTasksMessage.classList.remove('hidden');
            } else {
                noTasksMessage.classList.add('hidden');
                tasksList.classList.remove('hidden');
                tasksList.innerHTML = tasks.map(task => this.renderTaskCard(task)).join('');

                this.attachEventListenersToButtons();
            }
        } catch (error) {
            console.error('Error loading tasks:', error);
            alert('Ошибка при загрузке задач');
        }
    }

    async createTask(e) {
        e.preventDefault();

        const title = document.getElementById('title').value.trim();
        const description = document.getElementById('description').value.trim();
        const status = document.getElementById('status').value;
        const dueDateInput = document.getElementById('dueDate').value;

        if (!title || title.length < 3) {
            document.getElementById('titleError').textContent = 'Название должно содержать минимум 3 символа';
            return;
        }

        document.getElementById('titleError').textContent = '';

        const taskData = {
            title: title,
            description: description || null,
            status: status,
            dueDate: dueDateInput ? dueDateInput : null
        };

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(taskData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(this.formatValidationErrors(error));
            }

            await this.loadTasks();
            document.getElementById('taskForm').reset();
            document.getElementById('descCount').textContent = '0/500';

        } catch (error) {
            console.error('Error creating task:', error);
            alert(error.message || 'Ошибка при создании задачи');
        }
    }

    async updateTask(id, updatedData) {
        try {
            const response = await fetch(`${this.apiUrl}/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(this.formatValidationErrors(error));
            }

            await this.loadTasks();
        } catch (error) {
            console.error('Error updating task:', error);
            alert(error.message || 'Ошибка при обновлении задачи');
        }
    }

    async deleteTask(id) {
        if (!confirm('Are you sure that you want to delete this task?')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiUrl}/${id}`, {
                method: 'DELETE'
            });

            if (!response.ok) {
                throw new Error('Ошибка при удалении задачи');
            }

            await this.loadTasks();
        } catch (error) {
            console.error('Error deleting task:', error);
            alert(error.message);
        }
    }

    renderTaskCard(task) {
        const createdAt = task.createdAt ?
            new Date(task.createdAt).toLocaleString('ru-RU') : '-';
        const dueDate = task.dueDate ?
            new Date(task.dueDate).toLocaleString('ru-RU') : '-';

        return `
            <div class="task-card status-${task.status}" data-id="${task.id}">
                <div class="task-card-header">
                    <div class="task-title">${this.escapeHtml(task.title)}</div>
                    <span class="task-status status-badge ${task.status}">${task.status}</span>
                </div>
                <div class="task-description">
                    ${task.description ? this.escapeHtml(task.description) : '<em>Нет описания</em>'}
                </div>
                <div class="task-meta">
                    <div>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span>Created at: ${createdAt}</span>
                    </div>
                    <div>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span>DeadLine: ${dueDate}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-warning btn-sm edit-btn" data-id="${task.id}">Edit</button>
                    <button class="btn btn-danger btn-sm delete-btn" data-id="${task.id}">Delete</button>
                </div>
            </div>
        `;
    }

    attachEventListenersToButtons() {
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const taskId = e.target.dataset.id;
                this.deleteTask(taskId);
            });
        });

        document.querySelectorAll('.edit-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const taskId = e.target.dataset.id;
                this.showEditModal(taskId);
            });
        });
    }

    showEditModal(taskId) {
        fetch(`${this.apiUrl}/${taskId}`)
            .then(response => response.json())
            .then(task => {
                document.getElementById('editTaskId').value = task.id;
                document.getElementById('editTitle').value = task.title;
                document.getElementById('editDescription').value = task.description || '';
                document.getElementById('editStatus').value = task.status;

                if (task.dueDate) {
                    const dueDate = new Date(task.dueDate);
                    const local = dueDate.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
                    document.getElementById('editDueDate').value = local;
                } else {
                    document.getElementById('editDueDate').value = '';
                }

                document.getElementById('editDescCount').textContent =
                    (task.description?.length || 0) + '/500';
                document.getElementById('editModal').classList.remove('hidden');
            })
            .catch(error => {
                console.error('Error loading task for edit:', error);
                alert('Не удалось загрузить задачу для редактирования');
            });
    }

    initEventListeners() {
        document.getElementById('taskForm').addEventListener('submit', (e) => this.createTask(e));
        document.getElementById('description').addEventListener('input', (e) => this.updateCharCount(e));
        document.getElementById('editForm').addEventListener('submit', (e) => this.handleEditSubmit(e));

        document.querySelector('.close').addEventListener('click', () => {
            document.getElementById('editModal').classList.add('hidden');
        });

        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('editModal')) {
                document.getElementById('editModal').classList.add('hidden');
            }
        });
    }

    async handleEditSubmit(e) {
        e.preventDefault();

        const id = document.getElementById('editTaskId').value;
        const title = document.getElementById('editTitle').value.trim();
        const description = document.getElementById('editDescription').value.trim();
        const status = document.getElementById('editStatus').value;
        const dueDateInput = document.getElementById('editDueDate').value;

        if (!title || title.length < 3) {
            document.getElementById('editTitleError').textContent = 'Название должно содержать минимум 3 символа';
            return;
        }

        document.getElementById('editTitleError').textContent = '';

        const updatedData = {
            title: title,
            description: description || null,
            status: status,
            dueDate: dueDateInput ? dueDateInput : null
        };

        try {
            await this.updateTask(id, updatedData);
            document.getElementById('editModal').classList.add('hidden');
        } catch (error) {
        }
    }

    formatDateTime(dateTimeString) {
        if (!dateTimeString) return '';
        const date = new Date(dateTimeString);
        return date.toLocaleString('ru-RU', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    formatValidationErrors(error) {
        if (error.errors && Array.isArray(error.errors)) {
            return error.errors.map(e => `${e.field}: ${e.message}`).join('\n');
        }
        return error.message || 'Ошибка валидации';
    }

    updateCharCount(e) {
        const count = e.target.value.length;
        document.getElementById('descCount').textContent = `${count}/500`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TaskManager();
});