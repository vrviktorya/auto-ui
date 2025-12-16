class LayoutAnalyzer {
    constructor() {
        this.structuralPatterns = {};
        this.spacingTokens = [];
        this.gridPatterns = [];
        this.flexPatterns = [];
        this.sectionPatterns = [];
    }

    async analyzeLayout(page) {
        console.log('🏗️  Analyzing layout components and composition...');
        
        try {
            const layoutData = await page.evaluate(() => {
                // Функция для определения типа элемента с безопасной проверкой className
                function determineElementType(element, style, rect) {
                    const tag = element.tagName.toLowerCase();
                    
                    // Безопасное получение класса
                    let classes = '';
                    try {
                        if (element.className) {
                            if (typeof element.className === 'string') {
                                classes = element.className.toLowerCase();
                            } else if (element.className.baseVal) { // Для SVG элементов
                                classes = element.className.baseVal.toLowerCase();
                            }
                        }
                    } catch (e) {
                        classes = '';
                    }
                    
                    // Семантические теги
                    if (tag === 'header') return 'header';
                    if (tag === 'footer') return 'footer';
                    if (tag === 'nav') return 'navigation';
                    if (tag === 'main') return 'main-content';
                    if (tag === 'aside') return 'sidebar';
                    if (tag === 'section') return 'section';
                    if (tag === 'article') return 'article';
                    
                    // По классам
                    if (classes && classes.includes('hero') || classes.includes('banner')) return 'hero';
                    if (classes && classes.includes('card') || classes.includes('item')) return 'card';
                    if (classes && classes.includes('grid') || classes.includes('columns')) return 'grid-container';
                    if (classes && classes.includes('flex') || classes.includes('row')) return 'flex-container';
                    if (classes && classes.includes('form') || tag === 'form') return 'form';
                    if (classes && classes.includes('button') || tag === 'button') return 'button';
                    if (classes && classes.includes('list') || tag === 'ul' || tag === 'ol') return 'list';
                    
                    // По расположению и размеру
                    if (rect.top < 300 && rect.height > 300) return 'hero';
                    if (rect.width > 800 && rect.height > 400 && element.children.length > 3) return 'content-section';
                    if (rect.width > 600 && rect.height < 100) return 'header-bar';
                    if (rect.width < 300 && rect.height > 200) return 'sidebar';
                    
                    return 'content-block';
                }

                // Функция для анализа композиции
                function analyzeComposition(element, depth = 0) {
                    if (depth > 3 || !element || !element.getBoundingClientRect) return null;
                    
                    const style = window.getComputedStyle(element);
                    const rect = element.getBoundingClientRect();
                    
                    // Пропускаем невидимые или слишком маленькие элементы
                    if (rect.width === 0 || rect.height === 0 || 
                        style.display === 'none' || style.visibility === 'hidden') {
                        return null;
                    }

                    const composition = {
                        type: determineElementType(element, style, rect),
                        tag: element.tagName.toLowerCase(),
                        display: style.display || 'block',
                        position: style.position || 'static',
                        width: Math.round(rect.width),
                        height: Math.round(rect.height),
                        top: Math.round(rect.top),
                        left: Math.round(rect.left),
                        children: [],
                        styles: {
                            margin: {
                                top: style.marginTop || '0px',
                                right: style.marginRight || '0px',
                                bottom: style.marginBottom || '0px',
                                left: style.marginLeft || '0px'
                            },
                            padding: {
                                top: style.paddingTop || '0px',
                                right: style.paddingRight || '0px',
                                bottom: style.paddingBottom || '0px',
                                left: style.paddingLeft || '0px'
                            },
                            background: style.backgroundColor || 'transparent',
                            border: {
                                radius: style.borderRadius || '0px',
                                width: style.borderWidth || '0px'
                            },
                            boxShadow: style.boxShadow || 'none',
                            flex: {
                                direction: style.flexDirection || 'row',
                                wrap: style.flexWrap || 'nowrap',
                                justifyContent: style.justifyContent || 'flex-start',
                                alignItems: style.alignItems || 'stretch',
                                gap: style.gap || 'normal'
                            },
                            grid: {
                                templateColumns: style.gridTemplateColumns || 'none',
                                templateRows: style.gridTemplateRows || 'none',
                                gap: style.gap || 'normal'
                            }
                        }
                    };

                    // Анализ детей (ограничиваем количество)
                    const childElements = element.children;
                    const maxChildren = Math.min(childElements.length, 10);
                    
                    for (let i = 0; i < maxChildren; i++) {
                        const childComposition = analyzeComposition(childElements[i], depth + 1);
                        if (childComposition) {
                            composition.children.push(childComposition);
                        }
                    }

                    return composition;
                }

                // Функция для группировки элементов в секции
                function groupIntoSections(elements) {
                    const sections = [];
                    let currentSection = null;
                    let lastTop = -Infinity;
                    
                    // Сортируем по вертикальной позиции
                    const sortedElements = [...elements].sort((a, b) => a.top - b.top);
                    
                    sortedElements.forEach(element => {
                        if (!currentSection || element.top > lastTop + 100) {
                            // Начинаем новую секцию
                            if (currentSection) {
                                sections.push(currentSection);
                            }
                            
                            // Безопасное определение layout
                            let layout = 'block';
                            if (element.display && typeof element.display === 'string') {
                                if (element.display.includes('grid')) {
                                    layout = 'grid';
                                } else if (element.display.includes('flex')) {
                                    layout = 'flex';
                                }
                            }
                            
                            currentSection = {
                                id: `section-${sections.length + 1}`,
                                type: element.type || 'content-block',
                                elements: [element],
                                top: element.top,
                                bottom: element.top + element.height,
                                background: element.styles.background || 'transparent',
                                layout: layout
                            };
                        } else {
                            // Добавляем элемент в текущую секцию
                            currentSection.elements.push(element);
                            currentSection.bottom = Math.max(currentSection.bottom, element.top + element.height);
                        }
                        
                        lastTop = element.top;
                    });
                    
                    // Добавляем последнюю секцию
                    if (currentSection) {
                        sections.push(currentSection);
                    }
                    
                    return sections;
                }

                // Собираем все основные элементы
                const mainSelectors = [
                    'header', 'footer', 'main', 'section', 'article',
                    'div.container', 'div.wrapper',
                    'div.hero', 'div.banner',
                    'div.section', 'div.grid',
                    'div.flex', 'div.row',
                    'div.card', 'div.item'
                ].join(', ');
                
                let allElements;
                try {
                    allElements = document.querySelectorAll(mainSelectors);
                } catch (e) {
                    allElements = [];
                }
                
                const compositions = [];
                const spacingPatterns = {};
                
                // Анализируем каждый элемент
                allElements.forEach(element => {
                    const composition = analyzeComposition(element);
                    if (composition && composition.width > 100 && composition.height > 50) {
                        compositions.push(composition);
                        
                        // Собираем паттерны отступов
                        const spacingProps = [
                            composition.styles.margin.top,
                            composition.styles.margin.right,
                            composition.styles.margin.bottom,
                            composition.styles.margin.left,
                            composition.styles.padding.top,
                            composition.styles.padding.right,
                            composition.styles.padding.bottom,
                            composition.styles.padding.left
                        ];
                        
                        spacingProps.forEach(value => {
                            if (value && value !== '0px') {
                                spacingPatterns[value] = (spacingPatterns[value] || 0) + 1;
                            }
                        });
                    }
                });
                
                // Если не нашли основные элементы, ищем любые div с размером
                if (compositions.length === 0) {
                    const allDivs = document.querySelectorAll('div');
                    allDivs.forEach(element => {
                        const rect = element.getBoundingClientRect();
                        if (rect.width > 300 && rect.height > 100) {
                            const composition = analyzeComposition(element);
                            if (composition) {
                                compositions.push(composition);
                            }
                        }
                    });
                }
                
                // Группируем в секции
                const sections = groupIntoSections(compositions);
                
                // Определяем общие паттерны
                const elementTypes = {};
                compositions.forEach(comp => {
                    if (!elementTypes[comp.type]) {
                        elementTypes[comp.type] = [];
                    }
                    elementTypes[comp.type].push(comp);
                });
                
                // Определяем тип layout всего сайта
                let gridCount = 0;
                let flexCount = 0;
                
                compositions.forEach(c => {
                    if (c.display && typeof c.display === 'string') {
                        if (c.display.includes('grid')) {
                            gridCount++;
                        } else if (c.display.includes('flex')) {
                            flexCount++;
                        }
                    }
                });
                
                const dominantLayout = gridCount > flexCount ? 'grid' : flexCount > 0 ? 'flex' : 'block';
                
                return {
                    compositions: compositions.slice(0, 50),
                    sections: sections,
                    spacingPatterns: spacingPatterns,
                    elementTypes: elementTypes,
                    summary: {
                        totalElements: compositions.length,
                        sectionCount: sections.length,
                        gridCount: gridCount,
                        flexCount: flexCount,
                        dominantLayout: dominantLayout,
                        uniqueElementTypes: Object.keys(elementTypes).length
                    }
                };
            });
            
            return this.processLayoutData(layoutData);
            
        } catch (error) {
            console.error('❌ Layout analysis failed:', error);
            return this.getDefaultLayoutData();
        }
    }

    processLayoutData(layoutData) {
        if (!layoutData) {
            return this.getDefaultLayoutData();
        }
        
        // Анализ отступов
        const spacingTokens = this.analyzeSpacingTokens(layoutData.spacingPatterns);
        
        // Анализ структурных паттернов
        const structuralPatterns = this.analyzeStructuralPatterns(layoutData.elementTypes);
        
        // Анализ секций
        const sectionPatterns = this.analyzeSectionPatterns(layoutData.sections);
        
        // Анализ grid и flex паттернов
        const gridPatterns = this.extractGridPatterns(layoutData.compositions);
        const flexPatterns = this.extractFlexPatterns(layoutData.compositions);
        
        // Создаем layout токены
        const layoutTokens = this.generateLayoutTokens({
            spacing: spacingTokens,
            grids: gridPatterns,
            flexes: flexPatterns,
            sections: sectionPatterns
        });
        
        return {
            summary: layoutData.summary,
            compositions: layoutData.compositions.slice(0, 20), // Для отладки
            structuralPatterns: structuralPatterns,
            sectionPatterns: sectionPatterns,
            spacingTokens: spacingTokens,
            layoutTokens: layoutTokens,
            gridPatterns: gridPatterns,
            flexPatterns: flexPatterns,
            dominantLayout: layoutData.summary.dominantLayout
        };
    }

    analyzeSpacingTokens(spacingPatterns) {
        if (!spacingPatterns || Object.keys(spacingPatterns).length === 0) {
            return this.generateDefaultSpacingTokens();
        }
        
        const entries = Object.entries(spacingPatterns);
        const sorted = entries.sort((a, b) => b[1] - a[1]);
        
        // Конвертируем в пиксели и группируем
        const pixelGroups = {};
        sorted.forEach(([value, count]) => {
            const pixels = this.convertToPixels(value);
            if (pixels > 0) {
                const rounded = Math.round(pixels / 4) * 4; // Округляем до ближайших 4px
                if (!pixelGroups[rounded]) {
                    pixelGroups[rounded] = { value: `${rounded}px`, count: 0 };
                }
                pixelGroups[rounded].count += count;
            }
        });
        
        // Создаем токены
        return Object.entries(pixelGroups)
            .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
            .slice(0, 8)
            .map(([key, data], index) => ({
                name: `spacing-${index + 1}`,
                value: data.value,
                usage: data.count,
                size: parseInt(key)
            }));
    }

    convertToPixels(value) {
        if (!value) return 0;
        
        if (value.endsWith('px')) {
            return parseInt(value);
        } else if (value.endsWith('rem')) {
            return parseFloat(value) * 16;
        } else if (value.endsWith('em')) {
            return parseFloat(value) * 16;
        } else if (value.endsWith('%')) {
            return 0; // Проценты игнорируем
        }
        return 0;
    }

    generateDefaultSpacingTokens() {
        return [
            { name: 'spacing-xs', value: '4px', usage: 1, size: 4 },
            { name: 'spacing-sm', value: '8px', usage: 1, size: 8 },
            { name: 'spacing-md', value: '16px', usage: 1, size: 16 },
            { name: 'spacing-lg', value: '24px', usage: 1, size: 24 },
            { name: 'spacing-xl', value: '32px', usage: 1, size: 32 },
            { name: 'spacing-xxl', value: '48px', usage: 1, size: 48 }
        ];
    }

    analyzeStructuralPatterns(elementTypes) {
        const patterns = {};
        
        Object.entries(elementTypes).forEach(([type, elements]) => {
            if (elements.length < 2) return; // Игнорируем единичные элементы
            
            const widths = elements.map(e => e.width);
            const heights = elements.map(e => e.height);
            
            patterns[type] = {
                type: type,
                count: elements.length,
                avgWidth: Math.round(widths.reduce((a, b) => a + b, 0) / widths.length),
                avgHeight: Math.round(heights.reduce((a, b) => a + b, 0) / heights.length),
                minWidth: Math.min(...widths),
                maxWidth: Math.max(...widths),
                commonDisplay: this.getMostCommon(elements.map(e => e.display)),
                exampleCount: Math.min(elements.length, 3)
            };
        });
        
        return patterns;
    }

    analyzeSectionPatterns(sections) {
        if (!sections || sections.length === 0) {
            return [];
        }
        
        return sections.map((section, index) => ({
            id: section.id,
            index: index,
            type: section.type,
            layout: section.layout,
            elementCount: section.elements.length,
            height: section.bottom - section.top,
            background: section.background,
            // Определяем тип секции
            sectionType: this.determineSectionType(section)
        }));
    }

    determineSectionType(section) {
        const types = section.elements.map(e => e.type);
        
        if (types.includes('hero')) return 'hero';
        if (types.includes('header')) return 'header';
        if (types.includes('footer')) return 'footer';
        if (types.some(t => t.includes('card'))) return 'cards';
        if (types.includes('form')) return 'contact';
        if (types.includes('list')) return 'list';
        if (section.layout === 'grid' && section.elementCount >= 3) return 'grid-content';
        if (section.layout === 'flex' && section.elementCount >= 3) return 'flex-content';
        
        return 'content';
    }

    extractGridPatterns(compositions) {
        if (!compositions || !Array.isArray(compositions)) return [];
        
        const grids = compositions.filter(c => {
            if (!c || !c.styles) return false;
            
            // Проверяем display свойство
            if (c.styles.display && typeof c.styles.display === 'string' && c.styles.display.includes('grid')) {
                return true;
            }
            
            // Проверяем grid свойства
            if (c.styles.grid && c.styles.grid.templateColumns && c.styles.grid.templateColumns !== 'none') {
                return true;
            }
            
            return false;
        });
        
        return grids.slice(0, 5).map((grid, index) => ({
            id: `grid-${index + 1}`,
            templateColumns: grid.styles.grid?.templateColumns || 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: grid.styles.grid?.gap || '20px',
            width: grid.width || 0,
            height: grid.height || 0
        }));
    }
    
    extractFlexPatterns(compositions) {
        if (!compositions || !Array.isArray(compositions)) return [];
        
        const flexes = compositions.filter(c => {
            if (!c || !c.styles) return false;
            
            // Проверяем display свойство
            if (c.styles.display && typeof c.styles.display === 'string' && c.styles.display.includes('flex')) {
                return true;
            }
            
            // Проверяем flex свойства
            if (c.styles.flex && (c.styles.flex.direction || c.styles.flex.justifyContent)) {
                return true;
            }
            
            return false;
        });
        
        return flexes.slice(0, 5).map((flex, index) => ({
            id: `flex-${index + 1}`,
            direction: flex.styles.flex?.direction || 'row',
            justifyContent: flex.styles.flex?.justifyContent || 'flex-start',
            alignItems: flex.styles.flex?.alignItems || 'stretch',
            gap: flex.styles.flex?.gap || '20px',
            width: flex.width || 0,
            height: flex.height || 0
        }));
    }

    generateLayoutTokens(data) {
        return {
            spacing: data.spacing,
            grids: data.grids,
            flexes: data.flexes,
            sections: data.sections,
            colors: {
                background: '#ffffff',
                surface: '#f8f9fa',
                border: '#dee2e6'
            }
        };
    }

    getMostCommon(array) {
        const counts = {};
        array.forEach(value => {
            counts[value] = (counts[value] || 0) + 1;
        });
        
        return Object.entries(counts)
            .sort((a, b) => b[1] - a[1])[0][0];
    }

    generateCompositionReport(layoutData) {
        const report = {
            summary: layoutData.summary,
            sections: layoutData.sectionPatterns.map(section => ({
                id: section.id,
                type: section.sectionType,
                layout: section.layout,
                elementCount: section.elementCount
            })),
            patterns: Object.keys(layoutData.structuralPatterns).map(key => ({
                type: key,
                count: layoutData.structuralPatterns[key].count
            })),
            spacingScale: layoutData.spacingTokens.map(token => ({
                name: token.name,
                value: token.value
            }))
        };
        
        return report;
    }

    getDefaultLayoutData() {
        return {
            summary: {
                totalElements: 0,
                sectionCount: 0,
                gridCount: 0,
                flexCount: 0,
                dominantLayout: 'block',
                uniqueElementTypes: 0
            },
            compositions: [],
            structuralPatterns: {},
            sectionPatterns: [],
            spacingTokens: this.generateDefaultSpacingTokens(),
            layoutTokens: {
                spacing: this.generateDefaultSpacingTokens(),
                grids: [],
                flexes: [],
                sections: []
            },
            gridPatterns: [],
            flexPatterns: [],
            dominantLayout: 'block'
        };
    }
}

module.exports = LayoutAnalyzer;