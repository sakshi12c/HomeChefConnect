// Animation Helper Functions
// Provides reusable animations for interactive elements

// Scroll-triggered animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.animation = 'fadeInUp 0.6s ease-out forwards';
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

// Observe all animated elements
document.addEventListener('DOMContentLoaded', () => {
    const animatedElements = document.querySelectorAll(
        '.feature-card, .how-it-works-card, .testimonial-card, .stat-card'
    );
    animatedElements.forEach(el => observer.observe(el));

    addScrollEffect();
    addSmoothScroll();
    addRippleEffect();
    addInputEffects();
});

// Navbar scroll effect
function addScrollEffect() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// Smooth scroll for anchor links
function addSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Ripple effect on buttons
function addRippleEffect() {
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const ripple = document.createElement('span');
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                pointer-events: none;
                animation: expand 0.6s ease-out;
            `;

            this.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        });
    });
}

@keyframes expand {
    to {
        width: 300px;
        height: 300px;
        opacity: 0;
        left: -150px;
        top: -150px;
    }
}

// Input focus effects
function addInputEffects() {
    const inputs = document.querySelectorAll('.form-control, .form-select');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement?.classList.add('input-focused');
            const label = this.previousElementSibling;
            if (label?.classList.contains('form-label')) {
                label.style.color = 'var(--primary-color)';
            }
        });

        input.addEventListener('blur', function() {
            this.parentElement?.classList.remove('input-focused');
            const label = this.previousElementSibling;
            if (label?.classList.contains('form-label')) {
                label.style.color = '';
            }
        });
    });
}

// Show toast notification
function showToast(message, type = 'info', duration = 3000) {
    const toastContainer = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.style.cssText = `
        background-color: ${getToastColor(type)};
        color: white;
        margin-bottom: 10px;
        padding: 15px;
        border-radius: 10px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideInDown 0.4s ease-out;
    `;
    
    toast.innerHTML = `<strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${message}`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeInUp 0.4s ease-out forwards';
        setTimeout(() => toast.remove(), 400);
    }, duration);
}

// Get toast color based on type
function getToastColor(type) {
    const colors = {
        'success': '#27ae60',
        'error': '#e74c3c',
        'info': '#3498db',
        'warning': '#f39c12'
    };
    return colors[type] || colors['info'];
}

// Create toast container if not exists
function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 9999;
        width: 300px;
        max-width: 90vw;
    `;
    document.body.appendChild(container);
    return container;
}

// Show loader
function showLoader(message = 'Loading...') {
    const loader = document.createElement('div');
    loader.id = 'loader';
    loader.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 9999;
        animation: fadeInUp 0.3s ease-out;
    `;
    
    loader.innerHTML = `
        <div style="
            background: white;
            padding: 30px;
            border-radius: 15px;
            text-align: center;
        ">
            <div class="spinner" style="margin: 0 auto 15px; width: 50px; height: 50px;"></div>
            <p style="color: #333; margin: 0;">${message}</p>
        </div>
    `;
    
    document.body.appendChild(loader);
}

// Hide loader
function hideLoader() {
    const loader = document.getElementById('loader');
    if (loader) {
        loader.style.animation = 'fadeInUp 0.3s ease-out forwards';
        setTimeout(() => loader.remove(), 300);
    }
}

// Shake animation for errors
function shakeElement(element, duration = 500) {
    element.style.animation = 'none';
    setTimeout(() => {
        element.style.animation = `shake ${duration}ms`;
    }, 10);
}

// Add CSS for shake animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    @keyframes expand {
        to {
            width: 300px;
            height: 300px;
            opacity: 0;
            left: -150px;
            top: -150px;
        }
    }
`;
document.head.appendChild(style);

// Parallax effect
function addParallaxEffect() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    window.addEventListener('scroll', () => {
        parallaxElements.forEach(el => {
            const scrollPosition = window.pageYOffset;
            const speed = el.dataset.parallax || 0.5;
            el.style.transform = `translateY(${scrollPosition * speed}px)`;
        });
    });
}

// Counter animation
function animateCounter(element, target, duration = 2000) {
    let current = 0;
    const increment = target / (duration / 16);
    const counter = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(counter);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, 16);
}

// Export functions
window.showToast = showToast;
window.showLoader = showLoader;
window.hideLoader = hideLoader;
window.shakeElement = shakeElement;
window.addParallaxEffect = addParallaxEffect;
window.animateCounter = animateCounter;