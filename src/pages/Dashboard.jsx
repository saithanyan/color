import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = ({ keycloak }) => {
    const [activeTab, setActiveTab] = useState('analyze');
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [imageUrl, setImageUrl] = useState(null);

    // New State for History
    const [history, setHistory] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);

    const userName = keycloak.idTokenParsed?.name || keycloak.idTokenParsed?.preferred_username || "User";
    const userEmail = keycloak.idTokenParsed?.email || "No Email";

    useEffect(() => {
        if (activeTab === 'history') {
            fetchHistory();
        }
    }, [activeTab]);

    const fetchHistory = async () => {
        setHistoryLoading(true);
        try {
            await keycloak.updateToken(30);
            const res = await axios.get("http://localhost:8000/predictions/me", {
                headers: { "Authorization": `Bearer ${keycloak.token}` }
            });
            if (res.data.status === "success") {
                setHistory(res.data.predictions);
            }
        } catch (err) {
            console.error("Failed to fetch history", err);
        } finally {
            setHistoryLoading(false);
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            setError(null);
            setPrediction(null);
            setImageUrl(null);
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        setLoading(true);
        setError(null);

        try {
            await keycloak.updateToken(30);

            // 1. Upload
            const formData = new FormData();
            formData.append("file", selectedFile);

            const uploadRes = await axios.post("http://localhost:8000/images/upload", formData, {
                headers: { "Authorization": `Bearer ${keycloak.token}` }
            });

            if (uploadRes.data.status !== "success") throw new Error(uploadRes.data.message || "Upload failed");

            const imageId = uploadRes.data.image_id;
            setImageUrl(`http://localhost:8000${uploadRes.data.url}`);

            // 2. Predict
            const predictFormData = new FormData();
            predictFormData.append("image_id", imageId);

            const predictRes = await axios.post("http://localhost:8000/predict", predictFormData, {
                headers: { "Authorization": `Bearer ${keycloak.token}` }
            });

            if (predictRes.data.status === "success") {
                setPrediction(predictRes.data);
                // Refresh history if we go there later
            } else {
                throw new Error("Prediction failed: " + predictRes.data.message);
            }

        } catch (err) {
            console.error(err);
            setError(err.message || "An error occurred.");
        } finally {
            setLoading(false);
        }
    };

    // --- Inline Styles ---
    const s = {
        container: {
            minHeight: '100vh',
            display: 'flex',
            backgroundColor: '#ffffff',
            fontFamily: "'Manrope', sans-serif",
            color: '#0f172a',
            overflow: 'hidden'
        },
        sidebar: {
            width: '280px',
            background: 'rgba(255, 255, 255, 0.8)',
            borderRight: '1px solid #e2e8f0',
            display: 'flex',
            flexDirection: 'column',
            padding: '32px',
            justifyContent: 'space-between',
            zIndex: 10
        },
        logo: {
            fontSize: '1.5rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #7F13EC 0%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '48px'
        },
        nav: { display: 'flex', flexDirection: 'column', gap: '8px' },
        navItem: (active) => ({
            padding: '12px 16px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.95rem',
            fontWeight: active ? 700 : 500,
            color: active ? '#7F13EC' : '#64748b',
            background: active ? '#f3e8ff' : 'transparent',
            cursor: 'pointer',
            transition: 'all 0.2s',
            border: 'none',
            textAlign: 'left',
            width: '100%'
        }),
        main: {
            flex: 1,
            padding: '40px',
            overflowY: 'auto',
            position: 'relative'
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '48px'
        },
        title: { fontSize: '2rem', fontWeight: 800, margin: 0, color: '#0f172a' },
        subtitle: { fontSize: '1rem', color: '#64748b', marginTop: '4px' },
        profileBtn: {
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'white',
            border: '1px solid #e2e8f0',
            padding: '8px 16px',
            borderRadius: '50px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
            cursor: 'pointer'
        },
        card: {
            background: 'white',
            borderRadius: '24px',
            border: '1px solid #e2e8f0',
            padding: '40px',
            boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)',
            maxWidth: '1000px',
            margin: '0 auto',
            animation: 'fadeIn 0.6s ease-out'
        },
        cols: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '48px' },
        uploadZone: {
            border: preview ? 'none' : '2px dashed #e2e8f0',
            borderRadius: '24px',
            background: preview ? 'transparent' : '#f8fafc',
            height: '400px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            cursor: preview ? 'default' : 'pointer',
            transition: 'all 0.2s'
        },
        previewImg: {
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        },
        btnPrimary: {
            background: '#0f172a',
            color: 'white',
            border: 'none',
            padding: '16px 32px',
            borderRadius: '12px',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: 'pointer',
            width: '100%',
            boxShadow: '0 10px 20px rgba(15, 23, 42, 0.2)',
            transition: 'transform 0.1s',
            marginTop: '24px'
        },
        btnSecondary: {
            background: 'transparent',
            color: '#ef4444',
            border: '1px solid #fecaca',
            padding: '12px',
            borderRadius: '12px',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            width: '100%',
            marginTop: 'auto'
        }
    };

    return (
        <div style={s.container}>
            {/* Sidebar */}
            <aside style={s.sidebar}>
                <div>
                    <div style={s.logo}>
                        <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>palette</span>
                        HUEME
                    </div>
                    <nav style={s.nav}>
                        <button style={s.navItem(activeTab === 'analyze')} onClick={() => setActiveTab('analyze')}>
                            <span className="material-symbols-outlined">center_focus_strong</span>
                            Color Analysis
                        </button>
                        <button style={s.navItem(activeTab === 'history')} onClick={() => setActiveTab('history')}>
                            <span className="material-symbols-outlined">history</span>
                            My History
                        </button>
                        <button style={s.navItem(activeTab === 'profile')} onClick={() => setActiveTab('profile')}>
                            <span className="material-symbols-outlined">person</span>
                            Profile
                        </button>
                    </nav>
                </div>
                <button style={s.btnSecondary} onClick={() => keycloak.logout()}>
                    Sign Out
                </button>
            </aside>

            {/* Main Content */}
            <main style={s.main}>
                <header style={s.header}>
                    <div>
                        <h1 style={s.title}>
                            {activeTab === 'analyze' && `Welcome back, ${userName.split(' ')[0]}`}
                            {activeTab === 'history' && 'Your Analysis History'}
                            {activeTab === 'profile' && 'My Profile'}
                        </h1>
                        <p style={s.subtitle}>
                            {activeTab === 'analyze' && 'Ready to discover your seasonal palette today?'}
                            {activeTab === 'history' && 'Review your past color season predictions.'}
                            {activeTab === 'profile' && 'Manage your personal details.'}
                        </p>
                    </div>
                    <div style={s.profileBtn}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#7F13EC', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}>
                            {userName.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{userName}</span>
                    </div>
                </header>

                {activeTab === 'analyze' && (
                    <div style={s.card}>
                        <div style={s.cols}>
                            {/* Left: Inputs */}
                            <div>
                                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '24px' }}>Upload your photo</h3>
                                <div
                                    style={s.uploadZone}
                                    onClick={() => !preview && document.getElementById('fileInput').click()}
                                >
                                    <input
                                        id="fileInput"
                                        type="file"
                                        onChange={handleFileChange}
                                        accept="image/*"
                                        style={{ display: 'none' }}
                                    />

                                    {preview ? (
                                        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                                            <img src={preview} style={s.previewImg} alt="Preview" />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setPreview(null);
                                                    setSelectedFile(null);
                                                    setPrediction(null);
                                                }}
                                                style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(255,255,255,0.9)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: '#0f172a' }}>close</span>
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', color: '#7F13EC' }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>add_a_photo</span>
                                            </div>
                                            <p style={{ fontWeight: 600, color: '#334155' }}>Click to upload selfie</p>
                                            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>JPG or PNG</p>
                                        </>
                                    )}
                                </div>

                                <button
                                    style={{
                                        ...s.btnPrimary,
                                        opacity: (!selectedFile || loading) ? 0.7 : 1,
                                        cursor: (!selectedFile || loading) ? 'not-allowed' : 'pointer'
                                    }}
                                    onClick={handleUpload}
                                    disabled={!selectedFile || loading}
                                >
                                    {loading ? (
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <span className="material-symbols-outlined" style={{ animation: 'spin 1s linear infinite' }}>progress_activity</span>
                                            Analyzing...
                                        </div>
                                    ) : "Run Analysis"}
                                </button>
                                {error && <p style={{ color: '#ef4444', marginTop: '16px', fontSize: '0.9rem', textAlign: 'center' }}>{error}</p>}
                            </div>

                            {/* Right: Results */}
                            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                {!prediction ? (
                                    <div style={{ textAlign: 'center', color: '#94a3b8', padding: '48px', border: '2px dashed #f1f5f9', borderRadius: '24px' }}>
                                        <span className="material-symbols-outlined" style={{ fontSize: '64px', opacity: 0.2, marginBottom: '16px' }}>palette</span>
                                        <p style={{ fontWeight: 600 }}>Your personalized palette results<br />will appear here.</p>
                                    </div>
                                ) : (
                                    <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                            <span className="material-symbols-outlined" style={{ color: '#7F13EC' }}>auto_awesome</span>
                                            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#7F13EC' }}>Analysis Complete</span>
                                        </div>
                                        <h2 style={{ fontSize: '3rem', fontWeight: 800, margin: '0 0 16px 0', background: 'linear-gradient(90deg, #7F13EC 0%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                            {prediction.season}
                                        </h2>

                                        <div style={{ background: '#f8fafc', padding: '24px', borderRadius: '16px', border: '1px solid #f1f5f9', marginBottom: '32px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                <span style={{ fontWeight: 600, color: '#64748b' }}>Confidence Score</span>
                                                <span style={{ fontWeight: 800, color: '#0f172a' }}>{prediction.confidence}</span>
                                            </div>
                                            <div style={{ height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                                                <div style={{ width: prediction.confidence, height: '100%', background: '#7F13EC' }}></div>
                                            </div>
                                        </div>

                                        {prediction.processed_url && (
                                            <div style={{ textAlign: 'center' }}>
                                                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '12px' }}>Analyzed Region</p>
                                                <img
                                                    src={`http://localhost:8000${prediction.processed_url}`}
                                                    style={{
                                                        width: '180px',
                                                        height: '180px',
                                                        borderRadius: '50%',
                                                        objectFit: 'cover',
                                                        border: '4px solid white',
                                                        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                                    }}
                                                    alt="Face"
                                                />
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'history' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px', maxWidth: '1200px', margin: '0 auto' }}>
                        {historyLoading && <p>Loading history...</p>}
                        {!historyLoading && history.length === 0 && (
                            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '48px', color: '#94a3b8' }}>
                                <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.5 }}>history_toggle_off</span>
                                <p>No past analysis found.</p>
                            </div>
                        )}
                        {history.map((item, idx) => (
                            <div key={idx} style={{ background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '24px', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '24px' }}>
                                <div style={{ position: 'relative' }}>
                                    <img
                                        src={`http://localhost:8000/images/${item.image_id}`}
                                        style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #f1f5f9' }}
                                        alt="Original"
                                    />
                                    {item.prediction_data?.processed_image && (
                                        <img
                                            src={`http://localhost:8000/uploads/${item.prediction_data.processed_image}`}
                                            style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '2px solid white', position: 'absolute', bottom: '-4px', right: '-4px', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
                                            alt="Crop"
                                        />
                                    )}
                                </div>
                                <div>
                                    <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, marginBottom: '4px' }}>
                                        {new Date(item.created_at).toLocaleDateString()}
                                    </p>
                                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
                                        {item.prediction_data.season || 'Unknown'}
                                    </h3>
                                    <div style={{ display: 'flex', gap: '4px', marginTop: '8px' }}>
                                        <span style={{ fontSize: '12px', background: '#f0fdf4', color: '#15803d', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                                            {(item.confidence_score * 100).toFixed(0)}% Conf.
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'profile' && (
                    <div style={{ maxWidth: '600px', margin: '0 auto', background: 'white', borderRadius: '24px', border: '1px solid #e2e8f0', padding: '48px', textAlign: 'center', boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)' }}>
                        <div style={{ width: '120px', height: '120px', borderRadius: '50%', background: 'linear-gradient(135deg, #7F13EC 0%, #ec4899 100%)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '48px', margin: '0 auto 24px auto', boxShadow: '0 10px 30px rgba(127, 19, 236, 0.3)' }}>
                            {userName.charAt(0).toUpperCase()}
                        </div>
                        <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>{userName}</h2>
                        <p style={{ fontSize: '1.1rem', color: '#64748b', marginBottom: '32px' }}>{userEmail}</p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', textAlign: 'left' }}>
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px' }}>
                                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Account Type</p>
                                <p style={{ fontWeight: 600, color: '#0f172a' }}>Standard User</p>
                            </div>
                            <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '16px' }}>
                                <p style={{ fontSize: '0.8rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Evaluations</p>
                                <p style={{ fontWeight: 600, color: '#0f172a' }}>{history.length > 0 ? history.length : '-'}</p>
                            </div>
                        </div>
                    </div>
                )}

                <style>{`
                    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                    @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                `}</style>
            </main>
        </div>
    );
};

export default Dashboard;
