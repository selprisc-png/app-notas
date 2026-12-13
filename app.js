// --- CONFIG IndexedDB ---
localforage.config({ name: 'NotasProDB', storeName: 'mis_notas_almacen' });

let state = { notebooks: [], trash: [], activeNotebookId: null, activeSectionId: null, activePageId: null };

async function initApp() {
    const savedNb = await localforage.getItem('onenote_pro_data');
    const savedTr = await localforage.getItem('onenote_pro_trash');
    
    state.notebooks = savedNb || [{ id: 'nb_1', title: '📓 Mi Cátedra', color: '#8a2be2', sections: [{ id: 'sec_1', title: '📂 Ideas', color: '#ff4081', pages: [{ id: 'pag_1', title: '📄 Nota', content: '<p>¡Ahora con IndexedDB!</p>' }] }] }];
    state.trash = savedTr || [];
    
    if (state.notebooks.length > 0) {
        state.activeNotebookId = state.notebooks[0].id;
        state.activeSectionId = state.notebooks[0].sections[0]?.id;
        state.activePageId = state.notebooks[0].sections[0]?.pages[0]?.id;
    }
    renderNotebooks();
}

// --- GUARDADO ---
function saveState() {
    showSaveIndicator();
    localforage.setItem('onenote_pro_data', state.notebooks);
    localforage.setItem('onenote_pro_trash', state.trash);
}

function showSaveIndicator() {
    const ind = document.getElementById('save-indicator');
    ind.innerHTML = '<i class="fas fa-sync fa-spin"></i> Guardando...'; ind.classList.add('saving');
    setTimeout(() => { ind.innerHTML = '<i class="fas fa-check-circle"></i> Guardado'; ind.classList.remove('saving'); }, 800);
}

// --- QUILL ---
const quill = new Quill('#editor-container', { theme: 'snow', modules: { toolbar: [['bold','italic','image'],[{'list':'ordered'}]] } });
quill.on('text-change', () => { 
    const p = findPage(state.activeNotebookId, state.activeSectionId, state.activePageId);
    if(p) { p.content = quill.root.innerHTML; saveState(); }
});

// --- FUNCIONES MANTENIDAS ---
function findNotebook(id) { return state.notebooks.find(n => n.id === id); }
function findSection(nbId, secId) { return findNotebook(nbId)?.sections.find(s => s.id === secId); }
function findPage(nbId, secId, pId) { return findSection(nbId, secId)?.pages.find(p => p.id === pId); }

function renderNotebooks() {
    const list = document.getElementById('list-notebooks'); list.innerHTML = '';
    state.notebooks.forEach(nb => {
        const li = document.createElement('li'); li.className = `item ${nb.id === state.activeNotebookId ? 'active':''}`;
        li.innerHTML = `<i class="fas fa-book" style="color:${nb.color}"></i> ${nb.title}`;
        li.onclick = () => { state.activeNotebookId = nb.id; state.activeSectionId = nb.sections[0]?.id; state.activePageId = nb.sections[0]?.pages[0]?.id; renderNotebooks(); };
        list.appendChild(li);
    });
    renderSections();
}

function renderSections() {
    const list = document.getElementById('list-sections'); list.innerHTML = '';
    const nb = findNotebook(state.activeNotebookId);
    nb?.sections.forEach(s => {
        const li = document.createElement('li'); li.className = `item ${s.id === state.activeSectionId ? 'active':''}`;
        li.innerHTML = `<i class="fas fa-folder" style="color:${s.color}"></i> ${s.title}`;
        li.onclick = () => { state.activeSectionId = s.id; state.activePageId = s.pages[0]?.id; renderSections(); };
        list.appendChild(li);
    });
    renderPages();
}

function renderPages() {
    const list = document.getElementById('list-pages'); list.innerHTML = '';
    const sec = findSection(state.activeNotebookId, state.activeSectionId);
    sec?.pages.forEach(p => {
        const li = document.createElement('li'); li.className = `item ${p.id === state.activePageId ? 'active':''}`;
        li.innerHTML = `<i class="fas fa-file-alt"></i> ${p.title}`;
        li.onclick = () => { state.activePageId = p.id; renderPages(); };
        list.appendChild(li);
    });
    const p = findPage(state.activeNotebookId, state.activeSectionId, state.activePageId);
    quill.root.innerHTML = p?.content || '';
}

// --- OTROS ---
document.getElementById('btn-add-notebook').onclick = () => { state.notebooks.push({ id: 'nb_'+Date.now(), title: 'Nueva Cátedra', color: '#8a2be2', sections: [] }); saveState(); renderNotebooks(); };
document.getElementById('btn-add-section').onclick = () => { findNotebook(state.activeNotebookId)?.sections.push({ id: 'sec_'+Date.now(), title: 'Nueva Sección', color: '#ff4081', pages: [] }); saveState(); renderSections(); };
document.getElementById('btn-add-page').onclick = () => { findSection(state.activeNotebookId, state.activeSectionId)?.pages.push({ id: 'pag_'+Date.now(), title: 'Nueva Página', content: '' }); saveState(); renderPages(); };

// --- INICIAR ---
initApp();