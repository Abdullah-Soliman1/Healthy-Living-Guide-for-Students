// ============================================
// 🚀 PROFESSIONAL JAVASCRIPT CODE
// ============================================

(function() {
    'use strict';

    // ============================================
    // 1. CONFIGURATION & CONSTANTS
    // ============================================
    const CONFIG = {
        ANIMATION_DURATION: 300,
        SCROLL_THRESHOLD: 100,
        WELCOME_DISPLAY_TIME: 8000,
        WELCOME_SLIDE_DURATION: 500,
        COUNTER_SPEED: 2000,
        LOADING_MIN_TIME: 1000
    };

    const STORAGE_KEYS = {
        WELCOME_SHOWN: 'welcomeMessageShown',
        VISIT_COUNT: 'visitCount',
        LAST_VISIT: 'lastVisit',
        USER_PREFERENCES: 'userPreferences'
    };

    // ============================================
    // 2. UTILITY FUNCTIONS
    // ============================================
    const Utils = {
        // تأخير التنفيذ
        delay: (ms) => new Promise(resolve => setTimeout(resolve, ms)),

        // التحقق من رؤية العنصر
        isElementInViewport: (el) => {
            const rect = el.getBoundingClientRect();
            return (
                rect.top >= 0 &&
                rect.left >= 0 &&
                rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
                rect.right <= (window.innerWidth || document.documentElement.clientWidth)
            );
        },

        // تنسيق التاريخ
        formatDate: (date) => {
            return new Date(date).toLocaleDateString('ar-EG', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        },

        // الحصول على الوقت من اليوم
        getTimeOfDay: () => {
            const hour = new Date().getHours();
            if (hour < 12) return 'صباح';
            if (hour < 18) return 'ظهر';
            return 'مساء';
        },

        // تحريك سلس للعنصر
        smoothScrollTo: (element, duration = 1000) => {
            const targetPosition = element.getBoundingClientRect().top + window.pageYOffset;
            const startPosition = window.pageYOffset;
            const distance = targetPosition - startPosition;
            let startTime = null;

            function animation(currentTime) {
                if (startTime === null) startTime = currentTime;
                const timeElapsed = currentTime - startTime;
                const run = ease(timeElapsed, startPosition, distance, duration);
                window.scrollTo(0, run);
                if (timeElapsed < duration) requestAnimationFrame(animation);
            }

            function ease(t, b, c, d) {
                t /= d / 2;
                if (t < 1) return c / 2 * t * t + b;
                t--;
                return -c / 2 * (t * (t - 2) - 1) + b;
            }

            requestAnimationFrame(animation);
        },

        // حفظ في LocalStorage
        saveToStorage: (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.error('Error saving to localStorage:', e);
                return false;
            }
        },

        // قراءة من LocalStorage
        getFromStorage: (key, defaultValue = null) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.error('Error reading from localStorage:', e);
                return defaultValue;
            }
        }
    };

    // ============================================
    // 3. WELCOME MESSAGE MODULE
    // ============================================
    const WelcomeMessage = {
        init() {
            this.checkAndShow();
        },

        checkAndShow() {
            const visitCount = Utils.getFromStorage(STORAGE_KEYS.VISIT_COUNT, 0);
            const lastVisit = Utils.getFromStorage(STORAGE_KEYS.LAST_VISIT);
            const today = new Date().toDateString();

            // زيادة عداد الزيارات
            Utils.saveToStorage(STORAGE_KEYS.VISIT_COUNT, visitCount + 1);
            Utils.saveToStorage(STORAGE_KEYS.LAST_VISIT, today);

            //  إظهار الرسالة للزوار الجدد أو بعد يوم عند الزيارة فقط وليس عند تحميل الصفحة
            if (visitCount === 0 || lastVisit !== today) {
                this.show(visitCount + 1);
            }
        },

        show(visitCount) {
            const welcomeHTML = this.createHTML(visitCount);
            document.body.insertAdjacentHTML('beforeend', welcomeHTML);

            const welcomeBox = document.getElementById('welcomeMessage');
            
            // إضافة الأنيميشن
            setTimeout(() => {
                welcomeBox.classList.add('show');
            }, 100);

            // تشغيل الصوت (اختياري)
            // this.playWelcomeSound();

            // إخفاء تلقائي
            setTimeout(() => {
                this.hide();
            }, CONFIG.WELCOME_DISPLAY_TIME);

            // // زر الإغلاق
            // document.getElementById('closeWelcome').addEventListener('click', () => {
            //     this.hide();
            // });

            const closeBtn = document.getElementById('closeWelcome');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    this.hide();
            });
            }
        },

        createHTML(visitCount) {
            const timeOfDay = Utils.getTimeOfDay();
            const isNewVisitor = visitCount === 1;
            
            let message = isNewVisitor 
                ? `مرحباً بك في دليل الحياة الصحية! 🎉` 
                : `مرحباً بعودتك! هذه زيارتك رقم ${visitCount} 🌟`;

            let description = isNewVisitor
                ? 'نحن سعداء بوجودك معنا. اكتشف عالم الصحة والتفوق الدراسي!'
                : 'سعداء برؤيتك مرة أخرى. استمر في رحلتك الصحية!';

            return `
                <div id="welcomeMessage" class="fixed top-0 left-0 right-0 z-[9999] transform -translate-y-full transition-all duration-500 ease-out">
                    <div class="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white shadow-2xl">
                        <div class="container mx-auto px-4 py-4">
                            <div class="flex items-center justify-between gap-4">
                                <div class="flex items-center gap-4 flex-1">
                                    <div class="hidden sm:flex items-center justify-center w-16 h-16 bg-white/20 rounded-full backdrop-blur-sm animate-bounce">
                                        <span class="text-3xl">👋</span>
                                    </div>
                                    <div class="flex-1">
                                        <h3 class="text-xl sm:text-2xl font-black mb-1 animate-pulse">
                                            ${message}
                                        </h3>
                                        <p class="text-sm sm:text-base text-white/90">
                                            ${description}
                                        </p>
                                    </div>
                                </div>
                                <button id="closeWelcome" class="flex-shrink-0 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-all duration-300 hover:rotate-90">
                                    <i class="fas fa-times text-xl"></i>
                                </button>
                            </div>
                            <div class="mt-3 h-1 bg-white/30 rounded-full overflow-hidden">
                                <div class="h-full bg-white rounded-full animate-progress" style="animation-duration: ${CONFIG.WELCOME_DISPLAY_TIME}ms;"></div>
                            </div>
                        </div>
                    </div>
                </div>
                <style>
                    #welcomeMessage.show {
                        transform: translateY(0);
                    }
                    @keyframes progress {
                        from { width: 0%; }
                        to { width: 100%; }
                    }
                    .animate-progress {
                        animation-name: progress;
                        animation-timing-function: linear;
                    }
                </style>
            `;
        },

        hide() {
            const welcomeBox = document.getElementById('welcomeMessage');
            if (welcomeBox) {
                welcomeBox.classList.remove('show');
                setTimeout(() => {
                    welcomeBox.remove();
                }, CONFIG.WELCOME_SLIDE_DURATION);
            }
        },

        playWelcomeSound() {
            // يمكن إضافة صوت ترحيبي هنا
            // const audio = new Audio('path/to/welcome-sound.mp3');
            // audio.play().catch(e => console.log('Audio play failed:', e));
        }
    };

    // ============================================
    // 4. SCROLL EFFECTS MODULE
    // ============================================
    const ScrollEffects = {
        init() {
            this.createScrollToTop();
            this.createProgressBar();
            this.handleScrollAnimations();
            this.handleNavbarScroll();
        },

        createScrollToTop() {
            const button = document.createElement('button');
            button.id = 'scrollToTop';
            button.className = 'fixed bottom-8 left-8 w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-full shadow-2xl flex items-center justify-center text-2xl opacity-0 invisible transition-all duration-300 hover:scale-110 hover:shadow-3xl z-50';
            button.innerHTML = '<i class="fas fa-arrow-up"></i>';
            button.setAttribute('aria-label', 'العودة للأعلى');
            
            document.body.appendChild(button);

            // إظهار/إخفاء الزر
            window.addEventListener('scroll', () => {
                if (window.pageYOffset > CONFIG.SCROLL_THRESHOLD) {
                    button.classList.remove('opacity-0', 'invisible');
                } else {
                    button.classList.add('opacity-0', 'invisible');
                }
            });

            // التمرير للأعلى
            button.addEventListener('click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        },

        createProgressBar() {
            const progressBar = document.createElement('div');
            progressBar.className = 'fixed top-0 left-0 h-1 bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 z-[9999] transition-all duration-300';
            progressBar.style.width = '0%';
            document.body.appendChild(progressBar);

            window.addEventListener('scroll', () => {
                const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                const scrolled = (window.pageYOffset / windowHeight) * 100;
                progressBar.style.width = scrolled + '%';
            });
        },

        handleScrollAnimations() {
            const observerOptions = {
                threshold: 0.1,
                rootMargin: '0px 0px -50px 0px'
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            // مراقبة العناصر
            const elements = document.querySelectorAll('.card, .meal-card, .exercise-card, .story-card, .stat-card, .goal-item');
            elements.forEach(el => {
                el.classList.add('opacity-0', 'translate-y-8', 'transition-all', 'duration-700');
                observer.observe(el);
            });

            // إضافة الأنيميشن
            const style = document.createElement('style');
            style.textContent = `
                .animate-in {
                    opacity: 1 !important;
                    transform: translateY(0) !important;
                }
            `;
            document.head.appendChild(style);
        },

        handleNavbarScroll() {
            let lastScroll = 0;
            const header = document.querySelector('header');
            
            if (!header) return;

            window.addEventListener('scroll', () => {
                const currentScroll = window.pageYOffset;
                
                if (currentScroll > lastScroll && currentScroll > 100) {
                    // Scrolling down
                    header.style.transform = 'translateY(-100%)';
                } else {
                    // Scrolling up
                    header.style.transform = 'translateY(0)';
                }
                
                lastScroll = currentScroll;
            });
        }
    };

    // ============================================
    // 5. COUNTER ANIMATION MODULE
    // ============================================
    const CounterAnimation = {
        init() {
            const counters = document.querySelectorAll('.stat-number[data-target]');
            
            const observerOptions = {
                threshold: 0.5
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);

            counters.forEach(counter => observer.observe(counter));
        },

        animateCounter(element) {
            const target = parseInt(element.getAttribute('data-target'));
            const duration = CONFIG.COUNTER_SPEED;
            const increment = target / (duration / 16);
            let current = 0;

            const updateCounter = () => {
                current += increment;
                if (current < target) {
                    element.textContent = Math.floor(current) + '%';
                    requestAnimationFrame(updateCounter);
                } else {
                    element.textContent = target + '%';
                }
            };

            updateCounter();
        }
    };

    // ============================================
    // 6. FORM VALIDATION MODULE
    // ============================================
    const FormValidation = {
        init() {
            const form = document.getElementById('contactForm');
            if (!form) return;

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                if (this.validateForm(form)) {
                    this.submitForm(form);
                }
            });

            // Real-time validation
            const inputs = form.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.addEventListener('blur', () => this.validateField(input));
                input.addEventListener('input', () => this.clearError(input));
            });
        },

        validateForm(form) {
            let isValid = true;
            const inputs = form.querySelectorAll('[required]');
            
            inputs.forEach(input => {
                if (!this.validateField(input)) {
                    isValid = false;
                }
            });

            return isValid;
        },

        validateField(field) {
            const value = field.value.trim();
            let isValid = true;
            let errorMessage = '';

            // التحقق من الحقول المطلوبة
            if (field.hasAttribute('required') && !value) {
                isValid = false;
                errorMessage = 'هذا الحقل مطلوب';
            }

            // التحقق من البريد الإلكتروني
            if (field.type === 'email' && value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    isValid = false;
                    errorMessage = 'البريد الإلكتروني غير صحيح';
                }
            }

            // التحقق من طول النص
            if (field.maxLength > 0 && value.length > field.maxLength) {

                isValid = false;
                errorMessage = `النص طويل جداً (الحد الأقصى ${field.maxLength} حرف)`;
            }

            if (!isValid) {
                this.showError(field, errorMessage);
            } else {
                this.clearError(field);
            }

            return isValid;
        },

        showError(field, message) {
            this.clearError(field);
            field.classList.add('border-red-500');
            
            const errorDiv = document.createElement('div');
            errorDiv.className = 'text-red-500 text-sm mt-1 error-message';
            errorDiv.textContent = message;
            field.parentElement.appendChild(errorDiv);
        },

        clearError(field) {
            field.classList.remove('border-red-500');
            const errorMessage = field.parentElement.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.remove();
            }
        },

        async submitForm(form) {
            const submitButton = form.querySelector('button[type="submit"]');
            const originalText = submitButton.innerHTML;
            
            // تعطيل الزر وإظهار Loading
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin ml-2"></i> جاري الإرسال...';

            try {
                // محاكاة إرسال النموذج
                await Utils.delay(2000);
                
                // إخفاء النموذج وإظهار رسالة النجاح
                form.classList.add('hidden');
                document.getElementById('successMessage').classList.remove('hidden');
                
                // إعادة تعيين النموذج
                form.reset();
                
                // إعادة إظهار النموذج بعد 5 ثواني
                setTimeout(() => {
                    form.classList.remove('hidden');
                    document.getElementById('successMessage').classList.add('hidden');
                    submitButton.disabled = false;
                    submitButton.innerHTML = originalText;
                }, 5000);
                
            } catch (error) {
                console.error('Form submission error:', error);
                alert('حدث خطأ أثناء الإرسال. حاول مرة أخرى.');
                submitButton.disabled = false;
                submitButton.innerHTML = originalText;
            }
        }
    };

    // ============================================
    // 7. FAQ ACCORDION MODULE
    // ============================================
    const FAQ = {
        init() {
            const faqItems = document.querySelectorAll('.faq-item');
            
            faqItems.forEach(item => {
                const question = item.querySelector('.faq-question');
                
                question.addEventListener('click', () => {
                    const isActive = item.classList.contains('active');
                    
                    // إغلاق جميع الأسئلة الأخرى
                    faqItems.forEach(otherItem => {
                        otherItem.classList.remove('active');
                    });
                    
                    // فتح أو إغلاق السؤال الحالي
                    if (!isActive) {
                        item.classList.add('active');
                    }
                });
            });
        }
    };

    // ============================================
    // 8. MOBILE MENU MODULE
    // ============================================
const MobileMenu = {
    init() {
        const menuButton = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');
        
        if (!menuButton || !mobileMenu) return;

        // عند الضغط على الزرار
        menuButton.addEventListener('click', () => {
            mobileMenu.classList.toggle('show'); // بدل hidden

            // تغيير الأيقونة
            const icon = menuButton.querySelector('i');
            icon.classList.toggle('fa-bars');
            icon.classList.toggle('fa-times');
        });

        // إغلاق القائمة عند النقر على أي رابط
        const menuLinks = mobileMenu.querySelectorAll('a');
        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('show'); // اخفاء القائمة
                const icon = menuButton.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars'); // إعادة أيقونة الزرار
            });
        });
    }
};

    // ============================================
    // 9. SMOOTH SCROLL MODULE
    // ============================================
    const SmoothScroll = {
        init() {
            const links = document.querySelectorAll('a[href^="#"]');
            
            links.forEach(link => {
                link.addEventListener('click', (e) => {
                    const href = link.getAttribute('href');
                    if (href === '#') return;
                    
                    e.preventDefault();
                    const target = document.querySelector(href);
                    
                    if (target) {
                        Utils.smoothScrollTo(target);
                    }
                });
            });
        }
    };

    // ============================================
    // 10. LOADING SCREEN MODULE
    // ============================================
    const LoadingScreen = {
        init() {
            this.createLoader();
            this.hideLoader();
        },

        createLoader() {
            const loader = document.createElement('div');
            loader.id = 'pageLoader';
            loader.className = 'fixed inset-0 bg-white z-[99999] flex items-center justify-center';
            loader.innerHTML = `
                <div class="text-center">
                    <div class="relative w-24 h-24 mx-auto mb-6">
                        <div class="absolute inset-0 border-4 border-green-200 rounded-full"></div>
                        <div class="absolute inset-0 border-4 border-green-500 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                    <h3 class="text-2xl font-black text-gray-800 mb-2">دليل الحياة الصحية</h3>
                    <p class="text-gray-600">جاري التحميل...</p>
                </div>
            `;
            document.body.appendChild(loader);
        },

        async hideLoader() {
            await Utils.delay(CONFIG.LOADING_MIN_TIME);
            
            const loader = document.getElementById('pageLoader');
            if (loader) {
                loader.style.opacity = '0';
                loader.style.transition = 'opacity 0.5s ease';
                
                setTimeout(() => {
                    loader.remove();
                }, 500);
            }
        }
    };

    // ============================================
    // 11. ANALYTICS MODULE
    // ============================================
    const Analytics = {
        init() {
            this.trackPageView();
            this.trackClicks();
            this.trackScrollDepth();
        },

        trackPageView() {
            const pageData = {
                url: window.location.href,
                title: document.title,
                timestamp: new Date().toISOString()
            };
            console.log('Page View:', pageData);
        },

        trackClicks() {
            const buttons = document.querySelectorAll('.btn, button, a');
            buttons.forEach(button => {
                button.addEventListener('click', (e) => {
                    const clickData = {
                        element: e.target.tagName,
                        text: e.target.textContent.trim().substring(0, 50),
                        timestamp: new Date().toISOString()
                    };
                    console.log('Click:', clickData);
                });
            });
        },

        trackScrollDepth() {
            let maxScroll = 0;
            
            window.addEventListener('scroll', () => {
                const scrollPercentage = Math.round(
                    (window.pageYOffset / (document.documentElement.scrollHeight - window.innerHeight)) * 100
                );
                
                if (scrollPercentage > maxScroll) {
                    maxScroll = scrollPercentage;
                    
                    if (maxScroll === 25 || maxScroll === 50 || maxScroll === 75 || maxScroll === 100) {
                        console.log(`Scroll Depth: ${maxScroll}%`);
                    }
                }
            });
        }
    };

    // ============================================
    // 12. PERFORMANCE OPTIMIZATION MODULE
    // ============================================
    const Performance = {
        init() {
            this.lazyLoadImages();
            this.prefetchLinks();
        },

        lazyLoadImages() {
            const images = document.querySelectorAll('img[data-src]');
            
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                });
            });

            images.forEach(img => imageObserver.observe(img));
        },

        prefetchLinks() {
            const links = document.querySelectorAll('a[href$=".html"]');
            
            links.forEach(link => {
                link.addEventListener('mouseenter', () => {
                    const prefetchLink = document.createElement('link');
                    prefetchLink.rel = 'prefetch';
                    prefetchLink.href = link.href;
                    document.head.appendChild(prefetchLink);
                }, { once: true });
            });
        }
    };

    // ============================================
    // 13. INITIALIZATION
    // ============================================
    function initializeApp() {
        // التحقق من جاهزية DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', startApp);
        } else {
            startApp();
        }
    }

    function startApp() {
        console.log('🚀 Application Starting...');
        
        // تهيئة جميع الوحدات
        LoadingScreen.init();
        WelcomeMessage.init();
        ScrollEffects.init();
        CounterAnimation.init();
        FormValidation.init();
        FAQ.init();
        MobileMenu.init();
        SmoothScroll.init();
        Analytics.init();
        Performance.init();
        
        console.log('✅ Application Ready!');
    }

    // بدء التطبيق
    initializeApp();

})();