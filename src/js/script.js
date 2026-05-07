document.addEventListener('DOMContentLoaded', () => {
    let currentLang = 'es';
    const langBtnEn = document.getElementById('lang-en');
    const langBtnEs = document.getElementById('lang-es');

    if (langBtnEn && langBtnEs) {
        langBtnEn.addEventListener('click', () => setLanguage('en'));
        langBtnEs.addEventListener('click', () => setLanguage('es'));
    }

    function setLanguage(lang) {
        if (currentLang === lang) return;
        currentLang = lang;

        if (lang === 'en') {
            langBtnEn.classList.add('active');
            langBtnEs.classList.remove('active');
        } else {
            langBtnEs.classList.add('active');
            langBtnEn.classList.remove('active');
        }

        updateStaticTexts();
        loadPortfolioData();
    }

    function updateStaticTexts() {
        const t = {
            es: {
                footerTitle: "Técnico Superior Universitario en Desarrollo de Software Multiplataforma",
                footerRights: "© 2026 Saul Medina Osornio. Todos los derechos reservados."
            },
            en: {
                footerTitle: "Higher University Technician in Multiplatform Software Development",
                footerRights: "© 2026 Saul Medina Osornio. All rights reserved."
            }
        };

        const texts = t[currentLang];
        const elFooterTitle = document.getElementById('footer-title');
        if (elFooterTitle) elFooterTitle.textContent = texts.footerTitle;

        const elFooterRights = document.getElementById('footer-rights');
        if (elFooterRights) elFooterRights.textContent = texts.footerRights;
    }

    async function loadPortfolioData() {
        const dataUrl = currentLang === 'es' ? 'src/data/data.json' : 'src/data/data-en.json';
        try {
            const response = await fetch(dataUrl);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();

            // Verificamos qué tipo de JSON tenemos (el original o el nuevo de Saul)
            if (data.profile) {
                renderSaulData(data);
            } else if (data.trainer) {
                renderHillaryData(data);
            } else {
                throw new Error("Formato de JSON no reconocido");
            }

        } catch (error) {
            console.error("Error loading portfolio data:", error);
            document.getElementById('trainer-name').textContent = "Error: " + error.message;
        }
    }

    // --- LÓGICA PARA EL JSON DE SAUL ---
    function renderSaulData(data) {
        const t = {
            es: {
                profileInfo: "Perfil",
                education: "Educación",
                projectsSkills: "Proyectos y Habilidades",
                navigation: "Navegación",
                myProjects: "Mis Proyectos",
                readings: "Lecturas",
                projectPrefix: "Proyecto",
                skillsPrefix: "Habilidades:",
                description: "Descripción",
                knowledge: "Conocimiento",
                noDescription: "Sin descripción",
                noSummary: "Sin resumen"
            },
            en: {
                profileInfo: "Profile Info",
                education: "Education",
                projectsSkills: "Projects & Skills",
                navigation: "Navigation",
                myProjects: "My Projects",
                readings: "Readings",
                projectPrefix: "Project",
                skillsPrefix: "Skills:",
                description: "Description",
                knowledge: "Knowledge",
                noDescription: "No description",
                noSummary: "No summary"
            }
        };
        const texts = t[currentLang];

        document.querySelector('.left-col .section-title').textContent = texts.profileInfo;
        document.getElementById('trainer-name').textContent = data.profile.name;
        document.getElementById('trainer-email').textContent = data.profile.title;

        // Actualizar avatar grande y avatar pequeño si se proveen en el JSON
        const avatarUrl = data.profile.avatar || 'assets/images/profile.png';
        document.getElementById('trainer-avatar').src = avatarUrl;

        const headerAvatar = document.querySelector('.user-avatar img');
        if (headerAvatar) headerAvatar.src = avatarUrl;

        document.getElementById('trainer-bio').textContent = data.profile.bio;

        // Redes sociales
        const socialContainer = document.getElementById('social-links');
        socialContainer.innerHTML = '';
        if (data.profile.github) {
            socialContainer.innerHTML += `<a href="${data.profile.github}" target="_blank" rel="noopener noreferrer" class="brut-btn btn-square"><i class="fa-brands fa-github"></i></a>`;
        }
        if (data.profile.email) {
            socialContainer.innerHTML += `<a href="mailto:${data.profile.email}" class="brut-btn btn-square"><i class="fa-solid fa-envelope"></i></a>`;
        }

        // Estadísticas (usaremos ubicación y teléfono)
        const statsContainer = document.getElementById('stats-grid');
        statsContainer.innerHTML = `
            <div class="stat-box brut-box no-pad" style="padding: 10px; grid-column: span 2;">
                <div class="stat-value" style="font-size: 1rem;"><i class="fa-solid fa-location-dot"></i></div>
                <div class="stat-label text-muted">${data.profile.location}</div>
            </div>
            <div class="stat-box brut-box no-pad" style="padding: 10px; grid-column: span 2;">
                <div class="stat-value" style="font-size: 1rem;"><i class="fa-solid fa-phone"></i></div>
                <div class="stat-label text-muted">${data.profile.phone}</div>
            </div>
        `;

        // Educación (Derecha)
        document.querySelector('.right-col .section-title').textContent = texts.education;
        const expContainer = document.getElementById('experience-list');
        expContainer.innerHTML = '';
        data.education.forEach(ed => {
            const div = document.createElement('div');
            div.className = 'experience-item brut-box';
            div.innerHTML = `
                <div class="exp-icon brut-box no-pad" style="width: 40px; height: 40px; background: #fff;">
                    <i class="fa-solid fa-graduation-cap"></i>
                </div>
                <div class="exp-details">
                    <h3 class="font-bold">${ed.degree}</h3>
                    <p class="text-sm">${ed.institution}</p>
                    <p class="text-xs text-muted">${ed.period}</p>
                </div>
            `;
            expContainer.appendChild(div);
        });

        // Proyectos y Skills (Sección inferior)
        document.querySelector('.reviews-header .section-title').textContent = texts.projectsSkills;

        // El summary card será para Technical Skills interactivas
        const summaryCard = document.querySelector('.review-summary-card');
        const revContainer = document.getElementById('reviews-list');
        const sectionTitle = document.querySelector('.reviews-header .section-title');

        if (summaryCard && data.detailedSkills) {
            const categories = Object.keys(data.detailedSkills);

            let categoriesHtml = categories.map(cat => {
                return `<button class="brut-btn btn-sm w-100 skill-category-btn" style="text-align: left; margin-bottom: 8px; justify-content: flex-start; background: var(--bg-white); color: var(--text-dark);" data-category="${cat}">
                            <i class="fa-solid fa-angle-right" style="margin-right: 8px;"></i> ${cat}
                        </button>`;
            }).join('');

            summaryCard.innerHTML = `
                <div class="summary-top" style="border-bottom: 2px solid var(--border-color); padding-bottom: 8px; margin-bottom: 16px;">
                    <div class="rating-large" style="font-size: 1.2rem;"><i class="fa-solid fa-laptop-code"></i> ${texts.navigation}</div>
                </div>
                <div class="summary-bottom">
                    <button class="brut-btn btn-sm w-100 skill-category-btn active" style="text-align: left; margin-bottom: 12px; justify-content: flex-start; background: var(--text-dark); color: white;" data-category="Proyectos">
                        <i class="fa-solid fa-folder-open" style="margin-right: 8px;"></i> ${texts.myProjects}
                    </button>
                    ${categoriesHtml}
                    <button class="brut-btn btn-sm w-100 skill-category-btn" style="text-align: left; margin-top: 8px; justify-content: flex-start; background: var(--bg-white); color: var(--text-dark);" data-category="Lecturas">
                        <i class="fa-solid fa-book" style="margin-right: 8px;"></i> ${texts.readings}
                    </button>
                </div>
            `;

            // Lógica de clics para cambiar entre Proyectos y Skills
            document.querySelectorAll('.skill-category-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    // Reset estilos de botones
                    document.querySelectorAll('.skill-category-btn').forEach(b => {
                        b.style.background = 'var(--bg-white)';
                        b.style.color = 'var(--text-dark)';
                    });
                    // Activar botón clickeado
                    const clickedBtn = e.currentTarget;
                    clickedBtn.style.background = 'var(--text-dark)';
                    clickedBtn.style.color = 'white';

                    const category = clickedBtn.getAttribute('data-category');
                    revContainer.innerHTML = '';

                    if (category === 'Proyectos') {
                        revContainer.classList.remove('books-active');
                        sectionTitle.textContent = texts.myProjects;
                        data.projects.forEach((proj, index) => {
                            const div = document.createElement('div');
                            div.className = 'review-card brut-box bg-white';
                            div.innerHTML = `
                                <div class="r-header">
                                    <div class="r-user">
                                        <h4 class="font-bold">${texts.projectPrefix} ${index + 1}</h4>
                                    </div>
                                </div>
                                <div class="r-text text-muted" style="font-size: 0.85rem;">
                                    ${proj}
                                </div>
                            `;
                            revContainer.appendChild(div);
                        });
                    } else if (category === 'Lecturas') {
                        revContainer.classList.add('books-active');
                        sectionTitle.textContent = texts.readings;
                        if (data.books) {
                            data.books.forEach(book => {
                                const wrapper = document.createElement('div');
                                wrapper.className = 'book-wrapper';
                                wrapper.innerHTML = `
                                    <div class="book-card">
                                        <img src="${book.cover}" alt="${book.title}" loading="lazy">
                                    </div>
                                    <div class="book-info">
                                        <h4 class="font-bold">${book.title}</h4>
                                        <p class="text-muted text-sm">${book.subtitle}</p>
                                    </div>
                                `;

                                wrapper.querySelector('.book-card').addEventListener('click', () => {
                                    window.openBookModal(book);
                                });

                                revContainer.appendChild(wrapper);
                            });
                        }
                    } else {
                        revContainer.classList.remove('books-active');
                        sectionTitle.textContent = `${texts.skillsPrefix} ${category}`;
                        const skills = data.detailedSkills[category];
                        skills.forEach(skill => {
                            const div = document.createElement('div');
                            div.className = 'skill-detail-card brut-box bg-white';
                            div.innerHTML = `
                                <div class="skill-icon-wrap" style="text-align: center; margin-bottom: 8px; height: 40px; display: flex; align-items: center; justify-content: center;">
                                    <i class="${skill.icon}" style="font-size: 2.2rem;"></i>
                                </div>
                                <h4 class="font-bold" style="text-align: center; margin-bottom: 8px; font-size: 1rem; border-bottom: 2px solid var(--border-color); padding-bottom: 6px;">${skill.name}</h4>
                                <p class="r-text text-muted" style="text-align: center; font-size: 0.75rem; line-height: 1.4;">${skill.description}</p>
                            `;
                            revContainer.appendChild(div);
                        });
                    }
                });
            });

            // Disparar click en "Proyectos" por defecto al cargar
            const pBtn = document.querySelector('.skill-category-btn[data-category="Proyectos"]');
            if (pBtn) pBtn.click();
        }
    }

    // Modal behavior for books
    window.openBookModal = function (book) {
        const t = {
            es: {
                description: "Descripción",
                knowledge: "Conocimiento",
                noDescription: "Sin descripción",
                noSummary: "Sin resumen"
            },
            en: {
                description: "Description",
                knowledge: "Knowledge",
                noDescription: "No description",
                noSummary: "No summary"
            }
        };
        // Use document variable or global if not inside DOMContentLoaded scope,
        // Wait, currentLang is in the scope of DOMContentLoaded, so this works since openBookModal is inside.
        const texts = typeof currentLang !== 'undefined' ? t[currentLang] : t['es'];

        let modal = document.getElementById('book-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'book-modal';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="modal-overlay"></div>
            <div class="modal-content brut-box">
                <button class="close-btn brut-btn" id="modal-close-btn"><i class="fa-solid fa-xmark"></i></button>
                <div class="modal-left">
                    <img src="${book.cover}" alt="${book.title}">
                </div>
                <div class="modal-right">
                    <h2 class="font-bold" style="font-size: 2rem; margin-bottom: 4px;">${book.title}</h2>
                    <h4 class="text-muted" style="margin-bottom: 24px; font-weight: 500;">${book.subtitle}</h4>
                    
                    <h3 class="font-bold" style="margin-bottom: 8px; border-bottom: 2px solid var(--border-color); display: inline-block;">${texts.description}</h3>
                    <p style="margin-bottom: 24px; line-height: 1.6; font-size: 0.95rem;">${book.description || texts.noDescription}</p>
                    
                    <h3 class="font-bold" style="margin-bottom: 8px; border-bottom: 2px solid var(--border-color); display: inline-block;">${texts.knowledge}</h3>
                    <p style="line-height: 1.6; font-size: 0.95rem;">${book.summary || texts.noSummary}</p>
                </div>
            </div>
        `;

        const closeAction = () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            setTimeout(() => {
                modal.innerHTML = '';
            }, 300);
        };

        modal.querySelector('.modal-overlay').addEventListener('click', closeAction);
        modal.querySelector('#modal-close-btn').addEventListener('click', closeAction);

        // Force reflow then add active class for transition
        void modal.offsetWidth;
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    function buildRainEffect() {
        // Crear contenedor para los iconos
        const rainContainer = document.createElement('div');
        rainContainer.id = 'bg-rain';
        document.body.prepend(rainContainer);

        // Array de iconos basados en el data.json (skills)
        const techIcons = [
            'fa-brands fa-java',
            'fa-brands fa-php',
            'fa-brands fa-python',
            'fa-brands fa-js',
            'fa-brands fa-html5',
            'fa-brands fa-css3-alt',
            'fa-solid fa-database',
            'fa-brands fa-github',
            'fa-brands fa-git-alt',
            'fa-brands fa-docker',
            'fa-brands fa-linux',
            'fa-brands fa-windows',
            'fa-brands fa-figma',
            'fa-brands fa-slack'
        ];

        const numParticles = 40; // Cantidad de logos en pantalla

        for (let i = 0; i < numParticles; i++) {
            const icon = document.createElement('i');
            const randomIcon = techIcons[Math.floor(Math.random() * techIcons.length)];
            icon.className = `rain-icon ${randomIcon}`;

            // Variabilidad aleatoria
            const leftPos = Math.random() * 100; // Posicion horizontal (0 a 100%)
            const animDuration = Math.random() * 15 + 10; // Velocidad de caida (10 a 25 segundos)
            const animDelay = Math.random() * -30; // Desfase inicial para no esperar a que caigan
            const iconSize = Math.random() * 2 + 1.2; // Tamaño (1.2rem a 3.2rem)

            icon.style.left = `${leftPos}%`;
            icon.style.animationDuration = `${animDuration}s`;
            icon.style.animationDelay = `${animDelay}s`;
            icon.style.fontSize = `${iconSize}rem`;

            rainContainer.appendChild(icon);
        }
    }

    // --- LÓGICA ORIGINAL POR DEFECTO ---
    function renderHillaryData(data) {
        document.getElementById('trainer-name').textContent = data.trainer.name;
        document.getElementById('trainer-email').textContent = data.trainer.email;
        document.getElementById('trainer-avatar').src = data.trainer.avatar;
        document.getElementById('trainer-bio').textContent = data.trainer.bio;

        // Redes
        const socialContainer = document.getElementById('social-links');
        socialContainer.innerHTML = '';
        const socialIcons = { 'twitter': 'fa-brands fa-twitter', 'linkedin': 'fa-brands fa-linkedin-in', 'instagram': 'fa-brands fa-instagram' };
        for (const [network, url] of Object.entries(data.trainer.social)) {
            socialContainer.innerHTML += `<a href="${url}" class="brut-btn btn-square"><i class="${socialIcons[network] || 'fa-solid fa-link'}"></i></a>`;
        }

        // Estadísticas
        const statsContainer = document.getElementById('stats-grid');
        statsContainer.innerHTML = '';
        data.trainer.stats.forEach(stat => {
            statsContainer.innerHTML += `
                <div class="stat-box brut-box no-pad" style="padding: 8px;">
                    <div class="stat-value">${stat.value}</div>
                    <div class="stat-label text-muted">${stat.label}</div>
                </div>
            `;
        });

        // Experiencia
        const expContainer = document.getElementById('experience-list');
        expContainer.innerHTML = '';
        data.workExperience.forEach(exp => {
            expContainer.innerHTML += `
                <div class="experience-item brut-box">
                    <div class="exp-icon brut-box no-pad" style="width: 40px; height: 40px; background: #fff;">
                        <i class="fa-solid fa-briefcase"></i>
                    </div>
                    <div class="exp-details">
                        <h3 class="font-bold">${exp.title}</h3>
                        <p class="text-sm">${exp.company}</p>
                        <p class="text-xs text-muted">${exp.period}</p>
                    </div>
                </div>
            `;
        });

        // Resumen Reseñas
        document.getElementById('rev-avg').textContent = data.reviewsSummary.average;
        document.getElementById('rev-max').textContent = data.reviewsSummary.max;
        document.getElementById('rev-total').textContent = data.reviewsSummary.totalRates;

        // Reseñas individuales
        const revContainer = document.getElementById('reviews-list');
        revContainer.innerHTML = '';
        data.reviews.forEach(review => {
            revContainer.innerHTML += `
                <div class="review-card brut-box bg-white">
                    <div class="r-header">
                        <div class="r-user">
                            <h4>${review.name}</h4><p>${review.role}</p>
                        </div>
                        <div class="r-rating"><i class="fa-solid fa-star"></i> ${review.rating}</div>
                    </div>
                    <div class="r-text text-muted">${review.text}</div>
                </div>
            `;
        });
    }

    // Carga de datos junto con una espera simulada para ver la animación intro
    Promise.all([
        loadPortfolioData(),
        new Promise(resolve => setTimeout(resolve, 800)) // Espera mínima de 0.8s para apreciar la animación
    ]).then(() => {
        const loader = document.getElementById('intro-loader');
        if (loader) {
            loader.classList.add('hidden');
            // Removerlo completamente del DOM después de que termine la animación css
            setTimeout(() => loader.remove(), 800);
        }
    });

    buildRainEffect();
});
