// CSS Verification Script for Landing Page
// Run this in browser console to verify Tailwind classes are working

console.log('🔍 Landing Page CSS Verification Script');
console.log('==========================================\n');

// Check if Tailwind CSS is loaded
const checkTailwind = () => {
    const testElement = document.createElement('div');
    testElement.className = 'bg-primary text-white p-4';
    document.body.appendChild(testElement);

    const styles = window.getComputedStyle(testElement);
    const hasBgColor = styles.backgroundColor !== 'rgba(0, 0, 0, 0)';
    const hasTextColor = styles.color !== 'rgb(0, 0, 0)';
    const hasPadding = styles.padding !== '0px';

    document.body.removeChild(testElement);

    if (hasBgColor && hasTextColor && hasPadding) {
        console.log('✅ Tailwind CSS is loaded and working');
        return true;
    } else {
        console.error('❌ Tailwind CSS not working properly');
        console.log('Background:', styles.backgroundColor);
        console.log('Color:', styles.color);
        console.log('Padding:', styles.padding);
        return false;
    }
};

// Check specific color values from config
const checkColors = () => {
    console.log('\n📊 Checking Custom Colors:');

    const colors = {
        'primary': '#7f13ec',
        'primary-dark': '#600eb3',
        'background-light': '#f7f6f8',
        'background-dark': '#191022',
        'ink': '#141118'
    };

    Object.entries(colors).forEach(([name, expectedHex]) => {
        const testEl = document.createElement('div');
        testEl.className = `bg-${name}`;
        document.body.appendChild(testEl);

        const computedColor = window.getComputedStyle(testEl).backgroundColor;
        document.body.removeChild(testEl);

        console.log(`  ${name}: ${computedColor} (Expected: ${expectedHex})`);
    });
};

// Check component rendering
const checkComponents = () => {
    console.log('\n🧩 Checking Components:');

    const components = [
        { name: 'Header', selector: 'header' },
        { name: 'Hero Section', selector: 'section:nth-of-type(1)' },
        { name: 'Process Section', selector: '#how-it-works' },
        { name: 'Comparison Section', selector: 'section:nth-of-type(3)' },
        { name: 'Footer', selector: 'footer' }
    ];

    components.forEach(({ name, selector }) => {
        const element = document.querySelector(selector);
        if (element) {
            console.log(`  ✅ ${name} rendered`);
        } else {
            console.error(`  ❌ ${name} NOT found`);
        }
    });
};

// Check for missing icons
const checkIcons = () => {
    console.log('\n🎨 Checking Icons:');

    const icons = document.querySelectorAll('[data-lucide]');
    if (icons.length > 0) {
        console.log(`  ✅ Found ${icons.length} Lucide icons`);
    } else {
        console.warn(`  ⚠️  No Lucide icons found (might be rendered as SVG)`);
    }
};

// Check responsive classes
const checkResponsive = () => {
    console.log('\n📱 Checking Responsive Classes:');

    const responsiveElements = document.querySelectorAll('[class*="md:"], [class*="lg:"]');
    console.log(`  Found ${responsiveElements.length} elements with responsive classes`);
};

// Check animations
const checkAnimations = () => {
    console.log('\n✨ Checking Animations:');

    const animations = [
        'animate-fade-in',
        'animate-float',
        'animate-shimmer',
        'hover:-translate-y-2',
        'active:scale-95'
    ];

    animations.forEach(anim => {
        const elements = document.querySelectorAll(`[class*="${anim}"]`);
        if (elements.length > 0) {
            console.log(`  ✅ ${anim}: ${elements.length} elements`);
        } else {
            console.warn(`  ⚠️  ${anim}: not used`);
        }
    });
};

// Run all checks
const runAllChecks = () => {
    checkTailwind();
    checkColors();
    checkComponents();
    checkIcons();
    checkResponsive();
    checkAnimations();

    console.log('\n==========================================');
    console.log('🏁 Verification Complete');
    console.log('==========================================');
};

// Auto-run on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runAllChecks);
} else {
    runAllChecks();
}

// Export for manual use
window.verifyLandingCSS = runAllChecks;
console.log('\n💡 Tip: Run window.verifyLandingCSS() to re-run checks');
