document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const htmlRoot = document.getElementById('htmlRoot');
    
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        body.classList.toggle('dark-mode', savedTheme === 'dark');
        updateThemeIcon(savedTheme === 'dark');
    } else {
        const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
        body.classList.toggle('dark-mode', prefersDarkMode);
        updateThemeIcon(prefersDarkMode);
    }
    
    themeToggle.addEventListener('click', function() {
        body.classList.toggle('dark-mode');
        const isDarkMode = body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        updateThemeIcon(isDarkMode);
    });
    
    function updateThemeIcon(isDarkMode) {
        themeToggle.innerHTML = isDarkMode ? 
            '<i class="fas fa-sun"></i>' : 
            '<i class="fas fa-moon"></i>';
    }
    
    const languageSelector = document.getElementById('language-selector');
    if (languageSelector) {
        languageSelector.addEventListener('change', function() {
            const selectedLanguage = this.value;
            localStorage.setItem('language', selectedLanguage);
            applyLanguage(selectedLanguage);
        });
        
        const savedLanguage = localStorage.getItem('language');
        let currentLanguage;
        
        if (savedLanguage) {
            currentLanguage = savedLanguage;
        } else {
            const browserLang = navigator.language || navigator.userLanguage;
            currentLanguage = browserLang.startsWith('ar') ? 'ar' : 'en';
        }
        
        languageSelector.value = currentLanguage;
        applyLanguage(currentLanguage);
    }
    
    function applyLanguage(language) {
        htmlRoot.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
        htmlRoot.setAttribute('lang', language);
        
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(element => {
            const key = element.getAttribute('data-i18n');
            const value = getNestedTranslation(translations[language], key) || 
                          getNestedTranslation(translations.en, key);
            
            if (value) {
                if (element.tagName === 'TITLE') {
                    element.textContent = value;
                } else {
                    element.innerHTML = value;
                }
            }
        });
        
        const placeholders = document.querySelectorAll('[data-i18n-placeholder]');
        placeholders.forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const value = getNestedTranslation(translations[language], key) || 
                          getNestedTranslation(translations.en, key);
            
            if (value) {
                element.setAttribute('placeholder', value);
            }
        });
    }
    
    function getNestedTranslation(obj, path) {
        if (!obj || !path) return null;
        
        const keys = path.split('.');
        let result = obj;
        
        for (const key of keys) {
            if (result && typeof result === 'object' && key in result) {
                result = result[key];
            } else {
                return null;
            }
        }
        
        return result;
    }
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.feature-card, .category, .product-card');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;
            
            if (elementPosition < windowHeight - 100) {
                element.classList.add('animated');
            }
        });
    };
    
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll();
    
    const adminButton = document.getElementById('admin-access-btn');
    const adminButtonNav = document.getElementById('admin-access-btn-nav');
    const adminModal = document.getElementById('admin-modal');
    const adminForm = document.getElementById('admin-form');
    const adminMessage = document.getElementById('admin-message');
    const closeModal = document.getElementById('close-modal');
    
    const openAdminModal = function() {
        adminModal.style.display = 'flex';
        adminMessage.innerHTML = '';
        adminMessage.className = '';
        if (adminForm) {
            adminForm.reset();
        }
    };
    
    if (adminButton && adminModal) {
        adminButton.addEventListener('click', openAdminModal);
    }
    
    if (adminButtonNav && adminModal) {
        adminButtonNav.addEventListener('click', openAdminModal);
    }
        
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            adminModal.style.display = 'none';
        });
    }
    
    window.addEventListener('click', function(event) {
        if (event.target === adminModal) {
            adminModal.style.display = 'none';
        }
    });
    
    if (adminForm) {
        adminForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('admin-email').value;
            
            const hashedEmail = hashEmail(email);
            
            if (verifyAdminEmail(hashedEmail)) {
                const currentLang = localStorage.getItem('language') || 'en';
                const t = translations[currentLang];
                adminMessage.textContent = t.adminModal?.accessGranted || translations.en.adminModal.accessGranted;
                adminMessage.className = 'success';
                setTimeout(function() {
                    adminModal.style.display = 'none';
                }, 2000);
            } else {
                const currentLang = localStorage.getItem('language') || 'en';
                const t = translations[currentLang];
                
                adminMessage.innerHTML = `
                    <div class="restricted-message">
                        <p>${t.adminModal?.adminRestriction || translations.en.adminModal.adminRestriction}</p>
                    </div>
                    <div class="privacy-policy-message">
                        <h4>${t.admin?.privacy?.title || translations.en.admin.privacy.title}</h4>
                        <p>${t.admin?.privacy?.p1 || translations.en.admin.privacy.p1}</p>
                        <p>${t.admin?.privacy?.p2 || translations.en.admin.privacy.p2}</p>
                        <p>${t.admin?.privacy?.measures || translations.en.admin.privacy.measures}</p>
                        <p>${t.admin?.privacy?.warning || translations.en.admin.privacy.warning}</p>
                    </div>
                `;
                adminMessage.className = 'error';
            }
        });
    }
    
    const copyrightYear = document.getElementById('current-year');
    if (copyrightYear) {
        copyrightYear.textContent = new Date().getFullYear();
    }
    
    function hashEmail(email) {
        let hash = 0;
        if (email.length === 0) return hash;
        
        for (let i = 0; i < email.length; i++) {
            const char = email.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        
        return hash.toString(16);
    }
    
    function verifyAdminEmail(hashedEmail) {
        const adminEmailHashes = [
            '7c23e82a68',
            '3d2f5e1a79',
            '9a1b5c3d7e'
        ];
        
        return adminEmailHashes.includes(hashedEmail.substring(0, 10));
    }
});