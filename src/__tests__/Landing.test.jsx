/**
 * Landing Page Component Test
 * This script verifies all components render correctly with proper CSS classes
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Landing from '../pages/Landing';

// Mock the lucide-react icons
vi.mock('lucide-react', () => ({
    Palette: () => <div data-testid="palette-icon">Palette</div>,
    Menu: () => <div data-testid="menu-icon">Menu</div>,
    Sparkles: () => <div data-testid="sparkles-icon">Sparkles</div>,
    Camera: () => <div data-testid="camera-icon">Camera</div>,
    Brain: () => <div data-testid="brain-icon">Brain</div>,
    ShoppingBag: () => <div data-testid="shopping-icon">ShoppingBag</div>,
    X: () => <div data-testid="x-icon">X</div>,
    Check: () => <div data-testid="check-icon">Check</div>,
}));

describe('Landing Page Components', () => {
    const mockOnLogin = vi.fn();

    it('renders Header component with logo and login button', () => {
        render(<Landing onLogin={mockOnLogin} />);

        // Check for HueMe logo (appears in both header and footer)
        const hueMetexts = screen.getAllByText('HueMe');
        expect(hueMetexts.length).toBeGreaterThan(0);

        // Check for Login button
        const loginButtons = screen.getAllByText('Login');
        expect(loginButtons.length).toBeGreaterThan(0);

        // Check for How it Works link
        expect(screen.getByText('How it Works')).toBeInTheDocument();
    });

    it('renders Hero section with correct content', () => {
        render(<Landing onLogin={mockOnLogin} />);

        // Check for main heading
        expect(screen.getByText(/Discover Your/i)).toBeInTheDocument();
        expect(screen.getByText(/True Colors/i)).toBeInTheDocument();

        // Check for CTA buttons
        expect(screen.getByText('Start Your Journey')).toBeInTheDocument();
        expect(screen.getByText('Learn More')).toBeInTheDocument();

        // Check for social proof
        expect(screen.getByText(/Trusted by/i)).toBeInTheDocument();
        expect(screen.getByText(/2,000\+/i)).toBeInTheDocument();

        // Check for Analysis Result badge
        expect(screen.getByText('Analysis Result')).toBeInTheDocument();
        expect(screen.getByText('Winter Palette')).toBeInTheDocument();
    });

    it('renders Process section with all three steps', () => {
        render(<Landing onLogin={mockOnLogin} />);

        // Check for section title
        expect(screen.getByText('The Process')).toBeInTheDocument();
        expect(screen.getByText(/Your journey to a better wardrobe/i)).toBeInTheDocument();

        // Check for all step titles
        expect(screen.getByText('1. Snap')).toBeInTheDocument();
        expect(screen.getByText('2. Analyze')).toBeInTheDocument();
        expect(screen.getByText('3. Shop')).toBeInTheDocument();

        // Check for step descriptions
        expect(screen.getByText(/Upload a selfie in natural lighting/i)).toBeInTheDocument();
        expect(screen.getByText(/Our advanced AI and expert review/i)).toBeInTheDocument();
        expect(screen.getByText(/Receive your digital palette/i)).toBeInTheDocument();
    });

    it('renders Comparison section with before and after', () => {
        render(<Landing onLogin={mockOnLogin} />);

        // Check for section title
        expect(screen.getByText('See the Difference')).toBeInTheDocument();

        // Check for before/after labels
        expect(screen.getByText('Before')).toBeInTheDocument();
        expect(screen.getByText('After')).toBeInTheDocument();

        // Check for descriptions
        expect(screen.getByText('Washed Out')).toBeInTheDocument();
        expect(screen.getByText('Radiant & Defined')).toBeInTheDocument();
    });

    it('renders Footer component', () => {
        render(<Landing onLogin={mockOnLogin} />);

        // Check for copyright
        expect(screen.getByText(/© 2025 HueMe Inc/i)).toBeInTheDocument();

        // Check for footer links
        expect(screen.getByText('Privacy')).toBeInTheDocument();
        expect(screen.getByText('Terms')).toBeInTheDocument();
        expect(screen.getByText('Contact')).toBeInTheDocument();
    });

    it('has correct CSS classes for responsive design', () => {
        const { container } = render(<Landing onLogin={mockOnLogin} />);

        // Check main container has proper classes
        const mainDiv = container.firstChild;
        expect(mainDiv).toHaveClass('min-h-screen');
        expect(mainDiv).toHaveClass('bg-white');
        expect(mainDiv).toHaveClass('dark:bg-ink');
    });

    it('calls onLogin when Start Your Journey button is clicked', () => {
        render(<Landing onLogin={mockOnLogin} />);

        const startButton = screen.getByText('Start Your Journey');
        startButton.click();

        expect(mockOnLogin).toHaveBeenCalled();
    });
});

console.log('✅ Landing Page Component Tests Ready');
console.log('Run with: npm test src/__tests__/Landing.test.jsx');
