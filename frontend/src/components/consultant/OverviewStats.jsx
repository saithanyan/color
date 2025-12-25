import React from 'react';

const OverviewStats = ({ predictions, models, triggeringTraining }) => {
    const totalPreds = predictions.length;
    const activeModel = models.find(m => m.is_active);
    const lastTrainingDate = activeModel ? new Date(activeModel.created_at).toLocaleDateString() : 'N/A';

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', animation: 'fadeIn 0.5s ease-out' }}>
            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px' }}>
                <StatCard
                    title="Total Predictions"
                    value={totalPreds}
                    icon="query_stats"
                    trend="+12% this week"
                    color="#7F13EC"
                    bg="rgba(127, 19, 236, 0.05)"
                />
                <StatCard
                    title="Model Accuracy"
                    value="89%"
                    icon="check_circle"
                    trend="Steady"
                    color="#10b981"
                    bg="rgba(16, 185, 129, 0.05)"
                />
                <StatCard
                    title="Pending Reviews"
                    value={predictions.length}
                    icon="rate_review"
                    trend="Requires Action"
                    color="#f59e0b"
                    bg="rgba(245, 158, 11, 0.05)"
                />
                <StatCard
                    title="Last Training"
                    value={lastTrainingDate}
                    icon="history"
                    trend={triggeringTraining ? "Training..." : "Up to date"}
                    color="#d946ef"
                    bg="rgba(217, 70, 239, 0.05)"
                />
            </div>

            {/* Recent Activity / Health Check */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '32px' }}>
                {/* Traffic Chart Card */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
                        <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Prediction Traffic</h3>
                            <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '4px' }}>Daily interaction requests</p>
                        </div>
                        <div style={{ padding: '12px', borderRadius: '12px', background: '#eef2ff', color: '#4f46e5' }}>
                            <span className="material-symbols-outlined">monitoring</span>
                        </div>
                    </div>

                    <div style={{ height: '192px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', background: '#f8fafc', borderRadius: '16px', border: '2px dashed #e2e8f0' }}>
                        <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>[Chart Placeholder: Traffic over time]</span>
                    </div>
                </div>

                {/* System Health Card */}
                <div style={cardStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
                        <div>
                            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>System Health</h3>
                            <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '4px' }}>Real-time performance metrics</p>
                        </div>
                        <div style={{ padding: '12px', borderRadius: '12px', background: '#ecfdf5', color: '#059669' }}>
                            <span className="material-symbols-outlined">health_and_safety</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <HealthItem label="API Latency" value="45ms" status="good" />
                        <HealthItem label="GPU Usage" value="12%" status="good" />
                        <HealthItem label="Database Storage" value="1.2GB / 10GB" status="good" />
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

const cardStyle = {
    background: 'white',
    borderRadius: '24px',
    padding: '32px',
    border: '1px solid #f1f5f9',
    boxShadow: '0 20px 40px -15px rgba(0,0,0,0.05)',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease'
};

const StatCard = ({ title, value, icon, trend, color, bg }) => {
    return (
        <div style={{
            ...cardStyle,
            padding: '24px',
            position: 'relative',
            overflow: 'hidden'
        }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 25px 50px -12px rgba(0,0,0,0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 20px 40px -15px rgba(0,0,0,0.05)'; }}
        >
            <div style={{ position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div style={{ padding: '12px', borderRadius: '12px', background: bg, color: color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span className="material-symbols-outlined">{icon}</span>
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: 700, padding: '4px 8px', borderRadius: '50px', background: bg, color: color, textTransform: 'uppercase' }}>{trend}</span>
                </div>

                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '4px' }}>{value}</div>
                <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>{title}</div>
            </div>
            {/* Soft blob */}
            <div style={{
                position: 'absolute',
                top: '-20px',
                right: '-20px',
                width: '100px',
                height: '100px',
                borderRadius: '50%',
                background: bg,
                filter: 'blur(40px)',
                zIndex: 0
            }}></div>
        </div>
    );
};

const HealthItem = ({ label, value, status }) => (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px', borderRadius: '16px', background: '#f8fafc', border: '1px solid #f1f5f9' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#475569' }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>{value}</span>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: status === 'good' ? '#10b981' : '#ef4444', boxShadow: status === 'good' ? '0 0 8px rgba(16,185,129,0.4)' : 'none' }}></div>
        </div>
    </div>
);

export default OverviewStats;
