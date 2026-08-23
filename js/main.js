/* ============================================
   Jeremiah Daniel Serenge - Portfolio JS
   Cleaned & aligned with current index.html
   ============================================ */

document.addEventListener('DOMContentLoaded', function () {
    initNavbar();
    initParticles();
    initConsole();
    initUnifiedFiltering();
    initContactForm();
    initScrollAnimations();
    initProjectTilt();
    initAccessibleCards();
    initModals();
});

/* ============================================
   HERO QUERY CONSOLE (signature element)
   ============================================ */
function initConsole() {
    const queryEl = document.getElementById('consoleQuery');
    const resultEl = document.getElementById('consoleResult');
    if (!queryEl || !resultEl) return;

    const line1Plain = 'SELECT years_experience, model_accuracy_gain, query_automation';
    const line2Plain = 'FROM   career_summary';
    const line3Plain = 'WHERE  engineer = \'Jeremiah Serenge\';';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function highlight(line) {
        return line.replace(/\b(SELECT|FROM|WHERE)\b/g, '<span class="cq-kw">$1</span>');
    }

    if (reduceMotion) {
        queryEl.innerHTML = [line1Plain, line2Plain, line3Plain].map(highlight).join('\n');
        resultEl.classList.add('is-visible');
        return;
    }

    const fullText = line1Plain + '\n' + line2Plain + '\n' + line3Plain;
    let i = 0;

    function typeChar() {
        if (i <= fullText.length) {
            const typed = fullText.slice(0, i);
            queryEl.innerHTML = highlight(typed) + '<span class="cq-cursor"></span>';
            i++;
            setTimeout(typeChar, 14 + Math.random() * 18);
        } else {
            setTimeout(() => resultEl.classList.add('is-visible'), 300);
        }
    }

    setTimeout(typeChar, 500);
}

/* ============================================
   NAVBAR
   ============================================ */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (!navbar || !navToggle || !navMenu) return;

    // Scroll effect
    window.addEventListener('scroll', throttle(() => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        updateActiveNavLink();
    }, 16));

    // Mobile menu toggle
    const closeMenu = () => {
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open navigation');
        document.body.classList.remove('menu-open');

        const spans = navToggle.querySelectorAll('span');
        if (spans.length === 3) {
            spans[0].style.transform = '';
            spans[1].style.opacity = '';
            spans[2].style.transform = '';
        }
    };

    navToggle.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('active');
        navToggle.setAttribute('aria-expanded', String(isOpen));
        navToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
        document.body.classList.toggle('menu-open', isOpen);

        const spans = navToggle.querySelectorAll('span');
        if (spans.length === 3) {
            if (isOpen) {
                spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans[0].style.transform = '';
                spans[1].style.opacity = '';
                spans[2].style.transform = '';
            }
        }
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    // Escape key closes menu + modal
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeMenu();
            closeModal();
        }
    });
}

function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    let current = '';

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 120;
        if (window.scrollY >= sectionTop) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
}

/* ============================================
   PARTICLE ANIMATION (Hero)
   ============================================ */
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 12 : 28;

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.width = (Math.random() * 3 + 2) + 'px';
        particle.style.height = particle.style.width;
        particle.style.animationDuration = (Math.random() * 18 + 12) + 's';
        particle.style.animationDelay = (Math.random() * 8) + 's';
        particle.style.opacity = Math.random() * 0.4 + 0.15;
        container.appendChild(particle);
    }
}

/* ============================================
   UNIFIED PORTFOLIO FILTERING
   ============================================ */
function initUnifiedFiltering() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const portfolioItems = document.querySelectorAll(
        '.project-card, .dashboard-card, .pp-card'
    );

    if (!filterBtns.length) return;

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Active state
            filterBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');

            const filter = btn.getAttribute('data-filter');

            portfolioItems.forEach(item => {
                const category = item.getAttribute('data-category') || '';
                const isMatch = filter === 'all' || category.split(' ').includes(filter) || category === filter;

                if (isMatch) {
                    item.style.display = '';
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(18px)';

                    requestAnimationFrame(() => {
                        item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
                        item.style.opacity = '1';
                        item.style.transform = 'translateY(0)';
                    });
                } else {
                    item.style.opacity = '0';
                    item.style.transform = 'translateY(12px)';
                    setTimeout(() => {
                        item.style.display = 'none';
                    }, 350);
                }
            });
        });
    });
}

/* ============================================
   ACCESSIBLE INTERACTIVE CARDS
   ============================================ */
function initAccessibleCards() {
    const interactiveCards = document.querySelectorAll(
        '.project-card, .dashboard-card, .pp-card'
    );

    interactiveCards.forEach(card => {
        if (!card.hasAttribute('tabindex')) {
            card.setAttribute('tabindex', '0');
        }
        if (!card.hasAttribute('role')) {
            card.setAttribute('role', 'button');
        }

        const title = card.querySelector('h3, h4')?.textContent?.trim() || 'View details';
        if (!card.hasAttribute('aria-label')) {
            card.setAttribute('aria-label', `View details for ${title}`);
        }

        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });
}

/* ============================================
   PROJECT CARD 3D TILT
   ============================================ */
function initProjectTilt() {
    if (window.matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return;

    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('pointermove', event => {
            const bounds = card.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width;
            const y = (event.clientY - bounds.top) / bounds.height;
            const rotateY = (x - 0.5) * 5;
            const rotateX = (0.5 - y) * 4;

            card.style.transform = `translateY(-6px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
            card.classList.add('is-tilting');
        });

        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
            card.classList.remove('is-tilting');
        });
    });
}

/* ============================================
   MODAL / DOCUMENT VIEWER
   ============================================ */
const portfolioDocs = {
    // Data Engineering & ML
    'credit-risk': {
        title: 'Production Credit Scoring Architecture',
        file: 'assets/flowcharts/credit_scoring_architecture.html',
        type: 'html',
        fallback: 'Credit scoring system architecture'
    },
    'mophones': {
        title: 'MoPhones Portfolio - Live Demo',
        type: 'external',
        url: 'https://mophones-ksstnmfcqgr6rjsdpspc8r.streamlit.app/',
        fallback: 'MoPhones live Streamlit app'
    },
    'forecasting': {
        title: 'Sales Forecasting - Architecture',
        file: 'assets/flowcharts/sales_forecasting_architecture.html',
        type: 'html',
        fallback: 'Sales forecasting system architecture'
    },
    'chatbot': {
        title: 'Support Copilot RAG Architecture',
        file: 'assets/flowcharts/support-copilot-rag-pipeline.html',
        type: 'html',
        fallback: 'Support copilot RAG architecture'
    },
    'bigdata': {
        title: 'Big Data Pipeline - Diagram',
        file: 'assets/docs/bigdata-pipeline-diagram.html',
        type: 'html',
        fallback: 'Enterprise big data pipeline architecture'
    },

    // BI Dashboards
    'powerbi': {
        title: 'Power BI Dashboards - Screenshots',
        file: 'assets/docs/jd-bi-loan-portfolio-dashboard.html',
        type: 'html',
        fallback: 'Power BI enterprise dashboard walkthrough'
    },
    'loan-portfolio': {
        title: 'Loan Portfolio Dashboard',
        file: 'assets/docs/jd-bi-loan-portfolio-dashboard (1).html',
        type: 'html',
        fallback: 'Comprehensive loan portfolio analytics dashboard'
    },
    'sales-analytics': {
        title: 'Sales Analytics Dashboard',
        file: 'assets/docs/sales-analytics.html',
        type: 'html',
        fallback: 'Sales performance and analytics dashboard'
    },
    'hr-management': {
        title: 'HR Management Dashboard',
        file: 'assets/docs/hr-management-dashboard.html',
        type: 'html',
        fallback: 'Human resources management and analytics dashboard'
    },
    'servicedesk': {
        title: 'Service Desk Performance Review',
        file: 'assets/docs/servicedesk-performance-review.html',
        type: 'html',
        fallback: 'IT service desk performance and SLA dashboard'
    },

    // Power Apps & Prototypes
    'gardaworld-appraisal': {
        title: 'GardaWorld Appraisal - Prototype',
        file: 'assets/docs/gardaworld-appraisal-manual-application-screens.html',
        type: 'html',
        fallback: 'GardaWorld appraisal prototype'
    },
    'employee-meal': {
        title: 'Employee Meal Selection - Prototype',
        file: 'assets/docs/dataposit-meals-manual-designed-built.html',
        type: 'html',
        fallback: 'Employee meal selection prototype'
    },
    'pm-ticket': {
        title: 'PM Ticket Follow-up - Prototype',
        file: 'assets/docs/dataposit-ticketing-manual-designed-built.html',
        type: 'html',
        fallback: 'PM ticket follow-up prototype'
    },
    'garda-journey': {
        title: 'Garda Journey Management Automation',
        file: 'assets/docs/gardaworld-journey-management-automation-proposal.html',
        type: 'html',
        fallback: 'Journey management automation proposal'
    }
};

function initModals() {
    const modal = document.getElementById('docModal');
    if (!modal) return;

    // Close on overlay click
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('modal-overlay')) {
            closeModal();
        }
    });

    // Open modal from any element with data-doc
    document.querySelectorAll('[data-doc]').forEach(el => {
        el.addEventListener('click', (e) => {
            // Don’t interfere with real links/buttons inside the card
            if (
                e.target.closest('a') ||
                e.target.closest('button.dashboard-link') ||
                e.target.closest('button.pp-view-btn') ||
                e.target.closest('.btn-view')
            ) {
                return;
            }

            const docId = el.getAttribute('data-doc');
            if (portfolioDocs[docId]) {
                showDocumentViewer(portfolioDocs[docId]);
            } else {
                showToast('Details coming soon.');
            }
        });
    });
}

function showDocumentViewer(doc) {
    const modal = document.getElementById('docModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalDownload = document.getElementById('modalDownload');
    const docViewer = document.getElementById('docViewer');

    if (!modal || !modalTitle || !docViewer) return;

    modalTitle.textContent = doc.title;

    if (modalDownload) {
        modalDownload.href = doc.file || doc.url || '#';
        modalDownload.style.display = doc.file || doc.url ? 'inline-flex' : 'none';
    }

    // External demos open in new tab
    if (doc.type === 'external' && doc.url) {
        window.open(doc.url, '_blank', 'noopener,noreferrer');
        showToast('Opening external demo in a new tab...');
        return;
    }

    if (doc.type === 'pdf' || doc.type === 'html') {
        docViewer.innerHTML = `
            <iframe src="${doc.file}"
                    title="${doc.title}"
                    loading="lazy"
                    style="width:100%; height:70vh; border:none; border-radius:12px;">
            </iframe>
            <div class="doc-fallback" style="text-align:center; padding:16px 0 0;">
                <p style="margin-bottom:12px; font-size:0.9rem; opacity:0.8;">
                    <i class="fas fa-info-circle"></i> Having trouble viewing?
                </p>
                <a href="${doc.file}" target="_blank" rel="noopener" class="btn btn-primary">
                    <i class="fas fa-external-link-alt"></i> Open in New Tab
                </a>
            </div>
        `;
    } else {
        docViewer.innerHTML = `
            <div class="doc-placeholder" style="text-align:center; padding:40px 20px;">
                <i class="fas fa-file-powerpoint" style="font-size:3.5rem; color:var(--accent); margin-bottom:16px;"></i>
                <h4 style="margin-bottom:8px;">${doc.title}</h4>
                <p style="opacity:0.8; margin-bottom:20px;">${doc.fallback}</p>
                <a href="${doc.file}" download class="btn btn-primary">
                    <i class="fas fa-download"></i> Download File
                </a>
            </div>
        `;
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('docModal');
    const docViewer = document.getElementById('docViewer');
    if (!modal) return;

    modal.classList.remove('active');
    document.body.style.overflow = '';

    setTimeout(() => {
        if (docViewer) docViewer.innerHTML = '';
    }, 300);
}

/* ============================================
   CONTACT FORM
   ============================================ */
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', async function (e) {
        e.preventDefault();

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        const accessKey = form.querySelector('input[name="access_key"]')?.value || '';

        if (!accessKey || accessKey === 'YOUR_WEB3FORMS_ACCESS_KEY') {
            showToast('Form isn\'t connected yet — add a Web3Forms access key in index.html.');
            return;
        }

        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        submitBtn.disabled = true;

        try {
            const formData = new FormData(form);
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: formData
            });
            const result = await response.json();

            if (result.success) {
                showToast('Thank you! Your message has been sent successfully.');
                form.reset();
            } else {
                showToast('Something went wrong. Please try emailing me directly.');
            }
        } catch (err) {
            showToast('Could not send right now. Please try emailing me directly.');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    });
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    if (!toast || !toastMessage) return;

    toastMessage.textContent = message;
    toast.classList.add('show');

    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

/* ============================================
   SCROLL ANIMATIONS
   ============================================ */
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animateElements = document.querySelectorAll(
        '.bento-card, .project-card, .dashboard-card, .pp-card, .timeline-item, .contact-item, .about-detail-card'
    );

    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(28px)';
        el.style.transition = 'opacity 0.55s cubic-bezier(0.4, 0, 0.2, 1), transform 0.55s cubic-bezier(0.4, 0, 0.2, 1)';
        observer.observe(el);
    });
}

/* ============================================
   UTILITIES
   ============================================ */
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => (inThrottle = false), limit);
        }
    };
}

// Light parallax on hero background
window.addEventListener('scroll', throttle(() => {
    const parallax = document.querySelector('.hero-bg');
    if (parallax && window.scrollY < window.innerHeight) {
        parallax.style.transform = `translateY(${window.scrollY * 0.25}px)`;
    }
}, 16));
