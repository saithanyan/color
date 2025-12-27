import React, { useState, useEffect } from 'react';
import './Landing.css';

const Landing = ({ onLogin }) => {
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="landing-container">
            {/* Background Decorations */}
            <div className="bg-blob blob-1"></div>
            <div className="bg-blob blob-2"></div>

            {/* Navbar */}
            <nav className={`landing-navbar ${scrolled ? 'scrolled' : ''}`}>
                <div className="nav-content">
                    <div
                        className="logo-container"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        <div className="logo-box">
                            <span className="material-symbols-outlined">palette</span>
                        </div>
                        <span className="logo-text">HueMe</span>
                    </div>

                    <div className="nav-links">
                        <a href="#process" className="nav-link">Process</a>
                        <a href="#reviews" className="nav-link">Reviews</a>
                        <a href="#faq" className="nav-link">FAQ</a>
                    </div>

                    <div className="nav-actions" style={{ display: 'flex', gap: '1rem' }}>
                        <button onClick={onLogin} className="btn-login">
                            Sign In
                        </button>
                        <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>menu</span>
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <header className="hero-section">
                <div className="hero-content">
                    <div className="hero-tag">AI-Powered Styling</div>
                    <h1 className="hero-title">
                        Your Perfect <br />
                        <span>Color Palette.</span>
                    </h1>
                    <p className="hero-desc">
                        Stop guessing. Discover your seasonal palette instantly with our advanced AI and start glowing every single day.
                    </p>
                    <div className="hero-actions">
                        <button onClick={onLogin} className="btn-cta-primary">
                            Analyze Me
                            <span className="material-symbols-outlined">arrow_forward</span>
                        </button>
                        <button className="btn-cta-secondary">
                            Learn More
                        </button>
                    </div>
                </div>

                <div className="hero-image-wrapper">
                    <div className="hero-card">
                        <img
                            src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600"
                            alt="Analysis Result"
                            className="hero-img"
                        />
                        <div className="palette-badge">
                            <div style={{ fontWeight: 'bold', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#7F13EC' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>check_circle</span>
                                Winter Deep
                            </div>
                            <div className="colors-grid">
                                {['#1e1b4b', '#be185d', '#0f766e', '#4338ca'].map(color => (
                                    <div key={color} className="color-dot" style={{ backgroundColor: color }} />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Process Section */}
            <section id="process" className="section bg-gray">
                <div className="section-header">
                    <span className="section-subtitle">How It Works</span>
                    <h2 className="section-title">Three Simple Steps</h2>
                </div>

                <div className="steps-grid">
                    <div className="step-card">
                        <div className="step-icon">
                            <span className="material-symbols-outlined">photo_camera</span>
                        </div>
                        <h3 className="step-title">1. Upload Photo</h3>
                        <p className="step-text">Take a selfie in natural lighting. No makeup needed—our AI sees your true features.</p>
                    </div>
                    <div className="step-card">
                        <div className="step-icon">
                            <span className="material-symbols-outlined">auto_awesome</span>
                        </div>
                        <h3 className="step-title">2. AI Analysis</h3>
                        <p className="step-text">We map 120+ facial landmarks to determine your exact undertone and season.</p>
                    </div>
                    <div className="step-card">
                        <div className="step-icon">
                            <span className="material-symbols-outlined">checkroom</span>
                        </div>
                        <h3 className="step-title">3. Get Your Guide</h3>
                        <p className="step-text">Receive your digital palette and a curated shopping guide instantly.</p>
                    </div>
                </div>
            </section>

            {/* Comparison Section */}
            <section className="section">
                <div className="section-header">
                    <span className="section-subtitle">The Difference</span>
                    <h2 className="section-title">See the Impact</h2>
                </div>

                <div className="comparison-wrapper">
                    <div className="compare-card">
                        <img 
                            src="https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&q=80&w=400&h=600" 
                            className="compare-img" 
                            alt="Before Analysis - Same person wearing colors that don't suit them"
                        />
                        <div className="compare-label label-bad">Before Analysis</div>
                    </div>
                    <div className="compare-card">
                        <img 
                            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=600" 
                            className="compare-img" 
                            alt="HueMe Optimized - Same person wearing perfectly matched colors" 
                        />
                        <div className="compare-label label-good">HueMe Optimized</div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="landing-footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <h3>HueMe</h3>
                        <p>Helping you discover the colors that make you look and feel your absolute best through the power of AI.</p>
                    </div>
                    <div className="footer-col">
                        <h4>Company</h4>
                        <ul>
                            <li><a href="#">About Us</a></li>
                            <li><a href="#">Contact</a></li>
                            <li><a href="#">Careers</a></li>
                        </ul>
                    </div>
                    <div className="footer-col">
                        <h4>Legal</h4>
                        <ul>
                            <li><a href="#">Privacy Policy</a></li>
                            <li><a href="#">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div className="footer-bottom">
                    © 2025 HueMe Inc. All rights reserved.
                </div>
            </footer>
        </div>
    );
};

export default Landing;
