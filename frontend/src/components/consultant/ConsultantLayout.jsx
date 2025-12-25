import React, { useState, useEffect } from 'react';

const ConsultantLayout = ({
    children,
    activeSection,
    setActiveSection,
    activeModel,
    consultantName,
    onLogout
}) => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const menuItems = [
        { id: 'overview', label: 'Overview', icon: 'dashboard' },
        { id: 'review', label: 'Predictions Review', icon: 'rate_review' },
        { id: 'models', label: 'Model Versions', icon: 'model_training' },
        { id: 'training', label: 'Training & Logs', icon: 'terminal' },
        { id: 'test', label: 'Test Image Upload', icon: 'add_a_photo' }
    ];

    // Inline Styles Definition
    const styles = {
        container: {
            minHeight: '100vh',
            backgroundColor: '#ffffff',
            fontFamily: "'Manrope', sans-serif",
            color: '#0f172a',
            overflow: 'hidden',
            display: 'flex',
            position: 'relative'
        },
        blob1: {
            position: 'absolute',
            top: '-100px',
            right: '-100px',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: '#e9d5ff',
            filter: 'blur(80px)',
            opacity: 0.6,
            zIndex: 0,
            pointerEvents: 'none'
        },
        blob2: {
            position: 'absolute',
            bottom: '100px',
            left: '-100px',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: '#fbcfe8',
            filter: 'blur(80px)',
            opacity: 0.6,
            zIndex: 0,
            pointerEvents: 'none'
        },
        sidebar: {
            width: '280px',
            background: 'rgba(255, 255, 255, 0.7)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderRight: '1px solid rgba(226, 232, 240, 0.8)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 30,
            boxShadow: '4px 0 24px rgba(0,0,0,0.02)',
            transition: 'all 0.3s ease'
        },
        logoBox: {
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #7F13EC 0%, #D946EF 100%)',
            borderRadius: '12px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: 'white',
            boxShadow: '0 4px 12px rgba(127, 19, 236, 0.3)'
        },
        navBtn: (isActive) => ({
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '16px 20px',
            borderRadius: '12px',
            border: 'none',
            background: isActive ? 'rgba(127, 19, 236, 0.05)' : 'transparent',
            color: isActive ? '#7F13EC' : '#64748b',
            fontWeight: isActive ? 700 : 600,
            fontSize: '0.95rem',
            cursor: 'pointer',
            transition: 'all 0.2s',
            textAlign: 'left'
        }),
        main: {
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            zIndex: 20,
            height: '100vh',
            overflow: 'hidden',
        },
        header: {
            height: '96px',
            padding: '0 32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: scrolled ? 'rgba(255, 255, 255, 0.8)' : 'transparent',
            backdropFilter: scrolled ? 'blur(10px)' : 'none',
            borderBottom: scrolled ? '1px solid #e2e8f0' : '1px solid transparent',
            transition: 'all 0.3s ease',
            width: '100%'
        },
        activeBadge: (isActive) => ({
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            borderRadius: '50px',
            border: isActive ? '1px solid #bbf7d0' : '1px solid #fde68a',
            background: isActive ? '#f0fdf4' : '#fffbeb',
            color: isActive ? '#15803d' : '#b45309',
            fontSize: '14px',
            fontWeight: '700'
        }),
        logoutBtn: {
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: '#94a3b8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
        }
    };

    return (
        <div style={styles.container}>
            {/* Background Blobs (Inline) */}
            <div style={styles.blob1}></div>
            <div style={styles.blob2}></div>

            {/* Sidebar */}
            <aside style={styles.sidebar}>
                <div style={{ padding: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={styles.logoBox}>
                        <span className="material-symbols-outlined">palette</span>
                    </div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.02em' }}>
                        HueMe
                    </span>
                </div>

                <nav style={{ flex: 1, padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {menuItems.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setActiveSection(item.id)}
                            style={styles.navBtn(activeSection === item.id)}
                            onMouseEnter={(e) => {
                                if (activeSection !== item.id) {
                                    e.currentTarget.style.color = '#0f172a';
                                    e.currentTarget.style.background = '#f8fafc';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (activeSection !== item.id) {
                                    e.currentTarget.style.color = '#64748b';
                                    e.currentTarget.style.background = 'transparent';
                                }
                            }}
                        >
                            <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>{item.icon}</span>
                            {item.label}
                            {activeSection === item.id && (
                                <div style={{ marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%', background: '#7F13EC' }}></div>
                            )}
                        </button>
                    ))}
                </nav>

                <div style={{ padding: '0 16px 16px 16px' }}>
                    <button
                        onClick={onLogout}
                        style={{
                            width: '100%',
                            padding: '12px',
                            background: '#fef2f2',
                            color: '#ef4444',
                            border: '1px solid #fecaca',
                            borderRadius: '12px',
                            fontWeight: 700,
                            fontSize: '0.9rem',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            transition: 'all 0.2s'
                        }}
                    >
                        <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>logout</span>
                        Sign Out
                    </button>
                </div>

                <div style={{ padding: '24px', borderTop: '1px solid #f1f5f9' }}>
                    <div style={{ padding: '16px', borderRadius: '16px', background: 'linear-gradient(135deg, #eef2ff 0%, #fdf4ff 100%)', border: '1px solid rgba(224, 231, 255, 0.5)' }}>
                        <p style={{ fontSize: '10px', fontWeight: 700, color: '#4338ca', textTransform: 'uppercase', marginBottom: '4px' }}>System Status</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#22c55e', boxShadow: '0 0 0 2px rgba(34, 197, 94, 0.2)' }}></span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#15803d' }}>Operational</span>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main style={styles.main}>
                <header style={styles.header}>
                    <div>
                        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>
                            {menuItems.find(i => i.id === activeSection)?.label || 'Dashboard'}
                        </h1>
                        <p style={{ fontSize: '14px', color: '#64748b', fontWeight: 500 }}>
                            Welcome back, {consultantName || 'Consultant'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                        <div style={styles.activeBadge(!!activeModel)}>
                            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                                {activeModel ? 'check_circle' : 'warning'}
                            </span>
                            <span>{activeModel ? `Active: ${activeModel}` : 'No Model Active'}</span>
                        </div>

                        <div style={{ width: '1px', height: '32px', background: '#e2e8f0' }}></div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ textAlign: 'right' }}>
                                    <p style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{consultantName || 'Consultant'}</p>
                                    <p style={{ fontSize: '12px', color: '#64748b' }}>Admin Access</p>
                                </div>
                                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, #7F13EC 0%, #D946EF 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, boxShadow: '0 4px 10px rgba(127, 19, 236, 0.2)' }}>
                                    {consultantName ? consultantName.charAt(0).toUpperCase() : 'C'}
                                </div>
                            </div>
                            <button
                                onClick={onLogout}
                                style={styles.logoutBtn}
                                title="Logout"
                                onMouseEnter={(e) => { e.currentTarget.style.color = '#ef4444'; e.currentTarget.style.background = '#fef2f2'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent'; }}
                            >
                                <span className="material-symbols-outlined">logout</span>
                            </button>
                        </div>
                    </div>
                </header>

                <div style={{ flex: 1, overflowY: 'auto', padding: '32px', scrollBehavior: 'smooth' }}>
                    <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '80px' }}>
                        {children}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ConsultantLayout;
