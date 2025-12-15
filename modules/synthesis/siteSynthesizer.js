class SiteSynthesizer {
    constructor() {
        this.templates = {
            corporate: this.generateCorporateTemplate.bind(this),
            startup: this.generateStartupTemplate.bind(this),
            portfolio: this.generatePortfolioTemplate.bind(this),
            minimal: this.generateMinimalTemplate.bind(this)
        };
    }

    /* Основной метод для генерации сайта */
    generateSite(designSystem, templateType = 'corporate') {
        const template = this.templates[templateType] || this.templates.corporate;
        return template(designSystem);
    }

    /* Корпоративный шаблон с использованием layout токенов */
    generateCorporateTemplate(designSystem) {
        const colors = this.normalizeColors(designSystem.colors.palette);
        const typography = this.normalizeTypography(designSystem.typography.styles);
        const layoutTokens = designSystem.layoutTokens || this.generateDefaultLayoutTokens();
        const compositionTokens = designSystem.compositionTokens || {};
        
        console.log('🎨 Composition tokens for synthesis:', compositionTokens);
        
        // Используем данные из композиционного анализа
        const layoutType = compositionTokens.layout?.type || 'centered';
        const hasHero = compositionTokens.layout?.hasHero !== false;
        const hasCardGrid = compositionTokens.layout?.hasCardGrid || false;
        
        // Определяем структуру на основе анализа
        const useHero = hasHero;
        const useGridLayout = hasCardGrid;
        const gridColumns = useGridLayout ? 'grid-3' : 'grid-2';
        
        return `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${designSystem.domain || 'Синтезированный сайт'}</title>
    <style>
        ${this.generateGlobalCSS(colors, typography, layoutTokens)}
        ${this.generateLayoutCSS(layoutType, useGridLayout)}
    </style>
</head>
<body>
    ${this.generateCorporateStructure(colors, typography, layoutTokens, designSystem, layoutType, useHero, gridColumns)}
</body>
</html>`;
    }

    generateLayoutCSS(layoutType, useGridLayout) {
        let css = '';
        
        // CSS для разных типов layout
        switch(layoutType) {
            case 'grid':
                css += `
                .main-container {
                    display: grid;
                    gap: var(--grid-gap, 24px);
                }
                
                @media (min-width: 768px) {
                    .main-container {
                        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    }
                }
                `;
                break;
                
            case 'flexbox':
                css += `
                .main-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: var(--grid-gap, 24px);
                }
                
                .main-container > * {
                    flex: 1;
                    min-width: 300px;
                }
                `;
                break;
                
            case 'full-width':
                css += `
                .container {
                    max-width: 100% !important;
                    padding: 0 !important;
                }
                
                section {
                    padding-left: var(--container-padding) !important;
                    padding-right: var(--container-padding) !important;
                }
                `;
                break;
        }
        
        return css;
    }

    generateCorporateStructure(colors, typography, layoutTokens, designSystem, layoutType, useHero, gridColumns) {
        return `
    <!-- Header -->
    <header class="header" style="background-color: ${colors.surface || colors.background || '#f8f9fa'};">
        <nav class="nav container flex justify-between items-center p-3">
            <div class="logo" style="color: ${colors.primary || '#007bff'}; font-size: 1.5rem; font-weight: bold;">
                ${this.extractBrandName(designSystem.domain) || 'Brand'}
            </div>
            <ul class="nav-menu flex gap-3">
                <li><a href="#home" style="color: ${colors.text || '#333333'};">Главная</a></li>
                <li><a href="#about" style="color: ${colors.text || '#333333'};">О нас</a></li>
                <li><a href="#services" style="color: ${colors.text || '#333333'};">Услуги</a></li>
                <li><a href="#contact" style="color: ${colors.text || '#333333'};">Контакты</a></li>
            </ul>
            <button class="btn-primary" style="background-color: ${colors.primary || '#007bff'}; color: ${this.getContrastColor(colors.primary || '#007bff')};">
                Связаться
            </button>
        </nav>
    </header>

    ${useHero ? this.generateHeroSection(colors, typography, layoutType) : ''}

    <!-- Features Section -->
    <section id="about" class="features container mt-5">
        <h2 class="text-center text-primary mb-4">Наши преимущества</h2>
        <div class="main-container ${gridColumns} gap-4">
            ${this.generateFeatureCards(colors, typography, 3)}
        </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="services container mt-5">
        <h2 class="text-center text-primary mb-4">Наши услуги</h2>
        <div class="main-container ${gridColumns} gap-4">
            ${this.generateServiceCards(colors, typography, 4)}
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="contact container mt-5 mb-5">
        <h2 class="text-center text-primary mb-4">Свяжитесь с нами</h2>
        <div class="${layoutType === 'grid' ? 'grid grid-2' : 'flex flex-col'} gap-5">
            <div class="contact-info">
                <h3 class="text-secondary mb-3">Контактная информация</h3>
                <p class="mb-2"><strong>Email:</strong> info@${designSystem.domain || 'example.com'}</p>
                <p class="mb-2"><strong>Телефон:</strong> +7 (999) 999-99-99</p>
                <p class="mb-2"><strong>Адрес:</strong> г. Москва, ул. Примерная, д. 1</p>
            </div>
            <form class="contact-form card p-4">
                <input type="text" placeholder="Ваше имя" class="mb-3 p-3" style="width: 100%; border: 1px solid ${colors.border || '#dee2e6'}; border-radius: 4px;">
                <input type="email" placeholder="Ваш email" class="mb-3 p-3" style="width: 100%; border: 1px solid ${colors.border || '#dee2e6'}; border-radius: 4px;">
                <textarea placeholder="Ваше сообщение" rows="4" class="mb-3 p-3" style="width: 100%; border: 1px solid ${colors.border || '#dee2e6'}; border-radius: 4px;"></textarea>
                <button type="submit" class="btn-primary" style="width: 100%;">Отправить сообщение</button>
            </form>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer" style="background-color: ${colors.surface || '#343a40'}; color: ${colors.text || '#ffffff'}; padding: ${layoutTokens.spacing?.lg || '32px'} 0;">
        <div class="container text-center">
            <p>&copy; 2024 ${this.extractBrandName(designSystem.domain) || 'Company'}. Все права защищены.</p>
        </div>
    </footer>
`;
    }

    generateHeroSection(colors, typography, layoutType) {
        const heroLayout = layoutType === 'grid' ? 'grid grid-2' : 'flex flex-col';
        
        return `
    <!-- Hero Section -->
    <section id="home" class="hero container mt-5">
        <div class="${heroLayout} gap-4 items-center">
            <div class="hero-content">
                <h1 class="text-primary">Добро пожаловать в нашу компанию</h1>
                <p class="mb-4">Мы предоставляем лучшие решения для вашего бизнеса с инновационным подходом и профессиональной командой.</p>
                <div class="flex gap-3">
                    <button class="btn-primary">Начать работу</button>
                    <button class="btn-secondary">Узнать больше</button>
                </div>
            </div>
            <div class="hero-visual flex justify-center">
                <div class="card text-center p-5" style="background-color: ${colors.surface || '#f8f9fa'};">
                    <span class="material-symbols-outlined" style="font-size: 64px; color: ${colors.primary || '#007bff'};">dashboard</span>
                    <p class="mt-3">Визуальный элемент</p>
                </div>
            </div>
        </div>
    </section>
`;
    }

    /* Генерация глобальных CSS-стилей с layout токенами - ИСПРАВЛЕННАЯ ВЕРСИЯ */
generateGlobalCSS(colors, typography, layoutTokens) {
    const spacing = layoutTokens?.spacing || this.generateDefaultLayoutTokens().spacing;
    const containers = layoutTokens?.containers || this.generateDefaultLayoutTokens().containers;
    
    return `
:root {
    /* Цвета */
    --color-primary: ${colors.primary || '#007bff'};
    --color-secondary: ${colors.secondary || '#6c757d'};
    --color-accent: ${colors.accent || colors.primary || '#007bff'};
    --color-background: ${colors.background || '#ffffff'};
    --color-surface: ${colors.surface || '#f8f9fa'};
    --color-text: ${colors.text || '#333333'};
    --color-border: ${colors.border || '#dee2e6'};
    
    /* Типографика */
    --font-primary: ${typography.body?.fontFamily || 'Arial, sans-serif'};
    --font-heading: ${typography.h1?.fontFamily || 'Arial, sans-serif'};
    --font-size-base: ${typography.p?.fontSize || '16px'};
    --font-size-lg: ${typography.h3?.fontSize || '20px'};
    --font-size-xl: ${typography.h2?.fontSize || '24px'};
    --font-size-2xl: ${typography.h1?.fontSize || '32px'};
    
    /* Spacing tokens */
    --spacing-xs: ${spacing.xs || '8px'};
    --spacing-sm: ${spacing.sm || '16px'};
    --spacing-md: ${spacing.md || '24px'};
    --spacing-lg: ${spacing.lg || '32px'};
    --spacing-xl: ${spacing.xl || '48px'};
    
    /* Container tokens */
    --container-max: ${containers.max || '1200px'};
    --container-padding: var(--spacing-md);
    
    /* Grid tokens */
    --grid-gap: ${layoutTokens?.grid?.gap || '24px'};
    
    /* Border radius */
    --radius-sm: 4px;
    --radius-md: 8px;
    --radius-lg: 12px;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: inherit;
}

body {
    font-family: var(--font-primary);
    line-height: 1.6;
    color: var(--color-text);
    background-color: var(--color-background);
    font-size: var(--font-size-base);
    min-height: 100vh;
}

/* Контейнер */
.container {
    max-width: var(--container-max);
    margin: 0 auto;
    padding: 0 var(--container-padding);
    width: 100%;
}

/* Типографика */
h1, h2, h3, h4, h5, h6 {
    margin-bottom: var(--spacing-md);
    line-height: 1.2;
    font-family: var(--font-heading);
    font-weight: bold;
    color: var(--color-text);
}

h1 { 
    font-size: var(--font-size-2xl); 
    color: var(--color-primary);
}

h2 { 
    font-size: var(--font-size-xl); 
    color: var(--color-primary);
}

h3 { 
    font-size: var(--font-size-lg); 
    color: var(--color-secondary);
}

p {
    margin-bottom: var(--spacing-md);
    line-height: 1.6;
    color: var(--color-text);
}

/* Кнопки */
button, .btn {
    padding: var(--spacing-sm) var(--spacing-lg);
    border: none;
    border-radius: var(--radius-md);
    cursor: pointer;
    font-size: var(--font-size-base);
    font-weight: 500;
    transition: all 0.2s ease;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-xs);
    text-decoration: none;
}

.btn-primary {
    background-color: var(--color-primary);
    color: white;
}

.btn-primary:hover {
    background-color: var(--color-accent);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.btn-secondary {
    background-color: transparent;
    border: 2px solid var(--color-primary);
    color: var(--color-primary);
}

.btn-secondary:hover {
    background-color: var(--color-primary);
    color: white;
}

/* Ссылки */
a {
    color: var(--color-primary);
    text-decoration: none;
    transition: color 0.2s ease;
}

a:hover {
    color: var(--color-accent);
    text-decoration: underline;
}

/* Сетка */
.grid {
    display: grid;
    gap: var(--grid-gap);
}

.grid-2 {
    grid-template-columns: repeat(2, 1fr);
}

.grid-3 {
    grid-template-columns: repeat(3, 1fr);
}

.grid-4 {
    grid-template-columns: repeat(4, 1fr);
}

/* Flexbox */
.flex {
    display: flex;
}

.flex-col {
    flex-direction: column;
}

.flex-row {
    flex-direction: row;
}

.items-center {
    align-items: center;
}

.justify-between {
    justify-content: space-between;
}

.justify-center {
    justify-content: center;
}

.gap-2 {
    gap: var(--spacing-sm);
}

.gap-3 {
    gap: var(--spacing-md);
}

.gap-4 {
    gap: var(--spacing-lg);
}

/* Отступы */
.mt-2 { margin-top: var(--spacing-sm); }
.mt-3 { margin-top: var(--spacing-md); }
.mt-4 { margin-top: var(--spacing-lg); }
.mt-5 { margin-top: var(--spacing-xl); }

.mb-2 { margin-bottom: var(--spacing-sm); }
.mb-3 { margin-bottom: var(--spacing-md); }
.mb-4 { margin-bottom: var(--spacing-lg); }
.mb-5 { margin-bottom: var(--spacing-xl); }

.p-3 { padding: var(--spacing-md); }
.p-4 { padding: var(--spacing-lg); }
.p-5 { padding: var(--spacing-xl); }

/* Текст */
.text-center { text-align: center; }
.text-primary { color: var(--color-primary); }
.text-secondary { color: var(--color-secondary); }

/* Карточки */
.card {
    background-color: var(--color-surface);
    border-radius: var(--radius-md);
    padding: var(--spacing-lg);
    border: 1px solid var(--color-border);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.card:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.1);
}

/* Адаптивность */
@media (max-width: 768px) {
    .grid-2, .grid-3, .grid-4 {
        grid-template-columns: 1fr;
    }
    
    h1 { font-size: calc(var(--font-size-2xl) * 0.8); }
    h2 { font-size: calc(var(--font-size-xl) * 0.8); }
    h3 { font-size: calc(var(--font-size-lg) * 0.8); }
    
    .container {
        padding: 0 var(--spacing-sm);
    }
}
`;
}

    /* Генерация структуры сайта на основе layout анализа - ИСПРАВЛЕННАЯ */
/* Генерация структуры сайта на основе layout анализа - УСТОЙЧИВАЯ ВЕРСИЯ */
generateCorporateStructure(colors, typography, layoutTokens, designSystem) {
    // Защита от undefined
    const patterns = designSystem?.layout?.patterns || {};
    const spacing = layoutTokens?.spacing || this.generateDefaultLayoutTokens().spacing;
    const containers = layoutTokens?.containers || this.generateDefaultLayoutTokens().containers;
    
    // Убедимся, что colors существуют
    const safeColors = colors || this.normalizeColors([]);
    
    // Определяем структуру на основе паттернов
    const showHero = patterns.hasHero !== false;
    const showFeatures = patterns.hasFeatures !== false;
    const showServices = patterns.hasServices !== false;
    const useGrid = patterns.hasGrid !== false;
    
    // Определяем количество колонок
    const gridColumns = useGrid ? 
        (patterns.hasCardGrid ? 'grid-3' : 'grid-2') : 
        'flex flex-col';

    return `
    <!-- Header -->
    <header class="header" style="background-color: ${safeColors.surface || safeColors.background || '#f8f9fa'};">
        <nav class="nav container flex justify-between items-center p-3">
            <div class="logo" style="color: ${safeColors.primary || '#007bff'}; font-size: 1.5rem; font-weight: bold;">
                ${this.extractBrandName(designSystem?.domain) || 'Brand'}
            </div>
            <ul class="nav-menu flex gap-3">
                <li><a href="#home" style="color: ${safeColors.text || '#333333'};">Главная</a></li>
                <li><a href="#about" style="color: ${safeColors.text || '#333333'};">О нас</a></li>
                <li><a href="#services" style="color: ${safeColors.text || '#333333'};">Услуги</a></li>
                <li><a href="#contact" style="color: ${safeColors.text || '#333333'};">Контакты</a></li>
            </ul>
            <button class="btn-primary" style="background-color: ${safeColors.primary || '#007bff'}; color: ${this.getContrastColor(safeColors.primary || '#007bff')};">
                Связаться
            </button>
        </nav>
    </header>

    ${showHero ? `
    <!-- Hero Section -->
    <section id="home" class="hero container mt-5">
        <div class="grid grid-2 gap-4 items-center">
            <div class="hero-content">
                <h1 class="text-primary">Добро пожаловать в ${this.extractBrandName(designSystem?.domain) || 'нашу компанию'}</h1>
                <p class="mb-4">Мы предоставляем лучшие решения для вашего бизнеса с инновационным подходом и профессиональной командой.</p>
                <div class="flex gap-3">
                    <button class="btn-primary">Начать работу</button>
                    <button class="btn-secondary">Узнать больше</button>
                </div>
            </div>
            <div class="hero-visual flex justify-center">
                <div class="card text-center p-5" style="background-color: ${safeColors.surface || '#f8f9fa'};">
                    <span class="material-symbols-outlined" style="font-size: 64px; color: ${safeColors.primary || '#007bff'};">dashboard</span>
                    <p class="mt-3">Визуальный элемент</p>
                </div>
            </div>
        </div>
    </section>
    ` : ''}

    ${showFeatures ? `
    <!-- Features Section -->
    <section id="about" class="features container mt-5">
        <h2 class="text-center text-primary mb-4">Наши преимущества</h2>
        <div class="${gridColumns} gap-4">
            ${this.generateFeatureCards(safeColors, typography, 3)}
        </div>
    </section>
    ` : ''}

    ${showServices ? `
    <!-- Services Section -->
    <section id="services" class="services container mt-5">
        <h2 class="text-center text-primary mb-4">Наши услуги</h2>
        <div class="${gridColumns} gap-4">
            ${this.generateServiceCards(safeColors, typography, 4)}
        </div>
    </section>
    ` : ''}

    <!-- Contact Section -->
    <section id="contact" class="contact container mt-5 mb-5">
        <h2 class="text-center text-primary mb-4">Свяжитесь с нами</h2>
        <div class="grid grid-2 gap-5">
            <div class="contact-info">
                <h3 class="text-secondary mb-3">Контактная информация</h3>
                <p class="mb-2"><strong>Email:</strong> info@${designSystem?.domain || 'example.com'}</p>
                <p class="mb-2"><strong>Телефон:</strong> +7 (999) 999-99-99</p>
                <p class="mb-2"><strong>Адрес:</strong> г. Москва, ул. Примерная, д. 1</p>
            </div>
            <form class="contact-form card p-4">
                <input type="text" placeholder="Ваше имя" class="mb-3 p-3" style="width: 100%; border: 1px solid ${safeColors.border || '#dee2e6'}; border-radius: 4px;">
                <input type="email" placeholder="Ваш email" class="mb-3 p-3" style="width: 100%; border: 1px solid ${safeColors.border || '#dee2e6'}; border-radius: 4px;">
                <textarea placeholder="Ваше сообщение" rows="4" class="mb-3 p-3" style="width: 100%; border: 1px solid ${safeColors.border || '#dee2e6'}; border-radius: 4px;"></textarea>
                <button type="submit" class="btn-primary" style="width: 100%;">Отправить сообщение</button>
            </form>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer" style="background-color: ${safeColors.surface || '#343a40'}; color: ${safeColors.text || '#ffffff'}; padding: ${spacing.lg || '32px'} 0;">
        <div class="container text-center">
            <p>&copy; 2024 ${this.extractBrandName(designSystem?.domain) || 'Company'}. Все права защищены.</p>
        </div>
    </footer>
`;
}

    generateHeroSection(colors, typography) {
        return `
    <!-- Hero Section -->
    <section id="home" class="hero container mt-4">
        <div class="grid grid-2 gap-5 align-center">
            <div class="hero-content">
                <h1>Добро пожаловать в нашу компанию</h1>
                <p>Мы предоставляем лучшие решения для вашего бизнеса с инновационным подходом и профессиональной командой.</p>
                <div class="flex gap-2 mt-3">
                    <button class="btn-primary">Начать работу</button>
                    <button class="btn-secondary">Узнать больше</button>
                </div>
            </div>
            <div class="hero-visual flex-center">
                <div class="placeholder-visual p-5">
                    <span class="material-symbols-outlined" style="font-size: 64px;">
                        dashboard
                    </span>
                    <p class="mt-2">Визуальный элемент</p>
                </div>
            </div>
        </div>
    </section>
`;
    }

    generateDefaultLayoutTokens() {
        return {
            spacing: {
                'spacing-xs': '4px',
                'spacing-sm': '8px',
                'spacing-md': '16px',
                'spacing-lg': '24px',
                'spacing-xl': '32px',
                'spacing-2xl': '48px'
            },
            containers: {
                'container-1': '640px',
                'container-2': '768px',
                'container-3': '1024px',
                'container-4': '1280px',
                'container-max': '1200px'
            },
            grid: {
                gap: '24px',
                columns: 'repeat(auto-fit, minmax(300px, 1fr))'
            },
            flex: {
                direction: 'row',
                justify: 'flex-start',
                align: 'stretch'
            }
        };
    }

    /* Генерация глобальных CSS-стилей */
    generateGlobalCSS(colors, typography) {
        return `
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: ${typography.body?.fontFamily || 'Arial, sans-serif'};
    line-height: 1.6;
    color: ${colors.text || '#333333'};
    background: ${colors.background || '#ffffff'};
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
}

/* Typography */
h1, h2, h3, h4, h5, h6 {
    margin-bottom: 1rem;
    line-height: 1.2;
}

h1 {
    font-size: ${typography.h1?.fontSize || '2.5rem'};
    font-weight: ${typography.h1?.fontWeight || 'bold'};
}

h2 {
    font-size: ${typography.h2?.fontSize || '2rem'};
    font-weight: ${typography.h2?.fontWeight || 'bold'};
}

h3 {
    font-size: ${typography.h3?.fontSize || '1.5rem'};
    font-weight: ${typography.h3?.fontWeight || '600'};
}

p {
    margin-bottom: 1rem;
    font-size: ${typography.p?.fontSize || '1rem'};
    line-height: 1.6;
}

/* Buttons */
button {
    padding: 12px 24px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-size: 1rem;
    font-weight: 500;
    transition: all 0.3s ease;
}

button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

/* Links */
a {
    color: ${colors.primary || '#007bff'};
    text-decoration: none;
    transition: color 0.3s ease;
}

a:hover {
    color: ${colors.accent || '#0056b3'};
}
`;
    }

    /* CSS для корпоративного шаблона */
    generateCorporateCSS(colors, typography) {
        return `
/* Header Styles */
.header {
    position: fixed;
    top: 0;
    width: 100%;
    z-index: 1000;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    max-width: 1200px;
    margin: 0 auto;
}

.logo {
    font-size: 1.5rem;
    font-weight: bold;
}

.nav-menu {
    display: flex;
    list-style: none;
    gap: 2rem;
}

.nav-menu a {
    color: inherit;
    font-weight: 500;
}

/* Hero Section */
.hero {
    min-height: 80vh;
    display: flex;
    align-items: center;
    padding: 100px 2rem 2rem;
    max-width: 1200px;
    margin: 0 auto;
    gap: 3rem;
}

.hero-content {
    flex: 1;
}

.hero-visual {
    flex: 1;
    display: flex;
    justify-content: center;
    align-items: center;
}

.placeholder-visual {
    width: 300px;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
}

.hero-buttons {
    display: flex;
    gap: 1rem;
    margin-top: 2rem;
}

.btn-primary, .btn-secondary {
    padding: 12px 24px;
    border-radius: 6px;
    font-weight: 500;
    transition: all 0.3s ease;
}

.btn-secondary {
    background: transparent;
}

/* Features Section */
.features {
    padding: 4rem 0;
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    margin-top: 3rem;
}

.feature-card {
    padding: 2rem;
    border-radius: 8px;
    text-align: center;
    background: ${colors.surface || '#ffffff'};
    box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    transition: transform 0.3s ease;
}

.feature-card:hover {
    transform: translateY(-5px);
}

.feature-icon {
    width: 60px;
    height: 60px;
    margin: 0 auto 1rem;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.5rem;
}

/* Services Section */
.services {
    padding: 4rem 0;
}

.services-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 2rem;
    margin-top: 3rem;
}

.service-card {
    padding: 2rem;
    border-radius: 8px;
    background: ${colors.background || '#ffffff'};
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

/* Contact Section */
.contact {
    padding: 4rem 0;
}

.contact-content {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem;
    margin-top: 3rem;
}

.contact-form {
    padding: 2rem;
    border-radius: 8px;
}

.contact-form input,
.contact-form textarea {
    width: 100%;
    padding: 12px;
    margin-bottom: 1rem;
    border-radius: 4px;
    font-size: 1rem;
}

.contact-form textarea {
    height: 120px;
    resize: vertical;
}

/* Footer */
.footer {
    padding: 2rem 0;
    text-align: center;
}

/* Responsive Design */
@media (max-width: 768px) {
    .nav {
        flex-direction: column;
        gap: 1rem;
    }
    
    .nav-menu {
        gap: 1rem;
    }
    
    .hero {
        flex-direction: column;
        text-align: center;
        padding-top: 120px;
    }
    
    .hero-buttons {
        justify-content: center;
    }
    
    .contact-content {
        grid-template-columns: 1fr;
    }
    
    .features-grid,
    .services-grid {
        grid-template-columns: 1fr;
    }
}
`;
    }

    generateCorporateTemplate(designSystem) {
        const colors = this.normalizeColors(designSystem.colors.palette);
        const typography = this.normalizeTypography(designSystem.typography.styles);
        const composition = designSystem.compositionTokens || {};
        const recommendations = designSystem.composition?.recommendations || [];
        
        console.log('🎨 Composition data for synthesis:', composition);
        console.log('💡 Recommendations:', recommendations);
        
        // Применяем рекомендации
        const layoutType = composition.layout?.type || 'centered';
        const useHero = composition.layout?.hasHero !== false;
        const useCardGrid = composition.layout?.hasCardGrid || false;
        const cardAspectRatio = composition.components?.card?.aspectRatio || '1.33';
        
        // Определяем тип карточек на основе соотношения сторон
        const cardType = parseFloat(cardAspectRatio) > 1.5 ? 'horizontal' : 
                        parseFloat(cardAspectRatio) < 0.8 ? 'vertical' : 'square';
        
        return `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${designSystem.domain || 'Синтезированный сайт'}</title>
    <style>
        ${this.generateGlobalCSS(colors, typography, composition)}
        ${this.generateLayoutSpecificCSS(layoutType, cardType)}
    </style>
</head>
<body>
    ${this.generateSiteStructure(colors, typography, composition, designSystem)}
</body>
</html>`;
    }

    generateLayoutSpecificCSS(layoutType, cardType) {
        let css = '';
        
        // Стили для разных типов layout
        switch(layoutType) {
            case 'grid':
                css += `
                .main-container {
                    display: grid;
                    grid-template-columns: 1fr;
                    gap: var(--grid-gap, 24px);
                }
                
                @media (min-width: 768px) {
                    .main-container {
                        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    }
                }
                `;
                break;
                
            case 'flexbox':
                css += `
                .main-container {
                    display: flex;
                    flex-wrap: wrap;
                    gap: var(--flex-gap, 24px);
                }
                
                .main-container > * {
                    flex: 1;
                    min-width: 300px;
                }
                `;
                break;
                
            case 'full-width':
                css += `
                .container {
                    max-width: 100%;
                    padding: 0;
                }
                
                section {
                    padding-left: var(--container-padding);
                    padding-right: var(--container-padding);
                }
                `;
                break;
        }
        
        // Стили для разных типов карточек
        switch(cardType) {
            case 'horizontal':
                css += `
                .card {
                    display: flex;
                    flex-direction: row;
                    align-items: center;
                    gap: var(--spacing-lg);
                }
                
                .card img, .card .icon {
                    width: 150px;
                    height: 100px;
                    object-fit: cover;
                    flex-shrink: 0;
                }
                `;
                break;
                
            case 'vertical':
                css += `
                .card {
                    display: flex;
                    flex-direction: column;
                    height: 400px;
                }
                
                .card img, .card .icon {
                    width: 100%;
                    height: 200px;
                    object-fit: cover;
                    margin-bottom: var(--spacing-md);
                }
                `;
                break;
                
            case 'square':
                css += `
                .card {
                    aspect-ratio: 1/1;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                }
                `;
                break;
        }
        
        return css;
    }

    generateSiteStructure(colors, typography, composition, designSystem) {
        const layoutType = composition.layout?.type || 'centered';
        const useHero = composition.layout?.hasHero !== false;
        const useCardGrid = composition.layout?.hasCardGrid || false;
        const cardType = composition.components?.card?.aspectRatio > 1.5 ? 'horizontal' : 'vertical';
        
        // Определяем количество колонок на основе типа карточек
        const gridColumns = cardType === 'horizontal' ? 'grid-2' : 'grid-3';
        
        return `
    <!-- Header -->
    <header class="header" style="background-color: ${colors.surface || colors.background || '#f8f9fa'};">
        <nav class="nav container flex justify-between items-center p-3">
            <div class="logo" style="color: ${colors.primary || '#007bff'}; font-size: 1.5rem; font-weight: bold;">
                ${this.extractBrandName(designSystem.domain) || 'Brand'}
            </div>
            <ul class="nav-menu flex gap-3">
                <li><a href="#home" style="color: ${colors.text || '#333333'};">Главная</a></li>
                <li><a href="#about" style="color: ${colors.text || '#333333'};">О нас</a></li>
                <li><a href="#services" style="color: ${colors.text || '#333333'};">Услуги</a></li>
                <li><a href="#contact" style="color: ${colors.text || '#333333'};">Контакты</a></li>
            </ul>
            <button class="btn-primary" style="background-color: ${colors.primary || '#007bff'}; color: ${this.getContrastColor(colors.primary || '#007bff')};">
                Связаться
            </button>
        </nav>
    </header>

    ${useHero ? this.generateHeroSection(colors, typography, layoutType) : ''}

    <!-- Features Section -->
    <section id="about" class="features container mt-5">
        <h2 class="text-center text-primary mb-4">Наши преимущества</h2>
        <div class="main-container ${useCardGrid ? gridColumns : 'flex-col'} gap-4">
            ${this.generateFeatureCards(colors, typography, 3, cardType)}
        </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="services container mt-5">
        <h2 class="text-center text-primary mb-4">Наши услуги</h2>
        <div class="main-container ${useCardGrid ? gridColumns : 'flex-col'} gap-4">
            ${this.generateServiceCards(colors, typography, 4, cardType)}
        </div>
    </section>

    <!-- Contact Section -->
    <section id="contact" class="contact container mt-5 mb-5">
        <h2 class="text-center text-primary mb-4">Свяжитесь с нами</h2>
        <div class="${layoutType === 'grid' ? 'grid grid-2' : 'flex flex-col'} gap-5">
            <div class="contact-info">
                <h3 class="text-secondary mb-3">Контактная информация</h3>
                <p class="mb-2"><strong>Email:</strong> info@${designSystem.domain || 'example.com'}</p>
                <p class="mb-2"><strong>Телефон:</strong> +7 (999) 999-99-99</p>
                <p class="mb-2"><strong>Адрес:</strong> г. Москва, ул. Примерная, д. 1</p>
            </div>
            <form class="contact-form card p-4">
                <input type="text" placeholder="Ваше имя" class="mb-3 p-3" style="width: 100%; border: 1px solid ${colors.border || '#dee2e6'}; border-radius: 4px;">
                <input type="email" placeholder="Ваш email" class="mb-3 p-3" style="width: 100%; border: 1px solid ${colors.border || '#dee2e6'}; border-radius: 4px;">
                <textarea placeholder="Ваше сообщение" rows="4" class="mb-3 p-3" style="width: 100%; border: 1px solid ${colors.border || '#dee2e6'}; border-radius: 4px;"></textarea>
                <button type="submit" class="btn-primary" style="width: 100%;">Отправить сообщение</button>
            </form>
        </div>
    </section>

    <!-- Footer -->
    <footer class="footer" style="background-color: ${colors.surface || '#343a40'}; color: ${colors.text || '#ffffff'}; padding: ${composition.spacing?.large || '32px'} 0;">
        <div class="container text-center">
            <p>&copy; 2024 ${this.extractBrandName(designSystem.domain) || 'Company'}. Все права защищены.</p>
        </div>
    </footer>
`;
    }

    generateFeatureCards(colors, typography, count = 3, cardType = 'vertical') {
        const features = [
            { title: 'Инновации', icon: '💡', description: 'Современные технологии и подходы' },
            { title: 'Качество', icon: '⭐', description: 'Высокое качество выполнения работ' },
            { title: 'Поддержка', icon: '🔧', description: 'Круглосуточная техническая поддержка' },
            { title: 'Опыт', icon: '🏆', description: 'Многолетний опыт в отрасли' },
            { title: 'Надежность', icon: '🛡️', description: 'Гарантия надежности и безопасности' },
            { title: 'Скорость', icon: '⚡', description: 'Быстрое выполнение задач' }
        ];

        return features.slice(0, count).map(feature => `
            <div class="card ${cardType}">
                <div class="icon mb-3" style="font-size: 48px; color: ${colors.primary || '#007bff'};">
                    ${feature.icon}
                </div>
                <h3 class="text-center text-primary">${feature.title}</h3>
                <p class="text-center">${feature.description}</p>
            </div>
        `).join('');
    }

    /* Генерация карточек преимуществ - ИСПРАВЛЕННАЯ */
    generateFeatureCards(colors, typography, count = 3) {
        const features = [
            { title: 'Инновации', icon: '💡', description: 'Современные технологии и подходы' },
            { title: 'Качество', icon: '⭐', description: 'Высокое качество выполнения работ' },
            { title: 'Поддержка', icon: '🔧', description: 'Круглосуточная техническая поддержка' },
            { title: 'Опыт', icon: '🏆', description: 'Многолетний опыт в отрасли' },
            { title: 'Надежность', icon: '🛡️', description: 'Гарантия надежности и безопасности' },
            { title: 'Скорость', icon: '⚡', description: 'Быстрое выполнение задач' }
        ];

        return features.slice(0, count).map(feature => `
            <div class="card">
                <div class="text-center mb-3" style="font-size: 48px;">
                    ${feature.icon}
                </div>
                <h3 class="text-center text-primary">${feature.title}</h3>
                <p class="text-center">${feature.description}</p>
            </div>
        `).join('');
    }

    /* Генерация карточек услуг */
    generateServiceCards(colors, typography, count = 4) {
        const services = [
            { title: 'Веб-разработка', description: 'Создание современных веб-приложений' },
            { title: 'Дизайн', description: 'Разработка пользовательских интерфейсов' },
            { title: 'Консалтинг', description: 'Профессиональные консультации' },
            { title: 'Поддержка', description: 'Техническая поддержка и обслуживание' },
            { title: 'Аналитика', description: 'Анализ данных и бизнес-процессов' },
            { title: 'Маркетинг', description: 'Продвижение и маркетинговые стратегии' }
        ];

        return services.slice(0, count).map(service => `
            <div class="service-card">
                <h3 style="color: ${colors.primary || '#007bff'}">${service.title}</h3>
                <p style="color: ${colors.text || '#666666'}">${service.service}</p>
            </div>
        `).join('');
    }

    /* Нормализация цветов для удобного доступа */
    normalizeColors(palette) {
        const normalized = {};
        
        if (!palette) return normalized;

        palette.forEach(color => {
            if (color.role && color.hex) {
                normalized[color.role] = color.hex;
            }
        });

        // Заполняем недостающие роли
        if (!normalized.background) {
            const background = palette.find(c => c.role === 'background') || 
                             palette.find(c => c.brightness > 240);
            normalized.background = background?.hex || '#ffffff';
        }

        if (!normalized.text) {
            const text = palette.find(c => c.role === 'text') || 
                        palette.find(c => c.brightness < 50);
            normalized.text = text?.hex || '#333333';
        }

        if (!normalized.primary) {
            const primary = palette.find(c => c.role === 'primary') || 
                           palette.find(c => c.saturation > 50 && c.brightness > 50 && c.brightness < 200);
            normalized.primary = primary?.hex || '#007bff';
        }

        if (!normalized.accent) {
            const accent = palette.find(c => c.role === 'accent') || 
                          palette.find(c => c.saturation > 80);
            normalized.accent = accent?.hex || normalized.primary || '#007bff';
        }

        if (!normalized.secondary) {
            const secondary = palette.find(c => c.role === 'secondary') || 
                             palette.find(c => c.saturation > 20 && c.saturation < 80);
            normalized.secondary = secondary?.hex || '#6c757d';
        }

        if (!normalized.surface) {
            const surface = palette.find(c => c.role === 'surface') || 
                           palette.find(c => c.brightness > 200 && c.brightness < 250);
            normalized.surface = surface?.hex || '#f8f9fa';
        }

        if (!normalized.border) {
            normalized.border = this.adjustColorBrightness(normalized.text, 0.8);
        }

        return normalized;
    }

    /* Нормализация типографики */
    normalizeTypography(styles) {
        const normalized = {};
        
        if (!styles) return normalized;

        // Группируем по тегам и находим наиболее частые стили
        const byTag = {};
        styles.forEach(style => {
            if (style.tag && !byTag[style.tag]) {
                byTag[style.tag] = style;
            }
        });

        normalized.h1 = byTag.h1 || byTag.h2 || { fontSize: '2.5rem', fontWeight: 'bold', fontFamily: 'Arial, sans-serif' };
        normalized.h2 = byTag.h2 || byTag.h3 || { fontSize: '2rem', fontWeight: 'bold', fontFamily: 'Arial, sans-serif' };
        normalized.h3 = byTag.h3 || byTag.h4 || { fontSize: '1.5rem', fontWeight: '600', fontFamily: 'Arial, sans-serif' };
        normalized.body = byTag.p || byTag.div || { fontSize: '1rem', fontFamily: 'Arial, sans-serif' };
        normalized.p = byTag.p || byTag.div || { fontSize: '1rem', fontFamily: 'Arial, sans-serif' };

        return normalized;
    }

    /* Вспомогательные методы */
    getContrastColor(hexColor) {
        if (!hexColor) return '#ffffff';
        
        // Упрощенный расчет контраста
        const r = parseInt(hexColor.substr(1, 2), 16);
        const g = parseInt(hexColor.substr(3, 2), 16);
        const b = parseInt(hexColor.substr(5, 2), 16);
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        
        return brightness > 128 ? '#000000' : '#ffffff';
    }

    adjustColorBrightness(hex, factor) {
        // Упрощенное изменение яркости цвета
        let r = parseInt(hex.substr(1, 2), 16);
        let g = parseInt(hex.substr(3, 2), 16);
        let b = parseInt(hex.substr(5, 2), 16);
        
        r = Math.min(255, Math.max(0, Math.floor(r * factor)));
        g = Math.min(255, Math.max(0, Math.floor(g * factor)));
        b = Math.min(255, Math.max(0, Math.floor(b * factor)));
        
        return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
    }

    extractBrandName(domain) {
        if (!domain) return 'Company';
        return domain.split('.')[0].replace(/[^a-zA-Zа-яА-Я0-9]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }

    /* Другие шаблоны (заглушки для будущей реализации) */
    generateStartupTemplate(designSystem) {
        return this.generateCorporateTemplate(designSystem); // Пока используем корпоративный
    }

    generatePortfolioTemplate(designSystem) {
        return this.generateCorporateTemplate(designSystem); // Пока используем корпоративный
    }

    generateMinimalTemplate(designSystem) {
        return this.generateCorporateTemplate(designSystem); // Пока используем корпоративный
    }
}

module.exports = SiteSynthesizer;