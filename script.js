// Initialize tasks array from LocalStorage
let tasks = JSON.parse(localStorage.getItem('tasks')) || [
    {
        id: 1,
        title: 'Research content ideas',
        description: '',
        dueDate: '2024-02-25',
        list: 'Personal',
        tags: ['Tag 1'],
        subtasks: [],
        completed: false
    },
    {
        id: 2,
        title: 'Create a database of guest authors',
        description: '',
        dueDate: '',
        list: 'Work',
        tags: [],
        subtasks: [],
        completed: false
    },
    {
        id: 3,
        title: 'Renew driver\'s license',
        description: '',
        dueDate: '2024-02-22',
        list: 'Personal',
        tags: [],
        subtasks: [
            { id: 1, title: 'Gather documents', completed: false },
            { id: 2, title: 'Check appointment availability', completed: false }
        ],
        completed: false
    },
    {
        id: 4,
        title: 'Consult accountant',
        description: '',
        dueDate: '',
        list: 'Work',
        tags: [],
        subtasks: [
            { id: 1, title: 'Prepare financial documents', completed: false },
            { id: 2, title: 'Schedule meeting', completed: false },
            { id: 3, title: 'Review previous year statements', completed: false }
        ],
        completed: false
    },
    {
        id: 5,
        title: 'Print business card',
        description: '',
        dueDate: '',
        list: 'Work',
        tags: [],
        subtasks: [],
        completed: false
    }
];

let selectedTaskId = null;
let nextTaskId = tasks.length > 0 ? Math.max(...tasks.map(t => t.id)) + 1 : 1;

// ========== DOM ELEMENTS ==========
const taskListContainer = document.getElementById('taskList');
const addTaskBtn = document.querySelector('.add-task-btn');
const detailsPanel = document.querySelector('.details-panel');
const detailContent = document.querySelector('.detail-content');
const noTaskMessage = document.querySelector('.no-task-message');
const taskTitleInput = document.getElementById('taskTitle');
const taskDescriptionInput = document.getElementById('taskDescription');
const dueDateInput = document.getElementById('dueDate');
const taskListSelect = document.getElementById('taskList');
const saveBtn = document.querySelector('.save-btn');
const deleteBtn = document.querySelector('.delete-btn');
const addSubtaskBtn = document.querySelector('.add-subtask-btn');
const subtasksListContainer = document.getElementById('subtasksList');

// ========== RENDER TASKS ==========
function renderTasks() {
    taskListContainer.innerHTML = '';

    tasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''} ${selectedTaskId === task.id ? 'active' : ''}`;
        taskEl.innerHTML = `
            <div class="task-checkbox">
                ${task.completed ? '✓' : ''}
            </div>
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                <div class="task-meta">
                    ${task.dueDate ? `<span class="task-date">📅 ${formatDate(task.dueDate)}</span>` : ''}
                    ${task.subtasks.length > 0 ? `<span class="task-subtask-count">✓ ${task.subtasks.filter(s => s.completed).length}/${task.subtasks.length}</span>` : ''}
                </div>
            </div>
            <span class="task-arrow">→</span>
        `;

        // Click to select and show details
        taskEl.addEventListener('click', (e) => {
            if (!e.target.closest('.task-checkbox')) {
                selectTask(task.id);
            }
        });

        // Checkbox click to complete
        taskEl.querySelector('.task-checkbox').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleTaskComplete(task.id);
        });

        taskListContainer.appendChild(taskEl);
    });

    updateTaskCount();
}

// ========== SELECT TASK ==========
function selectTask(taskId) {
    selectedTaskId = taskId;
    const task = tasks.find(t => t.id === taskId);

    if (task) {
        // Update form
        taskTitleInput.value = task.title;
        taskDescriptionInput.value = task.description;
        dueDateInput.value = task.dueDate;
        taskListSelect.value = task.list;

        // Show details panel and hide message
        detailContent.classList.add('active');
        noTaskMessage.classList.add('hidden');

        // Render subtasks
        renderSubtasks(task.subtasks);
    }

    // Re-render to update active state
    renderTasks();
}

// ========== TOGGLE TASK COMPLETE ==========
function toggleTaskComplete(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

// ========== ADD NEW TASK ==========
addTaskBtn.addEventListener('click', () => {
    const newTask = {
        id: nextTaskId++,
        title: 'New Task',
        description: '',
        dueDate: '',
        list: 'Personal',
        tags: [],
        subtasks: [],
        completed: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();
    selectTask(newTask.id);
});

// ========== SAVE TASK CHANGES ==========
saveBtn.addEventListener('click', () => {
    if (selectedTaskId) {
        const task = tasks.find(t => t.id === selectedTaskId);
        if (task) {
            task.title = taskTitleInput.value || 'Untitled Task';
            task.description = taskDescriptionInput.value;
            task.dueDate = dueDateInput.value;
            task.list = taskListSelect.value;

            saveTasks();
            renderTasks();
            selectTask(selectedTaskId);

            // Show success feedback
            const originalText = saveBtn.textContent;
            saveBtn.textContent = '✓ Saved';
            setTimeout(() => {
                saveBtn.textContent = originalText;
            }, 2000);
        }
    }
});

// ========== DELETE TASK ==========
deleteBtn.addEventListener('click', () => {
    if (selectedTaskId && confirm('Are you sure you want to delete this task?')) {
        tasks = tasks.filter(t => t.id !== selectedTaskId);
        saveTasks();
        selectedTaskId = null;
        detailContent.classList.remove('active');
        noTaskMessage.classList.remove('hidden');
        renderTasks();
    }
});

// ========== SUBTASKS ==========
function renderSubtasks(subtasks) {
    subtasksListContainer.innerHTML = '';

    subtasks.forEach((subtask, index) => {
        const subtaskEl = document.createElement('div');
        subtaskEl.className = 'subtask-item';
        subtaskEl.innerHTML = `
            <input type="checkbox" ${subtask.completed ? 'checked' : ''}>
            <input type="text" value="${escapeHtml(subtask.title)}" placeholder="Subtask">
        `;

        // Checkbox change
        subtaskEl.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
            const task = tasks.find(t => t.id === selectedTaskId);
            if (task) {
                task.subtasks[index].completed = e.target.checked;
                saveTasks();
                renderTasks();
            }
        });

        // Text input change
        subtaskEl.querySelector('input[type="text"]').addEventListener('blur', (e) => {
            const task = tasks.find(t => t.id === selectedTaskId);
            if (task) {
                task.subtasks[index].title = e.target.value;
                saveTasks();
            }
        });

        subtasksListContainer.appendChild(subtaskEl);
    });
}

// Add new subtask
addSubtaskBtn.addEventListener('click', () => {
    if (selectedTaskId) {
        const task = tasks.find(t => t.id === selectedTaskId);
        if (task) {
            const newSubtask = {
                id: task.subtasks.length > 0 ? Math.max(...task.subtasks.map(s => s.id)) + 1 : 1,
                title: 'New Subtask',
                completed: false
            };
            task.subtasks.push(newSubtask);
            saveTasks();
            renderSubtasks(task.subtasks);
        }
    }
});

// ========== UPDATE TASK COUNT ==========
function updateTaskCount() {
    const todayCount = tasks.filter(t => !t.completed).length;
    const countElement = document.querySelector('.task-count');
    if (countElement) {
        countElement.textContent = todayCount;
    }
}

// ========== SAVE TO LOCALSTORAGE ==========
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// ========== UTILITY FUNCTIONS ==========
function formatDate(dateString) {
    if (!dateString) return '';
    const options = { month: '2-digit', day: '2-digit', year: '2-digit' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', options);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ========== SEARCH FUNCTIONALITY ==========
const searchInput = document.querySelector('.search-bar input');
searchInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
    );

    taskListContainer.innerHTML = '';
    filteredTasks.forEach(task => {
        const taskEl = document.createElement('div');
        taskEl.className = `task-item ${task.completed ? 'completed' : ''} ${selectedTaskId === task.id ? 'active' : ''}`;
        taskEl.innerHTML = `
            <div class="task-checkbox">
                ${task.completed ? '✓' : ''}
            </div>
            <div class="task-content">
                <div class="task-title">${escapeHtml(task.title)}</div>
                <div class="task-meta">
                    ${task.dueDate ? `<span class="task-date">📅 ${formatDate(task.dueDate)}</span>` : ''}
                    ${task.subtasks.length > 0 ? `<span class="task-subtask-count">✓ ${task.subtasks.filter(s => s.completed).length}/${task.subtasks.length}</span>` : ''}
                </div>
            </div>
            <span class="task-arrow">→</span>
        `;

        taskEl.addEventListener('click', (e) => {
            if (!e.target.closest('.task-checkbox')) {
                selectTask(task.id);
            }
        });

        taskEl.querySelector('.task-checkbox').addEventListener('click', (e) => {
            e.stopPropagation();
            toggleTaskComplete(task.id);
        });

        taskListContainer.appendChild(taskEl);
    });
});

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + N to create new task
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        addTaskBtn.click();
    }

    // Ctrl/Cmd + S to save
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveBtn.click();
    }
});

// ========== MODAL FOR ADDING NEW LIST ==========
const addListBtn = document.querySelector('.add-list');
if (addListBtn) {
    addListBtn.addEventListener('click', () => {
        const listName = prompt('Enter new list name:');
        if (listName) {
            alert(`List "${listName}" created! (Demo - not saved)`);
        }
    });
}

// ========== MODAL FOR ADDING TAG ==========
const addTagBtn = document.querySelector('.add-tag');
if (addTagBtn) {
    addTagBtn.addEventListener('click', () => {
        const tagName = prompt('Enter new tag name:');
        if (tagName) {
            alert(`Tag "${tagName}" created! (Demo - not saved)`);
        }
    });
}

// ========== INITIAL RENDER ==========
renderTasks();

// ========== PREVENT FORM SUBMISSION WITH ENTER ==========
[taskTitleInput, taskDescriptionInput].forEach(input => {
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && input === taskTitleInput) {
            e.preventDefault();
            taskDescriptionInput.focus();
        }
    });
});
