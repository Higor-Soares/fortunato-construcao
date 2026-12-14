import { FortunatoStore } from './projects-store.js';

const header = document.querySelector('header');

const handleScroll = () => {
    if (header) {
        header.classList.toggle('header-scrolled', window.scrollY > 20);
    }
};

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function buildProjectCardHtml(project, index) {
    const categoriesAttr = escapeHtml((project.categories || []).join(' '));
    const photos = Array.isArray(project.photos) && project.photos.length > 0
        ? project.photos
        : [
            {
                src: 'images/obra-pc.jpeg',
                alt: project.title,
                caption: 'Imagem em breve'
            }
        ];

    const slidesHtml = photos
        .map((photo, idx) => `
            <div class="carousel-slide${idx === 0 ? ' active' : ''}">
                <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt || project.title)}">
                ${photo.caption ? `<span class="slide-caption">${escapeHtml(photo.caption)}</span>` : ''}
            </div>
        `)
        .join('');

    const dotsHtml = photos.length > 1
        ? photos
            .map((_, idx) => `<button class="dot${idx === 0 ? ' active' : ''}" data-index="${idx}" aria-label="Ir para foto ${idx + 1}"></button>`)
            .join('')
        : '';

    const navArrowsHtml = photos.length > 1
        ? `
            <button class="carousel-arrow prev" aria-label="Foto Anterior">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M15 18l-6-6 6-6" />
                </svg>
            </button>
            <button class="carousel-arrow next" aria-label="Próxima Foto">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                    <path d="M9 18l6-6-6-6" />
                </svg>
            </button>
            <div class="carousel-counter"><span class="current-slide">1</span> / <span class="total-slides">${photos.length}</span></div>
            <div class="carousel-dots">${dotsHtml}</div>
        `
        : `<div class="carousel-counter"><span class="current-slide">1</span> / <span class="total-slides">1</span></div>`;

    const tagsHtml = (project.tags || [])
        .map(tag => `<span class="project-pill ${escapeHtml(tag.variant || 'pill-cyan')}">${escapeHtml(tag.label)}</span>`)
        .join('');

    const specsHtml = (project.specs || []).length > 0
        ? `
            <div class="project-specs-grid">
                ${project.specs
                    .map(spec => `
                        <div class="spec-item">
                            <span class="spec-label">${escapeHtml(spec.label)}</span>
                            <strong class="spec-value">${escapeHtml(spec.value)}</strong>
                        </div>
                    `)
                    .join('')}
            </div>
        `
        : '';

    const whatsappText = encodeURIComponent(
        project.whatsappMessage || `Olá! Gostaria de um orçamento similar ao projeto ${project.title}.`
    );

    return `
        <article class="project-detail-card" data-category="${categoriesAttr}" data-project-id="${escapeHtml(project.id)}">
            <div class="project-carousel-wrapper">
                <div class="carousel" data-carousel-id="p${index + 1}">
                    <div class="carousel-track">
                        ${slidesHtml}
                    </div>
                    ${navArrowsHtml}
                </div>
            </div>

            <div class="project-detail-content">
                ${tagsHtml ? `<div class="project-tags">${tagsHtml}</div>` : ''}
                <h2 class="project-title">${escapeHtml(project.title)}</h2>
                ${project.location ? `
                    <div class="project-location">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2d8dff" stroke-width="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>${escapeHtml(project.location)}</span>
                    </div>
                ` : ''}

                ${project.description ? `<p class="project-description">${escapeHtml(project.description)}</p>` : ''}

                ${specsHtml}

                <div class="project-actions">
                    <a href="https://wa.me/5515998033860?text=${whatsappText}" target="_blank" rel="noopener" class="btn-primary">
                        Solicitar Orçamento Similar
                    </a>
                </div>
            </div>
        </article>
    `;
}

function initCarouselsAndLightbox() {
    const carousels = document.querySelectorAll('.carousel');
    carousels.forEach(carousel => {
        const slides = carousel.querySelectorAll('.carousel-slide');
        const dots = carousel.querySelectorAll('.carousel-dots .dot');
        const counterEl = carousel.querySelector('.current-slide');
        const prevBtn = carousel.querySelector('.carousel-arrow.prev');
        const nextBtn = carousel.querySelector('.carousel-arrow.next');
        let currentIndex = 0;

        const updateCarousel = (index) => {
            if (slides.length === 0) return;
            if (index < 0) index = slides.length - 1;
            if (index >= slides.length) index = 0;
            currentIndex = index;

            slides.forEach((slide, idx) => {
                slide.classList.toggle('active', idx === currentIndex);
            });

            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === currentIndex);
            });

            if (counterEl) {
                counterEl.textContent = currentIndex + 1;
            }
        };

        if (prevBtn) {
            prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                updateCarousel(currentIndex - 1);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                updateCarousel(currentIndex + 1);
            });
        }

        dots.forEach((dot, idx) => {
            dot.addEventListener('click', (e) => {
                e.stopPropagation();
                updateCarousel(idx);
            });
        });

        if (slides.length > 1) {
            window.setInterval(() => updateCarousel(currentIndex + 1), 5000);
        }

        // Click photo to open Lightbox Modal
        slides.forEach(slide => {
            const img = slide.querySelector('img');
            if (img) {
                img.addEventListener('click', () => {
                    let modal = document.querySelector('.lightbox-modal');
                    if (!modal) {
                        modal = document.createElement('div');
                        modal.className = 'lightbox-modal';
                        modal.innerHTML = `
                            <div class="lightbox-content">
                                <button class="lightbox-close" aria-label="Fechar">&times;</button>
                                <img src="" alt="Foto Ampliada">
                            </div>
                        `;
                        document.body.appendChild(modal);

                        modal.querySelector('.lightbox-close').addEventListener('click', () => {
                            modal.classList.remove('active');
                        });
                        modal.addEventListener('click', (e) => {
                            if (e.target === modal) modal.classList.remove('active');
                        });
                    }
                    modal.querySelector('img').src = img.src;
                    modal.classList.add('active');
                });
            }
        });
    });
}

function initPortfolioFilters() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-detail-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const category = btn.dataset.category;

            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            projectCards.forEach(card => {
                const cardCategories = (card.dataset.category || '').split(/\s+/).filter(Boolean);
                if (category === 'all' || cardCategories.includes(category)) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        });
    });
}

async function renderDynamicPortfolio() {
    const container = document.querySelector('.portfolio-container');
    if (!container || !FortunatoStore) {
        initCarouselsAndLightbox();
        initPortfolioFilters();
        return;
    }

    try {
        const projects = await FortunatoStore.getProjects({ onlyPublished: true });

        // Atualiza botões de filtro dinamicamente com as categorias em uso
        const filterContainer = document.querySelector('.filter-container');
        if (filterContainer) {
            const usedCategories = new Set();
            projects.forEach(p => (p.categories || []).forEach(c => usedCategories.add(c)));

            const categoryDefs = FortunatoStore.CATEGORIES.filter(c => usedCategories.has(c.slug));
            const buttonsHtml = [
                `<button class="filter-btn active" data-category="all">Todos os Projetos</button>`,
                ...categoryDefs.map(
                    cat => `<button class="filter-btn" data-category="${escapeHtml(cat.slug)}">${escapeHtml(cat.label)}</button>`
                )
            ].join('');
            filterContainer.innerHTML = buttonsHtml;
        }

        if (projects.length === 0) {
            container.innerHTML = `
                <div class="portfolio-empty-state">
                    <p>Nenhuma obra publicada no momento.</p>
                </div>
            `;
        } else {
            container.innerHTML = projects.map((proj, idx) => buildProjectCardHtml(proj, idx)).join('');
        }
    } catch (err) {
        console.error('[Fortunato] Erro ao carregar obras do armazenamento local:', err);
    }

    initCarouselsAndLightbox();
    initPortfolioFilters();
}

function initMobileNav() {
    const toggleBtn = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    if (!toggleBtn || !navMenu) return;

    const closeMenu = () => {
        navMenu.classList.remove('open');
        toggleBtn.classList.remove('active');
        toggleBtn.setAttribute('aria-expanded', 'false');
    };

    toggleBtn.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        toggleBtn.classList.toggle('active', isOpen);
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
    });

    navMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
        if (header && !header.contains(e.target)) {
            closeMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 900) {
            closeMenu();
        }
    });
}

// Interactive Brazil Map & State List Highlights
function initPublicSite() {
    initMobileNav();

    const stateItems = document.querySelectorAll('.states-list .state-item');
    const statePaths = document.querySelectorAll('.brazil-svg-map .state-path');

    const setHighlight = (stateCode, highlight) => {
        if (!stateCode) return;

        stateItems.forEach(item => {
            if (item.dataset.state === stateCode) {
                item.classList.toggle('highlight', highlight);
            }
        });

        statePaths.forEach(path => {
            if (path.dataset.state === stateCode) {
                path.classList.toggle('highlight', highlight);
            }
        });
    };

    stateItems.forEach(item => {
        const code = item.dataset.state;
        item.addEventListener('mouseenter', () => setHighlight(code, true));
        item.addEventListener('mouseleave', () => setHighlight(code, false));
    });

    statePaths.forEach(path => {
        const code = path.dataset.state;
        path.addEventListener('mouseenter', () => setHighlight(code, true));
        path.addEventListener('mouseleave', () => setHighlight(code, false));
    });

    renderDynamicPortfolio();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPublicSite);
} else {
    initPublicSite();
}
