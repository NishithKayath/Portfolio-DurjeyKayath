/**
 * Main JavaScript File
 * Handles all interactive functionality for the portfolio website
 */

// DOM Content Loaded Event Listener
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

/**
 * Initialize the application
 */
function initializeApp() {
    initializeNavigation();
    renderArticles();
    initializeCategoryFilters();
    initializeSearch();
    initializeViewToggle();
    initializeTestimonialSlider();
    initializeContactForm();
    initializeScrollEffects();
    
    // Check if we're on the article page
    if (window.location.pathname.includes('article.html')) {
        initializeArticlePage();
    }
    
    console.log('Portfolio application initialized successfully');
}

/**
 * Navigation functionality
 */
function initializeNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile navigation toggle
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });
    }

    // Close mobile menu when clicking on a link
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navToggle.classList.remove('active');
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    // Active link highlighting based on scroll position
    updateActiveNavLink();
    window.addEventListener('scroll', throttle(updateActiveNavLink, 100));
}

/**
 * Update active navigation link based on scroll position
 */
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');
    
    let currentSection = '';
    const scrollPosition = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');

        if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            currentSection = sectionId;
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSection}`) {
            link.classList.add('active');
        }
    });
}

/**
 * Render articles from ArticleManager data
 */
function renderArticles(category = 'all', searchTerm = '') {
    const articlesContainer = document.getElementById('articles-container');
    const loadingState = document.getElementById('articles-loading');
    const noResults = document.getElementById('no-results');
    
    if (!articlesContainer) return;

    // Show loading state
    if (loadingState) loadingState.style.display = 'block';
    if (noResults) noResults.style.display = 'none';

    // Simulate loading delay for better UX
    setTimeout(() => {
        let articles = ArticleManager.getAllArticles();
        
        // Filter by category if specified
        if (category !== 'all') {
            articles = ArticleManager.getArticlesByCategory(category);
        }
        
        // Filter by search term if specified
        if (searchTerm) {
            articles = articles.filter(article => 
                article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
                article.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                article.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
            );
        }
        
        // Sort by date (newest first) and featured articles first
        articles.sort((a, b) => {
            if (a.featured && !b.featured) return -1;
            if (!a.featured && b.featured) return 1;
            return new Date(b.date) - new Date(a.date);
        });
        
        // Hide loading state
        if (loadingState) loadingState.style.display = 'none';
        
        // Show no results if needed
        if (articles.length === 0) {
            if (noResults) noResults.style.display = 'block';
            articlesContainer.innerHTML = '';
            return;
        }
        
        // Render articles
        articlesContainer.innerHTML = articles.map((article, index) => `
            <article class="article-card ${article.featured ? 'featured' : ''}" data-category="${article.category}" style="animation-delay: ${index * 0.1}s">
                <div class="article-content">
                    <div class="article-meta">
                        <span class="article-category">${article.category}</span>
                        <span class="article-read-time">${article.readTime}</span>
                    </div>
                    <h3 class="article-title">${article.title}</h3>
                    <p class="article-excerpt">${article.excerpt}</p>
                    <div class="article-tags">
                        ${article.tags.map(tag => `<span class="article-tag">${tag}</span>`).join('')}
                    </div>
                    <a href="article.html?id=${article.id}" class="article-read-more">Read More</a>
                </div>
            </article>
        `).join('');

        // Add scroll animations to new articles
        addScrollAnimationsToElements(articlesContainer.querySelectorAll('.article-card'));
    }, 300);
}

/**
 * Initialize search functionality
 */
function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    let searchTimeout;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        const searchTerm = this.value.trim();
        
        // Debounce search to avoid excessive filtering
        searchTimeout = setTimeout(() => {
            const currentCategory = getCurrentCategory();
            renderArticles(currentCategory, searchTerm);
        }, 300);
    });

    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const searchTerm = this.value.trim();
            const currentCategory = getCurrentCategory();
            renderArticles(currentCategory, searchTerm);
        }
    });
}

/**
 * Get current active category
 */
function getCurrentCategory() {
    const activeFilter = document.querySelector('.filter-btn.active');
    return activeFilter ? activeFilter.getAttribute('data-category') : 'all';
}

/**
 * Clear search functionality
 */
function clearSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.value = '';
        const currentCategory = getCurrentCategory();
        renderArticles(currentCategory);
    }
}

/**
 * Initialize view toggle functionality
 */
function initializeViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    const articlesContainer = document.getElementById('articles-container');
    
    if (!articlesContainer) return;

    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            
            // Update active button
            viewButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Update container class
            articlesContainer.className = view === 'list' ? 'articles-list' : 'articles-grid';
        });
    });
}

/**
 * Initialize category filters
 */
function initializeCategoryFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const categoryCards = document.querySelectorAll('.category-card');

    if (filterButtons.length === 0) return;

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            
            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filter category cards
            categoryCards.forEach(card => {
                if (category === 'all' || card.getAttribute('data-category') === category) {
                    card.classList.remove('hidden');
                    card.style.animation = 'fadeInUp 0.5s ease';
                } else {
                    card.classList.add('hidden');
                }
            });
            
            // Update articles display
            const searchTerm = document.getElementById('search-input')?.value.trim() || '';
            renderArticles(category, searchTerm);
        });
    });

    // Add click handlers to category cards
    categoryCards.forEach(card => {
        card.addEventListener('click', function() {
            const category = this.getAttribute('data-category');
            if (category) {
                // Find and click the corresponding filter button
                const filterBtn = document.querySelector(`.filter-btn[data-category="${category}"]`);
                if (filterBtn) {
                    filterBtn.click();
                }
            }
        });
    });
}

/**
 * Initialize testimonial slider
 */
function initializeTestimonialSlider() {
    const track = document.getElementById('testimonial-track');
    const prevButton = document.getElementById('testimonial-prev');
    const nextButton = document.getElementById('testimonial-next');
    const dotsContainer = document.getElementById('testimonial-dots');
    
    if (!track) return;

    const testimonials = getTestimonialsData();
    let currentIndex = 0;

    // Render testimonials
    track.innerHTML = testimonials.map(testimonial => `
        <div class="testimonial-card">
            <p class="testimonial-text">"${testimonial.text}"</p>
            <div class="testimonial-author">${testimonial.author}</div>
            <div class="testimonial-role">${testimonial.role}</div>
        </div>
    `).join('');

    // Create dots
    dotsContainer.innerHTML = testimonials.map((_, index) => `
        <button class="dot ${index === 0 ? 'active' : ''}" data-index="${index}" aria-label="Go to testimonial ${index + 1}"></button>
    `).join('');

    const dots = dotsContainer.querySelectorAll('.dot');

    // Update slider position
    function updateSlider() {
        track.style.transform = `translateX(-${currentIndex * 100}%)`;
        
        // Update dots
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === currentIndex);
        });
    }

    // Next slide
    function nextSlide() {
        currentIndex = (currentIndex + 1) % testimonials.length;
        updateSlider();
    }

    // Previous slide
    function prevSlide() {
        currentIndex = (currentIndex - 1 + testimonials.length) % testimonials.length;
        updateSlider();
    }

    // Event listeners
    if (nextButton) nextButton.addEventListener('click', nextSlide);
    if (prevButton) prevButton.addEventListener('click', prevSlide);

    // Dot navigation
    dots.forEach(dot => {
        dot.addEventListener('click', function() {
            currentIndex = parseInt(this.getAttribute('data-index'));
            updateSlider();
        });
    });

    // Auto-play (optional)
    let autoplayInterval = setInterval(nextSlide, 5000);

    // Pause on hover
    const slider = document.querySelector('.testimonials-slider');
    if (slider) {
        slider.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
        slider.addEventListener('mouseleave', () => {
            autoplayInterval = setInterval(nextSlide, 5000);
        });
    }
}

/**
 * Get testimonials data
 */
function getTestimonialsData() {
    return [
        {
            text: "Working with this content writer has been a game-changer for our business. The articles are well-researched, engaging, and perfectly aligned with our brand voice.",
            author: "Sarah Johnson",
            role: "Marketing Director, TechCorp"
        },
        {
            text: "Exceptional writing quality and attention to detail. Our blog traffic has increased by 300% since we started using their content services.",
            author: "Michael Chen",
            role: "CEO, StartupHub"
        },
        {
            text: "The SEO content they created helped us rank on the first page for several competitive keywords. Highly recommended!",
            author: "Emily Rodriguez",
            role: "Founder, EcoLiving"
        },
        {
            text: "Professional, reliable, and talented. They consistently deliver high-quality content that resonates with our target audience.",
            author: "David Thompson",
            role: "CMO, FinanceFlow"
        }
    ];
}

/**
 * Initialize contact form
 */
function initializeContactForm() {
    const form = document.getElementById('contact-form');
    
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            submitForm();
        }
    });

    // Real-time validation
    const inputs = form.querySelectorAll('.form-input, .form-textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateField(this);
            }
        });
    });
}

/**
 * Validate the entire form
 */
function validateForm() {
    const form = document.getElementById('contact-form');
    const inputs = form.querySelectorAll('.form-input, .form-textarea');
    let isValid = true;

    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });

    return isValid;
}

/**
 * Validate individual field
 */
function validateField(field) {
    const fieldName = field.name;
    const fieldValue = field.value.trim();
    const errorElement = document.getElementById(`${fieldName}-error`);
    
    // Reset error state
    field.classList.remove('error');
    if (errorElement) errorElement.textContent = '';

    // Validation rules
    let isValid = true;
    let errorMessage = '';

    switch (fieldName) {
        case 'name':
            if (!fieldValue) {
                isValid = false;
                errorMessage = 'Name is required';
            } else if (fieldValue.length < 2) {
                isValid = false;
                errorMessage = 'Name must be at least 2 characters';
            }
            break;
            
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!fieldValue) {
                isValid = false;
                errorMessage = 'Email is required';
            } else if (!emailRegex.test(fieldValue)) {
                isValid = false;
                errorMessage = 'Please enter a valid email address';
            }
            break;
            
        case 'message':
            if (!fieldValue) {
                isValid = false;
                errorMessage = 'Message is required';
            } else if (fieldValue.length < 10) {
                isValid = false;
                errorMessage = 'Message must be at least 10 characters';
            }
            break;
    }

    // Show error if invalid
    if (!isValid) {
        field.classList.add('error');
        if (errorElement) errorElement.textContent = errorMessage;
    }

    return isValid;
}

/**
 * Submit form (placeholder for actual submission)
 */
function submitForm() {
    const form = document.getElementById('contact-form');
    const submitButton = form.querySelector('button[type="submit"]');
    
    // Show loading state
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    
    // Simulate form submission
    setTimeout(() => {
        // Show success message
        const successMessage = document.createElement('div');
        successMessage.className = 'success-message';
        successMessage.textContent = 'Thank you for your message! I\'ll get back to you soon.';
        
        form.insertBefore(successMessage, form.firstChild);
        
        // Reset form
        form.reset();
        
        // Reset button
        submitButton.disabled = false;
        submitButton.textContent = 'Send Message';
        
        // Remove success message after 5 seconds
        setTimeout(() => {
            if (successMessage.parentNode) {
                successMessage.remove();
            }
        }, 5000);
        
        console.log('Form submitted successfully');
    }, 1500);
}

/**
 * Initialize scroll effects
 */
function initializeScrollEffects() {
    // Smooth scroll for anchor links
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                const headerOffset = 80; // Account for fixed header
                const elementPosition = targetElement.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Add scroll animations for elements
    addScrollAnimations();
}

/**
 * Add scroll animations for various elements
 */
function addScrollAnimations() {
    // Elements to animate on scroll
    const animatedElements = document.querySelectorAll('.service-card, .article-card, .category-card');
    addScrollAnimationsToElements(animatedElements);
}

/**
 * Add scroll animations to specific elements
 */
function addScrollAnimationsToElements(elements) {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animation = 'fadeInUp 0.6s ease forwards';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        observer.observe(element);
    });
}

/**
 * Initialize article page functionality
 */
function initializeArticlePage() {
    const urlParams = new URLSearchParams(window.location.search);
    const articleId = urlParams.get('id');
    
    if (!articleId) {
        // If no article ID, redirect to homepage
        window.location.href = 'index.html';
        return;
    }
    
    const article = ArticleManager.getArticleById(articleId);
    
    if (!article) {
        // Article not found, show error message
        showArticleNotFound();
        return;
    }
    
    renderArticle(article);
    renderRelatedArticles(articleId);
    renderArticleNavigation(articleId);
    updatePageMetadata(article);
}

/**
 * Render single article
 */
function renderArticle(article) {
    // Update article metadata
    document.getElementById('article-title').textContent = article.title;
    document.getElementById('article-category').textContent = article.category;
    document.getElementById('article-category-breadcrumb').textContent = article.category;
    document.getElementById('article-date').textContent = formatDate(article.date);
    
    // Update page title
    document.title = `${article.title} - Durjey Kayath`;
    
    // Render article content
    document.getElementById('article-body').innerHTML = article.content;
}

/**
 * Render related articles
 */
function renderRelatedArticles(currentArticleId) {
    const relatedArticles = ArticleManager.getRelatedArticles(currentArticleId);
    const relatedContainer = document.getElementById('related-articles');
    
    if (!relatedContainer || relatedArticles.length === 0) return;
    
    relatedContainer.innerHTML = relatedArticles.map(article => `
        <div class="related-article">
            <span class="article-category">${article.category}</span>
            <h4><a href="article.html?id=${article.id}">${article.title}</a></h4>
            <time class="article-date">${formatDate(article.date)}</time>
        </div>
    `).join('');
}

/**
 * Render article navigation (previous/next)
 */
function renderArticleNavigation(currentArticleId) {
    const adjacent = ArticleManager.getAdjacentArticles(currentArticleId);
    const prevLink = document.getElementById('prev-article');
    const nextLink = document.getElementById('next-article');
    const prevTitle = document.getElementById('prev-title');
    const nextTitle = document.getElementById('next-title');
    
    if (adjacent.previous) {
        prevLink.href = `article.html?id=${adjacent.previous.id}`;
        prevTitle.textContent = adjacent.previous.title;
    } else {
        prevLink.style.display = 'none';
    }
    
    if (adjacent.next) {
        nextLink.href = `article.html?id=${adjacent.next.id}`;
        nextTitle.textContent = adjacent.next.title;
    } else {
        nextLink.style.display = 'none';
    }
}

/**
 * Update page metadata for SEO
 */
function updatePageMetadata(article) {
    // Update meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
        metaDescription = document.createElement('meta');
        metaDescription.name = 'description';
        document.head.appendChild(metaDescription);
    }
    metaDescription.content = article.excerpt;
    
    // Update Open Graph tags
    updateMetaTag('property', 'og:title', article.title);
    updateMetaTag('property', 'og:description', article.excerpt);
    updateMetaTag('property', 'og:type', 'article');
    updateMetaTag('property', 'og:url', window.location.href);
    
    // Update Twitter Card tags
    updateMetaTag('name', 'twitter:title', article.title);
    updateMetaTag('name', 'twitter:description', article.excerpt);
}

/**
 * Update or create meta tag
 */
function updateMetaTag(attribute, name, content) {
    let tag = document.querySelector(`[${attribute}="${name}"]`);
    if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attribute, name);
        document.head.appendChild(tag);
    }
    tag.content = content;
}

/**
 * Show article not found message
 */
function showArticleNotFound() {
    const articleContent = document.querySelector('.article-body');
    if (articleContent) {
        articleContent.innerHTML = `
            <div class="error-message" style="text-align: center; padding: var(--spacing-2xl);">
                <h2>Article Not Found</h2>
                <p>Sorry, the article you're looking for doesn't exist or has been removed.</p>
                <a href="index.html" class="btn btn-primary">Back to Articles</a>
            </div>
        `;
    }
    
    // Update page title
    document.title = 'Article Not Found - Durjey Kayath';
}

/**
 * Format date for display
 */
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
}

/**
 * Utility functions
 */

// Debounce function for performance optimization
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Throttle function for scroll events
function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

console.log('Main script loaded successfully');
