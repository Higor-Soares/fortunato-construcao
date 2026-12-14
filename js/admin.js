import { FortunatoStore as Store } from './projects-store.js';

const SESSION_KEY = 'fortunato_admin_logged_in';

// Estado da aplicação
let allProjects = [];
let draftPhotos = [];
let draftSpecs = [];
let confirmCallback = null;
let isUploadingPhotos = false;

    // Elementos de Login
    const loginView = document.getElementById('login-view');
    const adminApp = document.getElementById('admin-app');
    const loginForm = document.getElementById('login-form');
    const loginEmailInput = document.getElementById('login-email');
    const loginPasswordInput = document.getElementById('login-password');
    const loginSubmitBtn = document.getElementById('btn-login-submit');
    const toggleLoginPasswordBtn = document.getElementById('toggle-login-password');
    const loginErrorEl = document.getElementById('login-error');

    // Elementos de Navegação e Abas
    const navButtons = document.querySelectorAll('.admin-nav-btn');
    const tabSections = {
        projects: document.getElementById('tab-projects'),
        gallery: document.getElementById('tab-gallery'),
        settings: document.getElementById('tab-settings')
    };

    // Elementos de Obras
    const projectsListEl = document.getElementById('projects-list');
    const filterSearchInput = document.getElementById('filter-search');
    const filterCategorySelect = document.getElementById('filter-category');
    const filterStatusSelect = document.getElementById('filter-status');

    // Elementos de Estatísticas e Status Supabase
    const statProjectsEl = document.getElementById('stat-projects');
    const statProjectsMetaEl = document.getElementById('stat-projects-meta');
    const statPhotosEl = document.getElementById('stat-photos');
    const statCategoriesEl = document.getElementById('stat-categories');
    const statStorageEl = document.getElementById('stat-storage');
    const statStorageMetaEl = document.getElementById('stat-storage-meta');
    const dbStatusPill = document.getElementById('db-status-pill');
    const dbStatusText = document.getElementById('db-status-text');
    const saveProjectBtn = document.getElementById('btn-save-project');

    // Elementos da Galeria Rápida
    const galleryTargetSelect = document.getElementById('gallery-target-project');
    const galleryFilterSelect = document.getElementById('gallery-filter-project');
    const galleryQuickCaptionInput = document.getElementById('gallery-quick-caption');
    const galleryDropzone = document.getElementById('gallery-dropzone');
    const galleryFileInput = document.getElementById('gallery-file-input');
    const globalGalleryGrid = document.getElementById('global-gallery-grid');
    const galleryCountLabel = document.getElementById('gallery-count-label');

    // Elementos do Modal de Obra
    const projectModal = document.getElementById('project-modal');
    const modalTitleEl = document.getElementById('modal-project-title');
    const projectForm = document.getElementById('project-form');
    const projIdInput = document.getElementById('proj-id');
    const projTitleInput = document.getElementById('proj-title');
    const projLocationInput = document.getElementById('proj-location');
    const projDescInput = document.getElementById('proj-description');
    const projWhatsappInput = document.getElementById('proj-whatsapp');
    const projPublishedSelect = document.getElementById('proj-published');
    const projCategoriesGrid = document.getElementById('proj-categories-grid');
    const specsEditorList = document.getElementById('specs-editor-list');
    const modalTabButtons = document.querySelectorAll('.modal-tab-btn');
    const modalPanelInfo = document.getElementById('modal-panel-info');
    const modalPanelPhotos = document.getElementById('modal-panel-photos');
    const modalPhotoCountEl = document.getElementById('modal-photo-count');
    const modalDropzone = document.getElementById('modal-dropzone');
    const modalFileInput = document.getElementById('modal-file-input');
    const modalPhotoUrlInput = document.getElementById('modal-photo-url');
    const modalPhotoUrlCaptionInput = document.getElementById('modal-photo-url-caption');
    const modalPhotosGrid = document.getElementById('modal-photos-grid');

    // Modal de Confirmação
    const confirmModal = document.getElementById('confirm-modal');
    const confirmTitleEl = document.getElementById('confirm-title');
    const confirmMessageEl = document.getElementById('confirm-message');
    const confirmOkBtn = document.getElementById('confirm-ok');

    // Lightbox
    const lightboxModal = document.getElementById('admin-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    // Toast
    const toastContainer = document.getElementById('toast-container');

    // ==================== UTILITÁRIOS ====================
    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        window.setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.25s ease';
            window.setTimeout(() => toast.remove(), 260);
        }, 3200);
    }

    function openConfirm({ title, message, confirmLabel = 'Confirmar', onConfirm }) {
        confirmTitleEl.textContent = title;
        confirmMessageEl.textContent = message;
        confirmOkBtn.textContent = confirmLabel;
        confirmCallback = onConfirm;
        confirmModal.classList.remove('hidden');
    }

    function closeConfirm() {
        confirmModal.classList.add('hidden');
        confirmCallback = null;
    }

    function openLightbox(src, caption) {
        lightboxImg.src = src;
        lightboxCaption.textContent = caption || '';
        lightboxModal.classList.add('active');
    }

    function closeLightbox() {
        lightboxModal.classList.remove('active');
    }

    function setActiveTab(tabKey) {
        navButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabKey);
        });
        Object.entries(tabSections).forEach(([key, section]) => {
            section.classList.toggle('active', key === tabKey);
        });
        if (tabKey === 'gallery') {
            renderGlobalGallery();
        }
    }

    function setActiveModalTab(tabKey) {
        modalTabButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.modalTab === tabKey);
        });
        modalPanelInfo.classList.toggle('active', tabKey === 'info');
        modalPanelPhotos.classList.toggle('active', tabKey === 'photos');
    }

    // ==================== AUTENTICAÇÃO (Supabase Auth) ====================
    async function initAuth() {
        try {
            const session = await Store.getSession();
            if (session) {
                await showAdminApp(session);
                return;
            }
        } catch (err) {
            console.warn('[Admin] Erro ao verificar sessão:', err.message);
        }
        showLoginView();
    }

    function showLoginView() {
        adminApp.classList.add('hidden');
        loginView.classList.remove('hidden');
        loginPasswordInput.value = '';
        loginErrorEl.classList.add('hidden');
        if (loginEmailInput) {
            loginEmailInput.focus();
        }
    }

    async function showAdminApp(session) {
        loginView.classList.add('hidden');
        adminApp.classList.remove('hidden');
        const rolePill = document.querySelector('.admin-role-pill');
        if (rolePill && session && session.user && session.user.email) {
            rolePill.title = `Logado como ${session.user.email}`;
        }
        populateCategoryControls();
        await reloadAllData();
    }

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        loginErrorEl.classList.add('hidden');
        const email = loginEmailInput.value.trim();
        const password = loginPasswordInput.value;

        loginSubmitBtn.disabled = true;
        loginSubmitBtn.textContent = 'Entrando...';

        try {
            const session = await Store.signIn(email, password);
            await showAdminApp(session);
            showToast('Login realizado com sucesso!', 'success');
        } catch (err) {
            loginErrorEl.textContent = `Erro no login: ${err.message || 'E-mail ou senha inválidos.'}`;
            loginErrorEl.classList.remove('hidden');
            loginPasswordInput.select();
        } finally {
            loginSubmitBtn.disabled = false;
            loginSubmitBtn.textContent = 'Entrar no Painel';
        }
    });

    toggleLoginPasswordBtn.addEventListener('click', () => {
        const isPassword = loginPasswordInput.type === 'password';
        loginPasswordInput.type = isPassword ? 'text' : 'password';
    });

    document.getElementById('btn-logout').addEventListener('click', async () => {
        try {
            await Store.signOut();
        } catch (err) {
            console.warn('[Admin] Erro ao sair:', err.message);
        }
        showLoginView();
        showToast('Sessão encerrada.');
    });

    // ==================== DADOS E RENDERIZAÇÃO ====================
    function populateCategoryControls() {
        // Filtro superior
        const currentFilter = filterCategorySelect.value || 'all';
        filterCategorySelect.innerHTML =
            `<option value="all">Todas as categorias</option>` +
            Store.CATEGORIES.map(c => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.label)}</option>`).join('');
        filterCategorySelect.value = currentFilter;

        // Checkboxes do modal
        projCategoriesGrid.innerHTML = Store.CATEGORIES.map(
            cat => `
                <label class="cat-chip-label">
                    <input type="checkbox" name="proj-categories" value="${escapeHtml(cat.slug)}">
                    <span>${escapeHtml(cat.label)}</span>
                </label>
            `
        ).join('');
    }

    function renderConnectionBadge() {
        const conn = Store.getConnectionStatus();
        if (conn.mode === 'supabase') {
            dbStatusPill.className = 'db-status-pill connected';
            dbStatusText.textContent = 'Supabase Online';
            dbStatusPill.title = 'Conectado ao banco PostgreSQL e Storage do Supabase';
        } else if (conn.mode === 'local') {
            dbStatusPill.className = 'db-status-pill local';
            dbStatusText.textContent = 'Modo Local';
            dbStatusPill.title = conn.lastError
                ? `Usando cache local (${conn.lastError})`
                : 'Usando armazenamento local (rode supabase-setup.sql no SQL Editor do Supabase)';
        } else {
            dbStatusPill.className = 'db-status-pill connecting';
            dbStatusText.textContent = 'Conectando...';
        }
    }

    async function reloadAllData() {
        allProjects = await Store.getProjects();
        renderConnectionBadge();
        await renderStats();
        renderProjectsList();
        populateGalleryProjectSelects();
        renderGlobalGallery();
    }

    async function renderStats() {
        const stats = await Store.getStorageStats(allProjects);
        const conn = Store.getConnectionStatus();
        const usedCats = new Set();
        allProjects.forEach(p => (p.categories || []).forEach(c => usedCats.add(c)));

        statProjectsEl.textContent = stats.totalProjects;
        statProjectsMetaEl.textContent = `${stats.publishedProjects} publicadas · ${stats.draftProjects} rascunho(s)`;
        statPhotosEl.textContent = stats.totalPhotos;
        statCategoriesEl.textContent = usedCats.size;

        const sizeText = stats.approxKB >= 1024 ? `${stats.approxMB} MB` : `${stats.approxKB} KB`;
        if (conn.mode === 'supabase') {
            statStorageEl.textContent = 'Supabase';
            statStorageMetaEl.textContent = `PostgreSQL conectado · ${sizeText}`;
        } else {
            statStorageEl.textContent = 'Local';
            statStorageMetaEl.textContent = `Cache offline (${sizeText}) · execute supabase-setup.sql`;
        }
    }

    function renderProjectsList() {
        const query = filterSearchInput.value.trim().toLowerCase();
        const catFilter = filterCategorySelect.value;
        const statusFilter = filterStatusSelect.value;

        const filtered = allProjects.filter(proj => {
            if (statusFilter === 'published' && proj.published === false) return false;
            if (statusFilter === 'draft' && proj.published !== false) return false;
            if (catFilter !== 'all' && !(proj.categories || []).includes(catFilter)) return false;
            if (query) {
                const hay = `${proj.title} ${proj.location} ${proj.description}`.toLowerCase();
                if (!hay.includes(query)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            const isTableEmpty = allProjects.length === 0;
            projectsListEl.innerHTML = `
                <div class="empty-state-box">
                    <h3>${isTableEmpty ? 'Nenhuma obra cadastrada no Supabase ainda' : 'Nenhuma obra encontrada'}</h3>
                    <p>${isTableEmpty
                        ? 'Você pode cadastrar uma nova obra manualmente ou enviar agora as 4 obras iniciais e todas as fotos delas para o Supabase.'
                        : 'Cadastre uma nova obra ou ajuste os filtros de busca acima.'}</p>
                    <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
                        <button type="button" class="btn btn-primary" id="btn-empty-add">+ Adicionar Obra</button>
                        ${isTableEmpty
                            ? '<button type="button" class="btn btn-secondary" id="btn-empty-migrate">Enviar Obras Iniciais e Fotos p/ Supabase</button>'
                            : ''}
                    </div>
                </div>
            `;
            const emptyBtn = document.getElementById('btn-empty-add');
            if (emptyBtn) emptyBtn.addEventListener('click', () => openProjectModal(null));
            const emptyMigrateBtn = document.getElementById('btn-empty-migrate');
            if (emptyMigrateBtn) emptyMigrateBtn.addEventListener('click', () => triggerSupabaseMigration());
            return;
        }

        projectsListEl.innerHTML = filtered
            .map((proj) => {
                const realIdx = allProjects.findIndex(p => p.id === proj.id);
                const coverPhoto = proj.photos && proj.photos.length > 0 ? proj.photos[0].src : 'images/obra-pc.jpeg';
                const photoCount = proj.photos ? proj.photos.length : 0;
                const isPublished = proj.published !== false;
                const tagsHtml = (proj.tags || [])
                    .map(t => `<span class="pill-tag">${escapeHtml(t.label)}</span>`)
                    .join('');

                return `
                    <article class="admin-project-card" data-id="${escapeHtml(proj.id)}">
                        <div class="admin-project-cover">
                            <img src="${escapeHtml(coverPhoto)}" alt="${escapeHtml(proj.title)}">
                            <div class="cover-badges-top">
                                <span class="status-badge ${isPublished ? 'status-published' : 'status-draft'}">
                                    ${isPublished ? 'Publicado' : 'Rascunho'}
                                </span>
                                <span class="photo-count-badge">
                                    ${photoCount} ${photoCount === 1 ? 'foto' : 'fotos'}
                                </span>
                            </div>
                        </div>

                        <div class="admin-project-body">
                            ${tagsHtml ? `<div class="admin-tags-row">${tagsHtml}</div>` : ''}
                            <h3 class="admin-project-title">${escapeHtml(proj.title)}</h3>
                            ${proj.location ? `
                                <div class="admin-project-loc">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2d8dff" stroke-width="2">
                                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                        <circle cx="12" cy="10" r="3"></circle>
                                    </svg>
                                    <span>${escapeHtml(proj.location)}</span>
                                </div>
                            ` : ''}
                            <p class="admin-project-desc">${escapeHtml(proj.description || 'Sem descrição cadastrada.')}</p>
                        </div>

                        <div class="admin-project-footer">
                            <div class="card-action-group">
                                <button type="button" class="btn btn-secondary btn-xs" data-action="edit" data-id="${escapeHtml(proj.id)}">Editar Obra</button>
                                <button type="button" class="btn btn-ghost btn-xs" data-action="photos" data-id="${escapeHtml(proj.id)}">Fotos (${photoCount})</button>
                                <button type="button" class="btn btn-ghost btn-xs" data-action="toggle-status" data-id="${escapeHtml(proj.id)}">
                                    ${isPublished ? 'Ocultar' : 'Publicar'}
                                </button>
                            </div>
                            <div class="card-action-group">
                                <button type="button" class="btn btn-ghost btn-xs" data-action="move-up" data-id="${escapeHtml(proj.id)}"
                                    title="Mover para cima" ${realIdx === 0 ? 'disabled' : ''}>↑</button>
                                <button type="button" class="btn btn-ghost btn-xs" data-action="move-down" data-id="${escapeHtml(proj.id)}"
                                    title="Mover para baixo" ${realIdx === allProjects.length - 1 ? 'disabled' : ''}>↓</button>
                                <button type="button" class="btn btn-danger-ghost btn-xs" data-action="delete" data-id="${escapeHtml(proj.id)}">Excluir</button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    // Delegação de eventos dos cards de Obras
    projectsListEl.addEventListener('click', async (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.dataset.action;
        const id = btn.dataset.id;
        const project = allProjects.find(p => p.id === id);
        if (!project) return;

        if (action === 'edit') {
            openProjectModal(project, 'info');
        } else if (action === 'photos') {
            openProjectModal(project, 'photos');
        } else if (action === 'toggle-status') {
            await Store.saveProject({ ...project, published: !(project.published !== false) });
            await reloadAllData();
            showToast(
                project.published !== false
                    ? `"${project.title}" movida para Rascunho.`
                    : `"${project.title}" publicada no site!`,
                'success'
            );
        } else if (action === 'move-up') {
            await Store.reorderProject(id, 'up');
            await reloadAllData();
        } else if (action === 'move-down') {
            await Store.reorderProject(id, 'down');
            await reloadAllData();
        } else if (action === 'delete') {
            openConfirm({
                title: 'Excluir Obra',
                message: `Tem certeza que deseja excluir permanentemente a obra "${project.title}" e todas as suas ${project.photos.length} foto(s)?`,
                confirmLabel: 'Sim, Excluir',
                onConfirm: async () => {
                    await Store.deleteProject(id);
                    await reloadAllData();
                    showToast('Obra excluída com sucesso.', 'success');
                }
            });
        }
    });

    // ==================== MODAL DE CRIAÇÃO / EDIÇÃO DE OBRA ====================
    function openProjectModal(project, initialTab = 'info') {
        const isEdit = Boolean(project);
        modalTitleEl.textContent = isEdit ? 'Editar Obra' : 'Adicionar Nova Obra';
        projIdInput.value = isEdit ? project.id : '';
        projTitleInput.value = isEdit ? project.title : '';
        projLocationInput.value = isEdit ? project.location : '';
        projDescInput.value = isEdit ? project.description : '';
        projWhatsappInput.value = isEdit ? project.whatsappMessage || '' : '';
        projPublishedSelect.value = isEdit ? String(project.published !== false) : 'true';

        // Categorias
        const selectedCats = new Set(isEdit ? project.categories || [] : []);
        projCategoriesGrid.querySelectorAll('input[name="proj-categories"]').forEach(cb => {
            cb.checked = selectedCats.has(cb.value);
        });

        // Especificações técnicas
        draftSpecs = isEdit && Array.isArray(project.specs) && project.specs.length > 0
            ? project.specs.map(s => ({ label: s.label, value: s.value }))
            : [
                { label: 'Área Instalada', value: '' },
                { label: 'Tipo de Vidro', value: '' },
                { label: 'Perfileria / Material', value: '' },
                { label: 'Ano de Entrega', value: String(new Date().getFullYear()) }
            ];
        renderSpecsEditor();

        // Fotos
        draftPhotos = isEdit && Array.isArray(project.photos)
            ? project.photos.map(p => ({ ...p }))
            : [];
        modalPhotoUrlInput.value = '';
        modalPhotoUrlCaptionInput.value = '';
        renderModalPhotos();

        setActiveModalTab(initialTab);
        projectModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeProjectModal() {
        projectModal.classList.add('hidden');
        document.body.style.overflow = '';
    }

    function renderSpecsEditor() {
        specsEditorList.innerHTML = draftSpecs
            .map((spec, idx) => `
                <div class="spec-edit-row" data-spec-index="${idx}">
                    <input type="text" class="spec-label-input" placeholder="Rótulo (ex.: Área Instalada)" value="${escapeHtml(spec.label)}">
                    <input type="text" class="spec-value-input" placeholder="Valor (ex.: 2.400 m²)" value="${escapeHtml(spec.value)}">
                    <button type="button" class="btn btn-danger-ghost btn-xs" data-remove-spec="${idx}" title="Remover campo">&times;</button>
                </div>
            `)
            .join('');
    }

    specsEditorList.addEventListener('input', (e) => {
        const row = e.target.closest('.spec-edit-row');
        if (!row) return;
        const idx = Number(row.dataset.specIndex);
        if (e.target.classList.contains('spec-label-input')) {
            draftSpecs[idx].label = e.target.value;
        } else if (e.target.classList.contains('spec-value-input')) {
            draftSpecs[idx].value = e.target.value;
        }
    });

    specsEditorList.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-remove-spec]');
        if (!btn) return;
        const idx = Number(btn.dataset.removeSpec);
        draftSpecs.splice(idx, 1);
        renderSpecsEditor();
    });

    document.getElementById('btn-add-spec').addEventListener('click', () => {
        draftSpecs.push({ label: '', value: '' });
        renderSpecsEditor();
    });

    // Fotos dentro do Modal
    function renderModalPhotos() {
        modalPhotoCountEl.textContent = draftPhotos.length;

        if (draftPhotos.length === 0) {
            modalPhotosGrid.innerHTML = `
                <div class="empty-state-box" style="padding: 28px 16px;">
                    <p style="margin:0;">Nenhuma foto adicionada ainda. Envie imagens acima ou cole uma URL.</p>
                </div>
            `;
            return;
        }

        modalPhotosGrid.innerHTML = draftPhotos
            .map((photo, idx) => `
                <div class="photo-edit-card" data-photo-idx="${idx}">
                    <div class="photo-edit-thumb" data-zoom-idx="${idx}" title="Clique para ampliar">
                        <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || 'Foto da obra')}">
                        ${idx === 0 ? '<span class="cover-ribbon">CAPA</span>' : ''}
                    </div>
                    <div class="photo-edit-body">
                        <input type="text" class="photo-caption-input" data-caption-idx="${idx}"
                            placeholder="Legenda da foto..." value="${escapeHtml(photo.caption || '')}">
                        <div class="photo-edit-controls">
                            <div class="photo-order-btns">
                                <button type="button" class="btn btn-ghost btn-xs" data-photo-move="left" data-idx="${idx}"
                                    title="Mover para esquerda" ${idx === 0 ? 'disabled' : ''}>←</button>
                                <button type="button" class="btn btn-ghost btn-xs" data-photo-move="right" data-idx="${idx}"
                                    title="Mover para direita" ${idx === draftPhotos.length - 1 ? 'disabled' : ''}>→</button>
                                ${idx > 0
                                    ? `<button type="button" class="btn btn-secondary btn-xs" data-photo-cover="${idx}" title="Definir como capa">Capa</button>`
                                    : ''}
                            </div>
                            <button type="button" class="btn btn-danger-ghost btn-xs" data-photo-delete="${idx}">Excluir</button>
                        </div>
                    </div>
                </div>
            `)
            .join('');
    }

    modalPhotosGrid.addEventListener('input', (e) => {
        if (e.target.classList.contains('photo-caption-input')) {
            const idx = Number(e.target.dataset.captionIdx);
            if (draftPhotos[idx]) {
                draftPhotos[idx].caption = e.target.value;
            }
        }
    });

    modalPhotosGrid.addEventListener('click', (e) => {
        const zoomEl = e.target.closest('[data-zoom-idx]');
        if (zoomEl) {
            const idx = Number(zoomEl.dataset.zoomIdx);
            const p = draftPhotos[idx];
            if (p) openLightbox(p.src, p.caption);
            return;
        }

        const delBtn = e.target.closest('button[data-photo-delete]');
        if (delBtn) {
            const idx = Number(delBtn.dataset.photoDelete);
            draftPhotos.splice(idx, 1);
            renderModalPhotos();
            showToast('Foto removida da obra.');
            return;
        }

        const coverBtn = e.target.closest('button[data-photo-cover]');
        if (coverBtn) {
            const idx = Number(coverBtn.dataset.photoCover);
            const [item] = draftPhotos.splice(idx, 1);
            draftPhotos.unshift(item);
            renderModalPhotos();
            showToast('Foto definida como capa!', 'success');
            return;
        }

        const moveBtn = e.target.closest('button[data-photo-move]');
        if (moveBtn) {
            const idx = Number(moveBtn.dataset.idx);
            const dir = moveBtn.dataset.photoMove;
            const target = dir === 'left' ? idx - 1 : idx + 1;
            if (target >= 0 && target < draftPhotos.length) {
                const temp = draftPhotos[idx];
                draftPhotos[idx] = draftPhotos[target];
                draftPhotos[target] = temp;
                renderModalPhotos();
            }
        }
    });

    async function handleFilesForModal(files) {
        const fileArray = Array.from(files || []).filter(f => f.type.startsWith('image/'));
        if (fileArray.length === 0) {
            showToast('Selecione arquivos de imagem válidos (JPG, PNG, WEBP).', 'error');
            return;
        }

        isUploadingPhotos = true;
        saveProjectBtn.disabled = true;
        saveProjectBtn.textContent = 'Enviando fotos...';
        showToast(`Enviando ${fileArray.length} foto(s)...`);

        const targetId = projIdInput.value || 'nova-obra';
        let added = 0;
        for (const file of fileArray) {
            try {
                const uploaded = await Store.uploadPhotoFile(file, targetId, projTitleInput.value.trim());
                draftPhotos.push(uploaded);
                added++;
            } catch (err) {
                showToast(`Erro em "${file.name}": ${err.message}`, 'error');
            }
        }

        isUploadingPhotos = false;
        saveProjectBtn.disabled = false;
        saveProjectBtn.textContent = 'Salvar Obra';
        renderConnectionBadge();

        if (added > 0) {
            renderModalPhotos();
            showToast(`${added} foto(s) adicionada(s)! Clique em "Salvar Obra" para confirmar.`, 'success');
        }
    }

    // Dropzone do Modal
    modalDropzone.addEventListener('click', () => modalFileInput.click());
    modalFileInput.addEventListener('change', (e) => {
        handleFilesForModal(e.target.files);
        modalFileInput.value = '';
    });
    modalDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        modalDropzone.classList.add('dragover');
    });
    modalDropzone.addEventListener('dragleave', () => modalDropzone.classList.remove('dragover'));
    modalDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        modalDropzone.classList.remove('dragover');
        handleFilesForModal(e.dataTransfer.files);
    });

    // Adicionar foto por URL no Modal
    document.getElementById('btn-add-photo-url').addEventListener('click', () => {
        const url = modalPhotoUrlInput.value.trim();
        const caption = modalPhotoUrlCaptionInput.value.trim();
        if (!url || (!url.startsWith('http://') && !url.startsWith('https://') && !url.startsWith('images/'))) {
            showToast('Informe uma URL válida começando com http://, https:// ou images/.', 'error');
            return;
        }
        draftPhotos.push({
            id: Store.generateId('ph'),
            src: url,
            alt: caption || projTitleInput.value || 'Foto da obra',
            caption
        });
        modalPhotoUrlInput.value = '';
        modalPhotoUrlCaptionInput.value = '';
        renderModalPhotos();
        showToast('Foto adicionada via URL!', 'success');
    });

    // Salvar Formulário da Obra
    projectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (isUploadingPhotos) {
            showToast('Aguarde o término do envio das fotos.', 'error');
            return;
        }
        const title = projTitleInput.value.trim();
        const location = projLocationInput.value.trim();

        if (!title) {
            setActiveModalTab('info');
            projTitleInput.focus();
            showToast('Preencha o Título da obra.', 'error');
            return;
        }

        const categories = Array.from(
            projCategoriesGrid.querySelectorAll('input[name="proj-categories"]:checked')
        ).map(cb => cb.value);

        const tags = categories.map((slug, idx) => {
            const cat = Store.CATEGORIES.find(c => c.slug === slug);
            return {
                label: cat ? cat.label : slug,
                variant: cat ? cat.pillClass : idx % 2 === 0 ? 'pill-cyan' : 'pill-blue'
            };
        });

        const cleanSpecs = draftSpecs.filter(s => s.label.trim() && s.value.trim());

        try {
            await Store.saveProject({
                id: projIdInput.value || undefined,
                title,
                location,
                categories,
                tags,
                description: projDescInput.value.trim(),
                specs: cleanSpecs,
                whatsappMessage: projWhatsappInput.value.trim(),
                published: projPublishedSelect.value === 'true',
                photos: draftPhotos
            });

            closeProjectModal();
            await reloadAllData();
            showToast(
                projIdInput.value ? 'Obra atualizada com sucesso!' : 'Nova obra cadastrada com sucesso!',
                'success'
            );
        } catch (err) {
            showToast(err.message || 'Erro ao salvar a obra.', 'error');
        }
    });

    // ==================== ABA 2: GALERIA RÁPIDA ====================
    function populateGalleryProjectSelects() {
        const prevTarget = galleryTargetSelect.value;
        const prevFilter = galleryFilterSelect.value || 'all';

        if (allProjects.length === 0) {
            galleryTargetSelect.innerHTML = `<option value="">Cadastre uma obra primeiro</option>`;
        } else {
            galleryTargetSelect.innerHTML = allProjects
                .map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.title)}</option>`)
                .join('');
            if (allProjects.some(p => p.id === prevTarget)) {
                galleryTargetSelect.value = prevTarget;
            }
        }

        galleryFilterSelect.innerHTML =
            `<option value="all">Todas as obras</option>` +
            allProjects.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.title)}</option>`).join('');
        if (prevFilter === 'all' || allProjects.some(p => p.id === prevFilter)) {
            galleryFilterSelect.value = prevFilter;
        }
    }

    function renderGlobalGallery() {
        const selectedProjId = galleryFilterSelect.value || 'all';
        const items = [];

        allProjects.forEach(proj => {
            if (selectedProjId !== 'all' && proj.id !== selectedProjId) return;
            (proj.photos || []).forEach((photo, idx) => {
                items.push({ project: proj, photo, idx });
            });
        });

        galleryCountLabel.textContent = `${items.length} ${items.length === 1 ? 'foto' : 'fotos'}`;

        if (items.length === 0) {
            globalGalleryGrid.innerHTML = `
                <div class="empty-state-box">
                    <h3>Nenhuma foto nesta visualização</h3>
                    <p>Use a área de envio acima para adicionar fotos diretamente a uma obra.</p>
                </div>
            `;
            return;
        }

        globalGalleryGrid.innerHTML = items
            .map(({ project, photo, idx }) => `
                <div class="gallery-photo-card">
                    <div class="gallery-photo-thumb" data-g-zoom-src="${escapeHtml(photo.src)}" data-g-zoom-cap="${escapeHtml(photo.caption || project.title)}">
                        <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || project.title)}">
                        ${idx === 0 ? '<span class="cover-ribbon">CAPA</span>' : ''}
                    </div>
                    <div class="gallery-photo-meta">
                        <span class="gallery-photo-project">${escapeHtml(project.title)}</span>
                        <p class="gallery-photo-caption">${escapeHtml(photo.caption || 'Sem legenda')}</p>
                    </div>
                    <div class="gallery-photo-actions">
                        ${idx > 0
                            ? `<button type="button" class="btn btn-ghost btn-xs" data-g-cover="${escapeHtml(project.id)}" data-photo-id="${escapeHtml(photo.id)}">Definir Capa</button>`
                            : `<span style="font-size:0.75rem;color:#6f86a3;">Foto Principal</span>`}
                        <button type="button" class="btn btn-danger-ghost btn-xs" data-g-delete="${escapeHtml(project.id)}" data-photo-id="${escapeHtml(photo.id)}">Excluir Foto</button>
                    </div>
                </div>
            `)
            .join('');
    }

    async function handleQuickGalleryFiles(files) {
        const targetProjectId = galleryTargetSelect.value;
        const targetProject = allProjects.find(p => p.id === targetProjectId);
        if (!targetProject) {
            showToast('Crie ou selecione uma obra antes de enviar fotos.', 'error');
            return;
        }

        const fileArray = Array.from(files || []).filter(f => f.type.startsWith('image/'));
        if (fileArray.length === 0) {
            showToast('Selecione arquivos de imagem válidos.', 'error');
            return;
        }

        const defaultCaption = galleryQuickCaptionInput.value.trim();
        const newPhotos = [...(targetProject.photos || [])];
        let added = 0;

        showToast(`Enviando ${fileArray.length} foto(s) para "${targetProject.title}"...`);

        for (const file of fileArray) {
            try {
                const uploaded = await Store.uploadPhotoFile(
                    file,
                    targetProject.id,
                    defaultCaption || targetProject.title
                );
                uploaded.caption = defaultCaption;
                newPhotos.push(uploaded);
                added++;
            } catch (err) {
                showToast(`Erro ao processar "${file.name}": ${err.message}`, 'error');
            }
        }

        if (added > 0) {
            try {
                await Store.saveProject({ ...targetProject, photos: newPhotos });
                galleryQuickCaptionInput.value = '';
                await reloadAllData();
                showToast(`${added} foto(s) adicionada(s) à obra "${targetProject.title}"!`, 'success');
            } catch (err) {
                showToast(err.message || 'Erro ao salvar fotos.', 'error');
            }
        }
    }

    galleryDropzone.addEventListener('click', () => galleryFileInput.click());
    galleryFileInput.addEventListener('change', (e) => {
        handleQuickGalleryFiles(e.target.files);
        galleryFileInput.value = '';
    });
    galleryDropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        galleryDropzone.classList.add('dragover');
    });
    galleryDropzone.addEventListener('dragleave', () => galleryDropzone.classList.remove('dragover'));
    galleryDropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        galleryDropzone.classList.remove('dragover');
        handleQuickGalleryFiles(e.dataTransfer.files);
    });

    galleryFilterSelect.addEventListener('change', renderGlobalGallery);

    globalGalleryGrid.addEventListener('click', async (e) => {
        const zoomEl = e.target.closest('[data-g-zoom-src]');
        if (zoomEl) {
            openLightbox(zoomEl.dataset.gZoomSrc, zoomEl.dataset.gZoomCap);
            return;
        }

        const coverBtn = e.target.closest('button[data-g-cover]');
        if (coverBtn) {
            const proj = allProjects.find(p => p.id === coverBtn.dataset.gCover);
            if (!proj) return;
            const photoId = coverBtn.dataset.photoId;
            const idx = proj.photos.findIndex(ph => ph.id === photoId);
            if (idx > 0) {
                const updatedPhotos = [...proj.photos];
                const [item] = updatedPhotos.splice(idx, 1);
                updatedPhotos.unshift(item);
                await Store.saveProject({ ...proj, photos: updatedPhotos });
                await reloadAllData();
                showToast('Foto definida como capa da obra!', 'success');
            }
            return;
        }

        const delBtn = e.target.closest('button[data-g-delete]');
        if (delBtn) {
            const proj = allProjects.find(p => p.id === delBtn.dataset.gDelete);
            if (!proj) return;
            const photoId = delBtn.dataset.photoId;
            openConfirm({
                title: 'Excluir Foto',
                message: `Deseja remover esta foto da obra "${proj.title}"?`,
                confirmLabel: 'Excluir Foto',
                onConfirm: async () => {
                    const updatedPhotos = (proj.photos || []).filter(ph => ph.id !== photoId);
                    await Store.saveProject({ ...proj, photos: updatedPhotos });
                    await reloadAllData();
                    showToast('Foto excluída com sucesso.', 'success');
                }
            });
        }
    });

    // ==================== ABA 3: SEGURANÇA & BACKUP ====================
    const passwordForm = document.getElementById('password-form');
    const passwordMsg = document.getElementById('password-msg');

    passwordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        passwordMsg.classList.add('hidden');
        const current = document.getElementById('current-password').value;
        const next = document.getElementById('new-password').value;
        const confirm = document.getElementById('confirm-password').value;

        if (next !== confirm) {
            passwordMsg.textContent = 'A confirmação da nova senha não confere.';
            passwordMsg.className = 'form-feedback error';
            return;
        }

        try {
            await Store.changePassword(current, next);
            passwordForm.reset();
            passwordMsg.textContent = 'Senha alterada com sucesso!';
            passwordMsg.className = 'form-feedback success';
            showToast('Senha do painel atualizada!', 'success');
        } catch (err) {
            passwordMsg.textContent = err.message;
            passwordMsg.className = 'form-feedback error';
        }
    });

    async function runSupabaseMigration() {
        const migrateBtn = document.getElementById('btn-migrate-supabase');
        const progressWrap = document.getElementById('migrate-progress-wrap');
        const progressBar = document.getElementById('migrate-progress-bar');
        const progressText = document.getElementById('migrate-progress-text');

        setActiveTab('settings');
        migrateBtn.disabled = true;
        migrateBtn.textContent = 'Enviando imagens...';
        progressWrap.classList.remove('hidden');
        progressBar.style.width = '4%';
        progressText.textContent = 'Iniciando envio das obras e fotos para o Supabase...';

        try {
            const result = await Store.migrateAllImagesToSupabase({
                includeDefaultsIfEmpty: true,
                onProgress: ({ current, total, text }) => {
                    const pct = total > 0 ? Math.max(5, Math.round((current / total) * 100)) : 100;
                    progressBar.style.width = `${pct}%`;
                    progressText.textContent = text;
                }
            });

            progressBar.style.width = '100%';
            await reloadAllData();

            if (result.failedPhotos === 0 && result.errors.length === 0) {
                const msg =
                    result.schemaMode === 'basic'
                        ? `Concluído! ${result.savedProjects} obra(s) e ${result.uploadedPhotos} foto(s) enviadas ao Supabase. (Rode supabase-setup.sql para salvar também múltiplas fotos por obra no carrossel.)`
                        : `Concluído! ${result.savedProjects} obra(s) salvas na tabela e ${result.uploadedPhotos} foto(s) enviadas ao bucket fortunato-image.`;
                progressText.textContent = msg;
                showToast(msg, 'success');
            } else {
                const firstErr = result.errors[0] || 'Verifique permissões/políticas no Supabase.';
                progressText.textContent = `Finalizado com alertas: ${result.savedProjects}/${result.totalProjects} obras salvas, ${result.uploadedPhotos} fotos enviadas, ${result.failedPhotos} falha(s). (${firstErr})`;
                showToast(`Envio concluído com ${result.errors.length} alerta(s): ${firstErr}`, 'error');
            }
        } catch (err) {
            progressText.textContent = `Erro no envio: ${err.message}`;
            showToast(`Erro ao enviar para o Supabase: ${err.message}`, 'error');
        } finally {
            migrateBtn.disabled = false;
            migrateBtn.textContent = 'Enviar Obras e Imagens para o Supabase';
        }
    }

    function triggerSupabaseMigration() {
        openConfirm({
            title: 'Enviar Obras e Imagens para o Supabase',
            message:
                'Todas as fotos das obras (ou das 4 obras iniciais, caso o banco esteja vazio) serão enviadas para o bucket "fortunato-image" e os registros salvos na tabela "grupo-fortunato". Deseja continuar?',
            confirmLabel: 'Enviar Agora',
            onConfirm: runSupabaseMigration
        });
    }

    document.getElementById('btn-migrate-supabase').addEventListener('click', triggerSupabaseMigration);

    document.getElementById('btn-sync-supabase').addEventListener('click', async () => {
        const syncBtn = document.getElementById('btn-sync-supabase');
        syncBtn.disabled = true;
        syncBtn.textContent = 'Sincronizando...';
        try {
            await Store.syncToSupabase();
            await reloadAllData();
            const conn = Store.getConnectionStatus();
            if (conn.mode === 'supabase') {
                showToast('Dados sincronizados com o Supabase com sucesso!', 'success');
            } else {
                showToast(
                    `Não foi possível conectar ao Supabase (${conn.lastError || 'execute supabase-setup.sql no SQL Editor'}).`,
                    'error'
                );
            }
        } finally {
            syncBtn.disabled = false;
            syncBtn.textContent = 'Sincronizar com Supabase';
        }
    });

    document.getElementById('btn-export-backup').addEventListener('click', async () => {
        const backup = await Store.exportBackup();
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateTag = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `fortunato-obras-backup-${dateTag}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        showToast('Backup JSON baixado com sucesso!', 'success');
    });

    document.getElementById('input-import-backup').addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const parsed = JSON.parse(reader.result);
                if (!parsed || !Array.isArray(parsed.projects)) {
                    throw new Error('Estrutura de backup inválida.');
                }
                openConfirm({
                    title: 'Importar Backup',
                    message: `Isso substituirá as obras atuais pelas ${parsed.projects.length} obra(s) contidas no arquivo "${file.name}". Deseja continuar?`,
                    confirmLabel: 'Importar Agora',
                    onConfirm: async () => {
                        await Store.importBackup(parsed);
                        await reloadAllData();
                        showToast('Backup importado com sucesso!', 'success');
                    }
                });
            } catch (err) {
                showToast(`Erro ao ler backup: ${err.message}`, 'error');
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    });

    document.getElementById('btn-reset-defaults').addEventListener('click', () => {
        openConfirm({
            title: 'Restaurar Obras Padrão',
            message: 'Todas as obras adicionadas ou editadas serão removidas e as 4 obras originais do site serão restauradas. Continuar?',
            confirmLabel: 'Restaurar Padrão',
            onConfirm: async () => {
                await Store.resetToDefaults();
                await reloadAllData();
                showToast('Obras padrão restauradas.', 'success');
            }
        });
    });

    // ==================== EVENTOS GERAIS ====================
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => setActiveTab(btn.dataset.tab));
    });

    modalTabButtons.forEach(btn => {
        btn.addEventListener('click', () => setActiveModalTab(btn.dataset.modalTab));
    });

    document.getElementById('btn-new-project-top').addEventListener('click', () => openProjectModal(null));
    document.getElementById('btn-new-project-bar').addEventListener('click', () => openProjectModal(null));
    document.getElementById('btn-close-modal').addEventListener('click', closeProjectModal);
    document.getElementById('btn-cancel-modal').addEventListener('click', closeProjectModal);

    projectModal.addEventListener('click', (e) => {
        if (e.target === projectModal) closeProjectModal();
    });

    document.getElementById('confirm-close').addEventListener('click', closeConfirm);
    document.getElementById('confirm-cancel').addEventListener('click', closeConfirm);
    confirmModal.addEventListener('click', (e) => {
        if (e.target === confirmModal) closeConfirm();
    });
    confirmOkBtn.addEventListener('click', async () => {
        const cb = confirmCallback;
        closeConfirm();
        if (typeof cb === 'function') {
            await cb();
        }
    });

    document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
    lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (lightboxModal.classList.contains('active')) {
                closeLightbox();
            } else if (!confirmModal.classList.contains('hidden')) {
                closeConfirm();
            } else if (!projectModal.classList.contains('hidden')) {
                closeProjectModal();
            }
        }
    });

    filterSearchInput.addEventListener('input', renderProjectsList);
    filterCategorySelect.addEventListener('change', renderProjectsList);
    filterStatusSelect.addEventListener('change', renderProjectsList);

    // Inicialização
    initAuth();
