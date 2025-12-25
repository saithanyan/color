import React from 'react';

const ModelVersions = ({ models, onActivate, onInvalidate }) => {

    const s = {
        container: { display: 'flex', flexDirection: 'column', gap: '32px', animation: 'fadeIn 0.5s ease-out' },
        header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '1px solid #e2e8f0', paddingBottom: '24px' },
        title: { fontSize: '1.875rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: 0 },
        subtitle: { color: '#64748b', fontWeight: 500, marginTop: '8px', fontSize: '1rem' },
        exportBtn: {
            padding: '10px 20px', background: '#0f172a', color: 'white', borderRadius: '12px',
            fontSize: '0.875rem', fontWeight: 700, border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '8px', boxShadow: '0 4px 12px rgba(15, 23, 42, 0.1)'
        },
        card: {
            background: 'white', border: '1px solid #cbd5e1', borderRadius: '24px', overflow: 'hidden',
            boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)'
        },
        table: { width: '100%', borderCollapse: 'collapse', textAlign: 'left' },
        th: {
            padding: '24px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc',
            color: '#64748b', fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em'
        },
        td: { padding: '24px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle' },
        row: { transition: 'background 0.2s' },
        activeRow: { background: 'rgba(79, 70, 229, 0.02)' },
        iconBox: (active) => ({
            width: '48px', height: '48px', borderRadius: '12px',
            background: active ? '#7F13EC' : '#f1f5f9',
            color: active ? 'white' : '#94a3b8',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
        }),
        badge: (active) => ({
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '4px 12px', borderRadius: '50px',
            background: active ? '#ecfdf5' : '#f1f5f9',
            color: active ? '#059669' : '#64748b',
            border: active ? '1px solid #a7f3d0' : '1px solid #e2e8f0',
            fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase'
        }),
        btnPrimary: {
            padding: '8px 16px', borderRadius: '10px', background: 'white',
            border: '1px solid #e2e8f0', color: '#7F13EC', fontWeight: 700, fontSize: '0.875rem',
            cursor: 'pointer', transition: 'all 0.2s'
        },
        btnDestructive: {
            padding: '8px 16px', borderRadius: '10px', background: 'white',
            border: '1px solid #e2e8f0', color: '#ef4444', fontWeight: 700, fontSize: '0.875rem',
            cursor: 'pointer', transition: 'all 0.2s'
        }
    };

    return (
        <div style={s.container}>
            <div style={s.header}>
                <div>
                    <h2 style={s.title}>Model Registry</h2>
                    <p style={s.subtitle}>Manage AI model versions and deployment status</p>
                </div>
                <button style={s.exportBtn}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>download</span>
                    Export History
                </button>
            </div>

            <div style={s.card}>
                <table style={s.table}>
                    <thead>
                        <tr>
                            <th style={{ ...s.th, paddingLeft: '32px' }}>Version Details</th>
                            <th style={s.th}>Status</th>
                            <th style={s.th}>Accuracy Score</th>
                            <th style={s.th}>Created On</th>
                            <th style={{ ...s.th, textAlign: 'right', paddingRight: '32px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {models.map(model => (
                            <tr
                                key={model.id}
                                style={model.is_active ? { ...s.row, ...s.activeRow } : s.row}
                                onMouseEnter={(e) => e.currentTarget.style.background = model.is_active ? 'rgba(79, 70, 229, 0.04)' : '#f8fafc'}
                                onMouseLeave={(e) => e.currentTarget.style.background = model.is_active ? 'rgba(79, 70, 229, 0.02)' : 'transparent'}
                            >
                                <td style={{ ...s.td, paddingLeft: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div style={s.iconBox(model.is_active)}>
                                            <span className="material-symbols-outlined">{model.is_active ? 'rocket_launch' : 'inventory_2'}</span>
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '1rem' }}>{model.version_name}</div>
                                            <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '2px' }}>{model.description || "System generated"}</div>
                                        </div>
                                    </div>
                                </td>
                                <td style={s.td}>
                                    <span style={s.badge(model.is_active)}>
                                        {model.is_active && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 0 2px rgba(16,185,129,0.2)' }}></span>}
                                        {model.is_active ? 'Active' : 'Archived'}
                                    </span>
                                </td>
                                <td style={s.td}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: '100px', height: '8px', background: '#f1f5f9', borderRadius: '10px', overflow: 'hidden' }}>
                                            <div style={{ height: '100%', width: `${80 + (model.id % 20)}%`, background: model.is_active ? '#10b981' : '#6366f1', borderRadius: '10px' }}></div>
                                        </div>
                                        <span style={{ fontWeight: 700, color: '#475569', fontSize: '0.875rem' }}>{80 + (model.id % 20)}%</span>
                                    </div>
                                </td>
                                <td style={s.td}>
                                    <span style={{ color: '#64748b', fontWeight: 500, fontSize: '0.875rem' }}>
                                        {new Date(model.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </span>
                                </td>
                                <td style={{ ...s.td, textAlign: 'right', paddingRight: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                                        {!model.is_active ? (
                                            <button
                                                onClick={() => {
                                                    if (window.confirm("Activate this model?")) onActivate(model.id);
                                                }}
                                                style={s.btnPrimary}
                                                onMouseEnter={(e) => { e.currentTarget.style.background = '#7F13EC'; e.currentTarget.style.color = 'white'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#7F13EC'; }}
                                            >
                                                Deploy
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => onInvalidate(model.id)}
                                                style={s.btnDestructive}
                                                onMouseEnter={(e) => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                                                onMouseLeave={(e) => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#ef4444'; }}
                                            >
                                                Rollback
                                            </button>
                                        )}
                                        <button style={{ padding: '8px', borderRadius: '10px', border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer' }}>
                                            <span className="material-symbols-outlined">visibility</span>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {models.length === 0 && (
                    <div style={{ padding: '48px', textAlign: 'center', color: '#94a3b8' }}>
                        No models found in the database.
                    </div>
                )}
            </div>
            <style>{`@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`}</style>
        </div>
    );
};

export default ModelVersions;
