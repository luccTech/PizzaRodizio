// Estado do aplicativo
let counter = 0;
let groupMode = false;
let participants = [];

// Elementos DOM
const counterElement = document.getElementById('counter');
const counterSection = document.getElementById('counterSection');
const counterCompact = document.getElementById('counterCompact');
const counterCompactNumber = document.getElementById('counterCompactNumber');
const pizzaIconCircle = document.getElementById('pizzaIconCircle');
const subtitleContainer = document.getElementById('subtitleContainer');
const increaseBtn = document.getElementById('increaseBtn');
const decreaseBtn = document.getElementById('decreaseBtn');
const resetBtn = document.getElementById('resetBtn');
const toggleGroupBtn = document.getElementById('toggleGroupBtn');
const groupControls = document.getElementById('groupControls');
const participantInput = document.getElementById('participantInput');
const addParticipantBtn = document.getElementById('addParticipantBtn');
const participantsList = document.getElementById('participantsList');

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    updateCounterDisplay();
    updateGroupUI();
    
    // Event listeners
    increaseBtn.addEventListener('click', increaseCounter);
    decreaseBtn.addEventListener('click', decreaseCounter);
    resetBtn.addEventListener('click', resetCounter);
    toggleGroupBtn.addEventListener('click', toggleGroupMode);
    addParticipantBtn.addEventListener('click', addParticipant);
    
    // Enter para adicionar participante
    participantInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addParticipant();
        }
    });
    
    // Ocultar imagens se não existirem
    hideMissingImages();
});

// Funções do contador
function increaseCounter() {
    counter++;
    updateCounterDisplay();
    saveToStorage();
    animateCounter();
}

function decreaseCounter() {
    if (counter > 0) {
        counter--;
        updateCounterDisplay();
        saveToStorage();
        animateCounter();
    }
}

function resetCounter() {
    if (confirm('Tem certeza que deseja resetar o contador?')) {
        counter = 0;
        updateCounterDisplay();
        saveToStorage();
        animateCounter();
    }
}

function updateCounterDisplay() {
    counterElement.textContent = counter;
    if (counterCompactNumber) {
        counterCompactNumber.textContent = counter;
    }
}

function animateCounter() {
    counterElement.style.transform = 'scale(1.2)';
    setTimeout(() => {
        counterElement.style.transform = 'scale(1)';
    }, 200);
}

// Funções do modo grupo
function toggleGroupMode() {
    groupMode = !groupMode;
    updateGroupUI();
    saveToStorage();
}

function updateGroupUI() {
    if (groupMode) {
        groupControls.style.display = 'block';
        toggleGroupBtn.textContent = 'Desativar';
        toggleGroupBtn.style.background = '#e74c3c';
        counterSection.style.display = 'none';
        counterCompact.style.display = 'flex';
        pizzaIconCircle.style.display = 'flex';
        subtitleContainer.classList.add('has-compact');
        renderParticipants();
    } else {
        groupControls.style.display = 'none';
        toggleGroupBtn.textContent = 'Ativar';
        toggleGroupBtn.style.background = '#FF6B35';
        counterSection.style.display = 'block';
        counterCompact.style.display = 'none';
        pizzaIconCircle.style.display = 'none';
        subtitleContainer.classList.remove('has-compact');
    }
}

function addParticipant() {
    const name = participantInput.value.trim();
    
    if (name === '') {
        alert('Por favor, digite um nome!');
        return;
    }
    
    if (participants.some(p => p.name.toLowerCase() === name.toLowerCase())) {
        alert('Este participante já existe!');
        return;
    }
    
    participants.push({
        id: Date.now(),
        name: name,
        count: 0
    });
    
    participantInput.value = '';
    participantInput.focus();
    renderParticipants();
    saveToStorage();
}

function removeParticipant(id) {
    participants = participants.filter(p => p.id !== id);
    renderParticipants();
    saveToStorage();
}

function increaseParticipantCount(id) {
    const participant = participants.find(p => p.id === id);
    if (participant) {
        participant.count++;
        renderParticipants();
        saveToStorage();
    }
}

function decreaseParticipantCount(id) {
    const participant = participants.find(p => p.id === id);
    if (participant && participant.count > 0) {
        participant.count--;
        renderParticipants();
        saveToStorage();
    }
}

function renderParticipants() {
    if (!groupMode || participants.length === 0) {
        participantsList.innerHTML = '<p style="text-align: center; color: #999; padding: 20px;">Nenhum participante adicionado ainda</p>';
        return;
    }
    
    participantsList.innerHTML = participants.map(participant => `
        <div class="participant-item">
            <div class="participant-name">${escapeHtml(participant.name)}</div>
            <div class="participant-counter">
                <button class="btn btn-small btn-decrease" onclick="decreaseParticipantCount(${participant.id})">-</button>
                <span class="participant-count">${participant.count}</span>
                <button class="btn btn-small btn-increase" onclick="increaseParticipantCount(${participant.id})">+</button>
                <button class="btn btn-remove" onclick="removeParticipant(${participant.id})">Remover</button>
            </div>
        </div>
    `).join('');
    
    // Atualizar contador total
    updateTotalCounter();
}

function updateTotalCounter() {
    const total = participants.reduce((sum, p) => sum + p.count, 0);
    counter = total;
    updateCounterDisplay();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// LocalStorage
function saveToStorage() {
    localStorage.setItem('pizzaRodizioCounter', counter.toString());
    localStorage.setItem('pizzaRodizioGroupMode', groupMode.toString());
    localStorage.setItem('pizzaRodizioParticipants', JSON.stringify(participants));
}

function loadFromStorage() {
    const savedCounter = localStorage.getItem('pizzaRodizioCounter');
    const savedGroupMode = localStorage.getItem('pizzaRodizioGroupMode');
    const savedParticipants = localStorage.getItem('pizzaRodizioParticipants');
    
    if (savedCounter !== null) {
        counter = parseInt(savedCounter, 10);
    }
    
    if (savedGroupMode !== null) {
        groupMode = savedGroupMode === 'true';
    }
    
    if (savedParticipants !== null) {
        participants = JSON.parse(savedParticipants);
    }
}

// Ocultar imagens que não existem
function hideMissingImages() {
    const logoImg = document.getElementById('logo-img');
    const pizzaSliceImg = document.getElementById('pizza-slice-img');
    
    // Verifica se a imagem existe
    if (logoImg) {
        logoImg.onerror = function() {
            this.style.display = 'none';
            this.parentElement.style.display = 'none';
        };
    }
    
    if (pizzaSliceImg) {
        pizzaSliceImg.onerror = function() {
            this.style.display = 'none';
            this.parentElement.style.display = 'none';
        };
    }
}

// Expor funções globalmente para uso nos event handlers inline
window.decreaseParticipantCount = decreaseParticipantCount;
window.increaseParticipantCount = increaseParticipantCount;
window.removeParticipant = removeParticipant;

