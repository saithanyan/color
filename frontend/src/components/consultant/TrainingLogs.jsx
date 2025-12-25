import React, { useState, useEffect } from 'react';

const TrainingLogs = ({ onTrain, isTraining }) => {
    // Mock logs for visuals
    const [logs, setLogs] = useState([
        { time: '10:00:01', level: 'INFO', msg: 'System initialized.' },
        { time: '10:02:15', level: 'INFO', msg: 'Checking data integrity...' },
    ]);
    const [progress, setProgress] = useState(0);

    // Simulate logs when training starts
    useEffect(() => {
        let interval;
        if (isTraining) {
            setProgress(0);
            interval = setInterval(() => {
                setProgress(prev => {
                    if (prev >= 100) return 100;
                    return prev + 5; // increment progress
                });
                setLogs(prev => [
                    { time: new Date().toLocaleTimeString(), level: 'INFO', msg: `Training epoch... loss=${(Math.random()).toFixed(4)}` },
                    ...prev
                ].slice(0, 50));
            }, 800);
        } else {
            setProgress(0);
        }
        return () => clearInterval(interval);
    }, [isTraining]);

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-end border-b border-slate-200 pb-6">
                <div>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">System Training</h2>
                    <p className="text-slate-500 font-medium mt-2">Train the AI model on new dataset corrections</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Control Panel */}
                <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-xl shadow-slate-200/50 flex flex-col gap-6 h-fit">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 mb-2">
                        <span className="material-symbols-outlined text-2xl">model_training</span>
                    </div>
                    <div>
                        <h3 className="font-bold text-xl text-slate-900">Training Controls</h3>
                        <p className="text-slate-500 text-sm mt-2 leading-relaxed">
                            Trigger a new training session using the latest validated dataset to improve model accuracy. This process runs in the background.
                        </p>
                    </div>

                    <div className="mt-4 pt-6 border-t border-slate-100">
                        <button
                            onClick={onTrain}
                            disabled={isTraining}
                            className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${isTraining
                                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-[#7F13EC] to-[#ec4899] hover:from-indigo-600 hover:to-pink-600 text-white shadow-xl shadow-purple-500/30 hover:shadow-purple-500/40 hover:-translate-y-1'
                                }`}
                        >
                            {isTraining ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <span className="material-symbols-outlined">play_circle</span>
                                    Start Training
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Progress & Status - Keep Terminal Look but modernize wrapper */}
                <div className="lg:col-span-2 bg-[#1e1e2e] border border-slate-800 rounded-3xl overflow-hidden flex flex-col shadow-2xl shadow-slate-900/10 h-[600px]">
                    <div className="p-4 bg-[#262639] border-b border-white/5 flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-indigo-300 flex items-center gap-2">
                            <span className="material-symbols-outlined text-sm">terminal</span>
                            CONSOLE_OUTPUT
                        </span>
                        <div className="flex gap-2">
                            <span className="w-3 h-3 rounded-full bg-[#ff5f56]"></span>
                            <span className="w-3 h-3 rounded-full bg-[#ffbd2e]"></span>
                            <span className="w-3 h-3 rounded-full bg-[#27c93f]"></span>
                        </div>
                    </div>

                    <div className="flex-1 p-6 font-mono text-sm overflow-y-auto text-slate-300 space-y-2 selection:bg-indigo-500/30">
                        {isTraining && (
                            <div className="mb-6 bg-indigo-500/10 p-4 rounded-xl border border-indigo-500/20">
                                <div className="flex justify-between text-indigo-300 mb-2 font-bold text-xs uppercase tracking-wider">
                                    <span>Training Progress</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 transition-all duration-300 ease-out" style={{ width: `${progress}%` }}></div>

                                </div>
                                <div className="mt-2 text-xs text-indigo-400">
                                    Current Epoch: {Math.floor(progress / 5)} / 20
                                </div>
                            </div>
                        )}

                        {logs.map((log, i) => (
                            <div key={i} className="flex gap-4 border-b border-white/5 pb-1 mb-1 last:border-0">
                                <span className="text-slate-500 shrink-0 select-none">[{log.time}]</span>
                                <span className={`font-bold shrink-0 ${log.level === 'ERROR' ? 'text-red-400' : 'text-emerald-400'}`}>{log.level}</span>
                                <span className={`${log.level === 'ERROR' ? 'text-red-200' : 'text-slate-300'}`}>{log.msg}</span>
                            </div>
                        ))}
                        <div className="animate-pulse text-indigo-500 font-bold block mt-2">_</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrainingLogs;
