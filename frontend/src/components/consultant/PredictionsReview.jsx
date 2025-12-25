import React, { useState } from 'react';
import axios from 'axios';

const PredictionsReview = ({ predictions, keycloak }) => {
    const [selectedPred, setSelectedPred] = useState(null);
    const [reviewMode, setReviewMode] = useState(false);
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // New State for Correction
    const [correctSeason, setCorrectSeason] = useState("");
    const LABELS = ['Bright', 'Cool', 'Deep', 'Light', 'Muted', 'True_Autumn', 'True_Spring', 'True_Summer', 'True_Winter', 'Warm'];

    const handleReviewSubmit = async () => {
        if (!selectedPred || rating === 0) return;
        setSubmitting(true);
        try {
            await keycloak.updateToken(30);
            const formData = new FormData();
            formData.append('prediction_id', selectedPred.id);
            formData.append('rating', rating);
            formData.append('comment', comment);
            formData.append('correct_season', correctSeason || selectedPred.prediction_data?.season);

            await axios.post("http://localhost:8000/review", formData, {
                headers: { Authorization: `Bearer ${keycloak.token}` }
            });

            alert("Review submitted!");
            setReviewMode(false);
            setRating(0);
            setComment("");
            setCorrectSeason("");
        } catch (err) {
            console.error(err);
            alert("Failed to submit review");
        } finally {
            setSubmitting(false);
        }
    };

    const s = {
        container: { height: 'calc(100vh - 180px)', display: 'flex', gap: '24px', animation: 'fadeIn 0.5s ease-out' },
        listPanel: {
            width: '350px', background: 'white', borderRadius: '24px', border: '1px solid #cbd5e1',
            boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', overflow: 'hidden'
        },
        detailPanel: {
            flex: 1, background: 'white', borderRadius: '24px', border: '1px solid #cbd5e1',
            boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)', padding: '32px', display: 'flex', gap: '32px', overflowY: 'auto'
        },
        searchBox: { padding: '24px', borderBottom: '1px solid #f1f5f9' },
        searchInput: {
            width: '100%', padding: '12px 16px', borderRadius: '12px', border: '1px solid #e2e8f0',
            background: '#f8fafc', fontSize: '0.875rem', outline: 'none', color: '#334155'
        },
        list: { flex: 1, overflowY: 'auto' },
        listItem: (active) => ({
            padding: '16px 24px', borderBottom: '1px solid #f1f5f9', cursor: 'pointer',
            background: active ? '#f8fafc' : 'white', borderLeft: active ? '4px solid #7F13EC' : '4px solid transparent',
            transition: 'all 0.2s'
        }),
        imgThumb: (id) => ({
            width: '48px', height: '48px', borderRadius: '50%', background: '#e2e8f0', backgroundSize: 'cover', backgroundPosition: 'center',
            backgroundImage: `url(http://localhost:8000/images/${id})`,
            border: '2px solid white', boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
        }),
        detailImg: (id) => ({
            flex: 1, minHeight: '400px', borderRadius: '24px', background: '#f1f5f9',
            backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center',
            backgroundImage: `url(http://localhost:8000/images/${id})`, border: '1px solid #e2e8f0'
        }),
        infoPanel: { width: '400px', display: 'flex', flexDirection: 'column', gap: '24px' },
        label: { fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' },
        valueBig: { fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.1 },
        stars: { display: 'flex', gap: '8px', cursor: 'pointer' },
        star: (active) => ({ fontSize: '32px', color: active ? '#fbbf24' : '#e2e8f0', transition: 'color 0.2s' }), // using material symbol text
        btn: {
            padding: '16px', background: '#0f172a', color: 'white', borderRadius: '12px',
            fontSize: '1rem', fontWeight: 700, border: 'none', cursor: 'pointer', width: '100%',
            boxShadow: '0 10px 20px rgba(15, 23, 42, 0.2)'
        }
    };

    return (
        <div style={s.container}>
            {/* Left List */}
            <div style={s.listPanel}>
                <div style={s.searchBox}>
                    <input type="text" placeholder="Search ID or Date..." style={s.searchInput} />
                </div>
                <div style={s.list}>
                    {predictions.map(pred => (
                        <div
                            key={pred.id}
                            onClick={() => setSelectedPred(pred)}
                            style={s.listItem(selectedPred?.id === pred.id)}
                            onMouseEnter={(e) => {
                                if (selectedPred?.id !== pred.id) e.currentTarget.style.background = '#f8fafc';
                            }}
                            onMouseLeave={(e) => {
                                if (selectedPred?.id !== pred.id) e.currentTarget.style.background = 'white';
                            }}
                        >
                            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                <div style={s.imgThumb(pred.image_id)}></div>
                                <div>
                                    <div style={{ fontWeight: 700, color: '#334155', fontSize: '0.95rem' }}>
                                        #{pred.id} - {pred.prediction_data?.season || "Unknown"}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
                                        {new Date(pred.created_at).toLocaleDateString()} • {Math.round(pred.confidence_score * 100)}% Conf.
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                    {predictions.length === 0 && (
                        <div style={{ padding: '32px', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>
                            No predictions found in database.
                        </div>
                    )}
                </div>
            </div>

            {/* Right Detail */}
            {selectedPred ? (
                <div style={s.detailPanel}>
                    <div style={s.detailImg(selectedPred.image_id)}></div>
                    <div style={s.infoPanel}>
                        <div>
                            <div style={s.label}>Predicted Season</div>
                            <div style={s.valueBig}>{selectedPred.prediction_data?.season || "Unknown"}</div>
                        </div>

                        <div>
                            <div style={s.label}>Confidence Analysis</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
                                <div style={{ flex: 1, height: '8px', background: '#f1f5f9', borderRadius: '10px' }}>
                                    <div style={{ height: '100%', width: `${selectedPred.confidence_score * 100}%`, background: '#10b981', borderRadius: '10px' }}></div>
                                </div>
                                <span style={{ fontWeight: 700, color: '#334155' }}>{Math.round(selectedPred.confidence_score * 100)}%</span>
                            </div>
                        </div>

                        {!reviewMode ? (
                            <div style={{ marginTop: 'auto' }}>
                                <div style={s.label}>Consultant Actions</div>
                                <div style={{ display: 'flex', gap: '16px' }}>
                                    <button
                                        onClick={() => setReviewMode(true)}
                                        style={s.btn}
                                    >
                                        Start Review
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ marginTop: 'auto', background: '#f8fafc', padding: '24px', borderRadius: '24px', border: '1px solid #f1f5f9' }}>
                                <div style={{ marginBottom: '16px' }}>
                                    <div style={s.label}>Correct Season Label</div>
                                    <select
                                        value={correctSeason || selectedPred.prediction_data?.season || ""}
                                        onChange={(e) => setCorrectSeason(e.target.value)}
                                        style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', background: 'white', color: '#0f172a', fontWeight: 600, fontSize: '0.9rem', outline: 'none' }}
                                    >
                                        <option value="" disabled>Select Correct Season</option>
                                        {LABELS.map(label => (
                                            <option key={label} value={label}>{label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div style={{ marginBottom: '16px' }}>
                                    <div style={s.label}>Accuracy Rating</div>
                                    <div style={s.stars}>
                                        {[1, 2, 3, 4, 5].map(star => (
                                            <span
                                                key={star}
                                                className="material-symbols-outlined"
                                                style={s.star(star <= rating)}
                                                onClick={() => setRating(star)}
                                            >
                                                star
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <div style={s.label}>Expert Comments</div>
                                    <textarea
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Add notes about lighting, skin tone..."
                                        style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #e2e8f0', minHeight: '80px', fontSize: '0.875rem' }}
                                    ></textarea>
                                </div>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button onClick={() => setReviewMode(false)} style={{ ...s.btn, background: 'white', color: '#334155', border: '1px solid #e2e8f0', boxShadow: 'none' }}>Cancel</button>
                                    <button onClick={handleReviewSubmit} disabled={submitting} style={s.btn}>Submit Review</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div style={{ ...s.detailPanel, alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#94a3b8' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '64px', opacity: 0.2 }}>touch_app</span>
                    <p style={{ fontWeight: 600 }}>Select a prediction to review</p>
                </div>
            )}
            <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
        </div>
    );
};

export default PredictionsReview;
