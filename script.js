let notes = JSON.parse(localStorage.getItem('notes')) || [];
let selectedColor = '#fff3cd';
let editingNoteId = null;

const noteTitle = document.getElementById('noteTitle');
const noteDescription = document.getElementById('noteDescription');
const addNoteBtn = document.getElementById('addNoteBtn');
const notesContainer = document.getElementById('notesContainer');
const searchInput = document.getElementById('searchInput');
const messageDiv = document.getElementById('message');
const colorBtns = document.querySelectorAll('.color-btn');

colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.dataset.color;
    });
});

colorBtns[0].classList.add('active');

addNoteBtn.addEventListener('click', () => {
    const title = noteTitle.value.trim();
    const description = noteDescription.value.trim();

    if (!title || !description) {
        showMessage('Please fill in both title and description', 'error');
        return;
    }

    if (editingNoteId) {
        updateNote(editingNoteId, title, description, selectedColor);
        editingNoteId = null;
        addNoteBtn.textContent = 'Add Note';
    } else {
        addNote(title, description, selectedColor);
    }

    noteTitle.value = '';
    noteDescription.value = '';
    colorBtns.forEach(b => b.classList.remove('active'));
    colorBtns[0].classList.add('active');
    selectedColor = '#fff3cd';
});

searchInput.addEventListener('input', (e) => {
    renderNotes(e.target.value);
});

function addNote(title, description, color) {
    const note = {
        id: Date.now(),
        title,
        description,
        color,
        date: new Date().toLocaleString(),
        pinned: false
    };

    notes.unshift(note);
    saveNotes();
    renderNotes();
    showMessage('Note added successfully!', 'success');
}

function updateNote(id, title, description, color) {
    const note = notes.find(n => n.id === id);
    if (note) {
        note.title = title;
        note.description = description;
        note.color = color;
        saveNotes();
        renderNotes();
        showMessage('Note updated successfully!', 'success');
    }
}

function deleteNote(id) {
    if (confirm('Are you sure you want to delete this note?')) {
        notes = notes.filter(n => n.id !== id);
        saveNotes();
        renderNotes();
        showMessage('Note deleted successfully!', 'success');
    }
}

function togglePin(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        note.pinned = !note.pinned;
        notes.sort((a, b) => b.pinned - a.pinned);
        saveNotes();
        renderNotes();
    }
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        noteTitle.value = note.title;
        noteDescription.value = note.description;
        selectedColor = note.color;
        
        colorBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.color === note.color);
        });

        editingNoteId = id;
        addNoteBtn.textContent = 'Update Note';
        noteTitle.focus();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function renderNotes(searchTerm = '') {
    const filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filteredNotes.length === 0) {
        notesContainer.innerHTML = '<div class="empty-state">No notes found. Create your first note!</div>';
        return;
    }

    notesContainer.innerHTML = filteredNotes.map(note => `
        <div class="note ${note.pinned ? 'pinned' : ''}" style="background-color: ${note.color}">
            <div class="note-header">
                <h3 class="note-title">${escapeHtml(note.title)}</h3>
                <div class="note-actions">
                    <button class="note-btn pin-btn" onclick="togglePin(${note.id})" title="${note.pinned ? 'Unpin' : 'Pin'}">
                        ${note.pinned ? '':''}
                    </button>
                    <button class="note-btn edit-btn" onclick="editNote(${note.id})" title="Edit">✏️</button>
                    <button class="note-btn delete-btn" onclick="deleteNote(${note.id})" title="Delete">🗑️</button>
                </div>
            </div>
            <p class="note-description">${escapeHtml(note.description)}</p>
            <div class="note-date">${note.date}</div>
        </div>
    `).join('');
}

function saveNotes() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function showMessage(text, type) {
    messageDiv.textContent = text;
    messageDiv.className = `message ${type} show`;
    setTimeout(() => {
        messageDiv.classList.remove('show');
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

renderNotes();
