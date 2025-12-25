import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const TestImageUpload = ({ activeModel, keycloak }) => {
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    // Camera State
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);

    // OpenCV State
    const [isCvReady, setIsCvReady] = useState(false);
    const frameRef = useRef(null);
    const grayRef = useRef(null);
    const faceCascadeRef = useRef(null);
    const requestRef = useRef(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const f = e.target.files[0];
            setFile(f);
            setPreview(URL.createObjectURL(f));
            setResult(null);
            setError("");
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setError("");

        try {
            await keycloak.updateToken(30);
            // 1. Upload
            const uploadFormData = new FormData();
            uploadFormData.append("file", file);

            const uploadRes = await axios.post("http://localhost:8000/images/upload", uploadFormData, {
                headers: {
                    Authorization: `Bearer ${keycloak.token}`
                }
            });

            if (uploadRes.data.status !== "success") {
                throw new Error("Upload failed: " + (uploadRes.data.message || "Unknown error"));
            }

            const imageId = uploadRes.data.image_id;

            // 2. Predict
            const predictFormData = new FormData();
            predictFormData.append("image_id", imageId);

            const res = await axios.post("http://localhost:8000/predict", predictFormData, {
                headers: {
                    Authorization: `Bearer ${keycloak.token}`
                }
            });

            setResult(res.data);

        } catch (err) {
            console.error(err);
            setError("Prediction failed. " + (err.response?.data?.detail || err.message));
        } finally {
            setUploading(false);
        }
    };

    // --- OpenCV Setup ---
    useEffect(() => {
        const loadOpenCV = async () => {
            if (window.cv && window.cv.Mat) {
                // Already loaded
                await initHaarCascade();
            } else {
                // Poll for it (script is async in head)
                const interval = setInterval(async () => {
                    if (window.cv && window.cv.Mat) {
                        clearInterval(interval);
                        await initHaarCascade();
                    }
                }, 100);
            }
        };

        loadOpenCV();

        return () => {
            // Cleanup memory
            if (frameRef.current && !frameRef.current.isDeleted()) frameRef.current.delete();
            if (grayRef.current && !grayRef.current.isDeleted()) grayRef.current.delete();
            if (faceCascadeRef.current && !faceCascadeRef.current.isDeleted()) faceCascadeRef.current.delete();
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, []);

    const initHaarCascade = async () => {
        try {
            const cv = window.cv;
            console.log("OpenCV Ready");

            // Load XML from public URL or local public folder
            // Using raw github for demo reliability without local setup
            const response = await fetch("https://raw.githubusercontent.com/opencv/opencv/master/data/haarcascades/haarcascade_frontalface_default.xml");
            const buffer = await response.arrayBuffer();
            const data = new Uint8Array(buffer);

            cv.FS_createDataFile('/', 'haarcascade_frontalface_default.xml', data, true, false, false);

            const faceCascade = new cv.CascadeClassifier();
            faceCascade.load('haarcascade_frontalface_default.xml');
            faceCascadeRef.current = faceCascade;

            // We initialize empty mats here. They will be resized by OpenCV functions later.
            frameRef.current = new cv.Mat();
            grayRef.current = new cv.Mat();

            setIsCvReady(true);
            console.log("Haar Cascade Loaded");
        } catch (err) {
            console.error("Failed to load Haar Cascade", err);
            setError("Failed to load face detection model. Check connection.");
        }
    };

    // --- Camera Functions ---
    const startCamera = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsCameraOpen(true);
        setResult(null);
        setError("");
        setFile(null);
        setPreview(null);
    };

    const stopCamera = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        setIsCameraOpen(false);
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };

    const processVideo = () => {
        if (!videoRef.current || !canvasRef.current || !isCvReady || !isCameraOpen) {
            requestRef.current = requestAnimationFrame(processVideo);
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const cv = window.cv;

        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            // Match canvas size to video
            if (canvas.width !== video.videoWidth) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
            }

            // Draw video to canvas (this effectively gives us the frame data)
            // Note: We mirror drawing to match the CSS mirror of the video
            ctx.save();
            ctx.scale(-1, 1);
            ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
            ctx.restore();

            try {
                // Read from canvas to Mat using standard helper
                let imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);

                // Efficiently create Mat from ImageData
                // This replaces the incorrect direct data set which caused RangeError
                let mat = cv.matFromImageData(imgData);

                // Convert to Gray
                cv.cvtColor(mat, grayRef.current, cv.COLOR_RGBA2GRAY, 0);

                // Detect faces
                let faces = new cv.RectVector();
                let msize = new cv.Size(0, 0);

                faceCascadeRef.current.detectMultiScale(grayRef.current, faces, 1.1, 3, 0, msize, msize);

                // Draw rectangles
                for (let i = 0; i < faces.size(); ++i) {
                    let face = faces.get(i);
                    // Draw on the context
                    ctx.strokeStyle = '#7F13EC';
                    ctx.lineWidth = 4;
                    ctx.strokeRect(face.x, face.y, face.width, face.height);

                    // Add text
                    ctx.font = 'bold 16px Arial';
                    ctx.fillStyle = '#7F13EC';
                    ctx.fillText('FACE DETECTED', face.x, face.y - 10);
                }

                // Cleanup per frame
                faces.delete();
                mat.delete();
            } catch (err) {
                console.error("OpenCV frame processing error:", err);
            }
        }

        requestRef.current = requestAnimationFrame(processVideo);
    };

    useEffect(() => {
        let currentStream = null;
        if (isCameraOpen) {
            navigator.mediaDevices.getUserMedia({ video: true })
                .then((stream) => {
                    currentStream = stream;
                    streamRef.current = stream;
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                        videoRef.current.play();
                    }
                    if (isCvReady) {
                        requestRef.current = requestAnimationFrame(processVideo);
                    }
                })
                .catch((err) => {
                    console.error("Camera Error:", err);
                    setError("Could not access camera. Please check permissions.");
                    setIsCameraOpen(false);
                });
        } else {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        }

        return () => {
            if (currentStream) {
                currentStream.getTracks().forEach(track => track.stop());
            }
        };
    }, [isCameraOpen, isCvReady]);

    const captureImage = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!videoRef.current) return;

        const canvas = document.createElement("canvas");
        canvas.width = videoRef.current.videoWidth;
        canvas.height = videoRef.current.videoHeight;
        const ctx = canvas.getContext("2d");

        // Capture raw frame (unmirrored for backend)
        ctx.drawImage(videoRef.current, 0, 0);

        canvas.toBlob((blob) => {
            if (!blob) return;
            const capturedFile = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
            setFile(capturedFile);
            setPreview(URL.createObjectURL(capturedFile));
            setIsCameraOpen(false);
        }, "image/jpeg");
    };

    // --- Inline Styles ---
    const s = {
        container: {
            display: 'flex',
            flexDirection: 'column',
            gap: '32px',
            animation: 'fadeIn 0.5s ease-out'
        },
        header: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            borderBottom: '1px solid #e2e8f0',
            paddingBottom: '24px'
        },
        title: { fontSize: '1.875rem', fontWeight: 800, color: '#0f172a', letterSpacing: '-0.025em', margin: 0 },
        subtitle: { color: '#64748b', fontWeight: 500, marginTop: '8px', fontSize: '1rem' },
        grid: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '32px'
        },
        uploadZone: {
            border: preview || isCameraOpen ? '2px dashed rgba(127, 19, 236, 0.5)' : '2px dashed #e2e8f0',
            borderRadius: '24px',
            background: preview || isCameraOpen ? 'rgba(127, 19, 236, 0.02)' : '#f8fafc',
            height: '500px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            transition: 'all 0.3s ease',
            cursor: isCameraOpen ? 'default' : 'pointer'
        },
        uploadIconCircle: {
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: '#f3e8ff',
            color: '#7F13EC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px'
        },
        previewImg: {
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            borderRadius: '16px',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
        },
        videoWrapper: {
            position: 'relative',
            width: '100%',
            height: '100%',
            background: 'black',
            borderRadius: '24px',
            overflow: 'hidden'
        },
        video: {
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: 'scaleX(-1)' // Mirror for user convenience
        },
        canvas: {
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover', // Match video
            pointerEvents: 'none'
        },
        resultCard: {
            background: 'white',
            border: '1px solid #e2e8f0',
            borderRadius: '24px',
            padding: '32px',
            boxShadow: '0 20px 40px -12px rgba(0,0,0,0.08)',
            display: 'flex',
            flexDirection: 'column'
        },
        select: {
            width: '100%',
            padding: '12px 16px',
            borderRadius: '12px',
            border: '1px solid #cbd5e1',
            background: '#f8fafc',
            fontSize: '0.95rem',
            color: '#334155',
            outline: 'none',
            fontWeight: 500
        },
        waiting: { textAlign: 'center', color: '#94a3b8', marginTop: 'auto', marginBottom: 'auto' },
        loading: { textAlign: 'center', margin: 'auto' },
        spinner: {
            width: '40px',
            height: '40px',
            border: '4px solid #f3e8ff',
            borderTop: '4px solid #7F13EC',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 16px'
        },
        runBtn: {
            marginTop: '32px',
            width: '100%',
            padding: '16px',
            background: '#0f172a',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            fontSize: '1rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 10px 20px rgba(15, 23, 42, 0.2)',
            transition: 'all 0.2s'
        },
        cameraBtn: {
            marginTop: '20px',
            padding: '10px 20px',
            borderRadius: '12px',
            border: '1px solid #cbd5e1',
            background: 'white',
            color: '#334155',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 20,
            position: 'relative',
        },
        captureBtn: {
            position: 'absolute',
            bottom: '32px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#ef4444',
            color: 'white',
            padding: '12px 24px',
            borderRadius: '50px',
            border: '4px solid white',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
            zIndex: 30,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
        },
        closeCameraBtn: {
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'rgba(0,0,0,0.5)',
            color: 'white',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 30
        },
        loadingBadge: {
            position: 'absolute',
            top: '20px',
            left: '20px',
            background: 'rgba(0,0,0,0.6)',
            color: 'white',
            padding: '4px 12px',
            borderRadius: '20px',
            fontSize: '11px',
            fontWeight: 700,
            zIndex: 25
        }
    };

    return (
        <div style={s.container}>
            <div style={s.header}>
                <div>
                    <h2 style={s.title}>Model Sandbox</h2>
                    <p style={s.subtitle}>Upload images or use camera to test the active model's behavior in real-time.</p>
                </div>
            </div>

            <div style={s.grid}>
                {/* Upload/Camera Zone */}
                <div
                    style={s.uploadZone}
                    onMouseEnter={(e) => {
                        if (!preview && !isCameraOpen) { e.currentTarget.style.borderColor = '#94a3b8'; e.currentTarget.style.background = '#f1f5f9'; }
                    }}
                    onMouseLeave={(e) => {
                        if (!preview && !isCameraOpen) { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.background = '#f8fafc'; }
                    }}
                >
                    {!isCameraOpen && (
                        <input
                            type="file"
                            onChange={handleFileChange}
                            style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', zIndex: 10 }}
                            accept="image/*"
                        />
                    )}

                    {isCameraOpen ? (
                        <div style={s.videoWrapper}>
                            {!isCvReady && <div style={s.loadingBadge}>Loading Face ID...</div>}
                            <video ref={videoRef} style={s.video} autoPlay playsInline muted></video>
                            <canvas ref={canvasRef} style={s.canvas} />

                            <button onClick={captureImage} style={s.captureBtn}>
                                <span className="material-symbols-outlined">camera</span> Capture
                            </button>

                            <button onClick={stopCamera} style={s.closeCameraBtn}>
                                <span className="material-symbols-outlined">close</span>
                            </button>
                        </div>
                    ) : preview ? (
                        <div style={{ position: 'relative', width: '100%', height: '100%', padding: '24px' }}>
                            <img src={preview} alt="Test" style={s.previewImg} />
                            <div style={{ position: 'absolute', bottom: '32px', left: '50%', transform: 'translateX(-50%)', background: 'white', padding: '8px 16px', borderRadius: '50px', fontSize: '12px', fontWeight: 700, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', pointerEvents: 'none' }}>Click to change</div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', pointerEvents: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <div style={s.uploadIconCircle}>
                                <span className="material-symbols-outlined" style={{ fontSize: '32px' }}>cloud_upload</span>
                            </div>
                            <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#334155' }}>Click or Drag Image Here</p>
                            <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginTop: '4px' }}>Supports JPG, PNG</p>

                            {/* Camera Button (Needs Pointer Events) */}
                            <div style={{ pointerEvents: 'auto', marginTop: '24px' }}>
                                <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '12px', fontWeight: 600 }}>OR</p>
                                <button onClick={startCamera} style={s.cameraBtn}>
                                    <span className="material-symbols-outlined">photo_camera</span>
                                    Use Camera
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Zone */}
                <div style={s.resultCard}>
                    <div style={{ marginBottom: '24px', paddingBottom: '24px', borderBottom: '1px solid #f1f5f9' }}>
                        <label style={{ display: 'block', fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Active Model Configuration</label>
                        <select style={s.select}>
                            <option>{activeModel?.version_name || "v3.0.1 (Production)"}</option>
                            <option disabled>v4.0.0-beta (Training - Not Ready)</option>
                        </select>
                    </div>

                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                        {!result && !uploading && (
                            <div style={s.waiting}>
                                <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.3, marginBottom: '12px' }}>science</span>
                                <p style={{ fontWeight: 500 }}>Waiting for input...</p>
                            </div>
                        )}

                        {uploading && (
                            <div style={s.loading}>
                                <div style={s.spinner}></div>
                                <p style={{ color: '#7F13EC', fontWeight: 700 }}>Analyzing Season...</p>
                            </div>
                        )}

                        {result && (
                            <div style={{ animation: 'fadeIn 0.5s ease-out', textAlign: 'center' }}>
                                <p style={{ color: '#64748b', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px' }}>Predicted Season</p>
                                <h1 style={{ fontSize: '3.5rem', fontWeight: 900, background: 'linear-gradient(135deg, #7F13EC 0%, #ec4899 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0, lineHeight: 1.1 }}>
                                    {result.seasonal_palette || result.season || "Unknown"}
                                </h1>

                                <div style={{ marginTop: '32px', padding: '24px', background: '#f8fafc', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '8px' }}>
                                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#64748b' }}>Confidence Score</span>
                                        <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                                            {typeof result.confidence === 'string' ? result.confidence : `${Math.round(result.confidence * 100)}%`}
                                        </span>
                                    </div>
                                    <div style={{ height: '12px', background: '#e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
                                        <div style={{ height: '100%', width: typeof result.confidence === 'string' ? result.confidence : `${result.confidence * 100}%`, background: 'linear-gradient(90deg, #7F13EC 0%, #ec4899 100%)', borderRadius: '10px' }}></div>
                                    </div>
                                </div>

                                {result.processed_url && (
                                    <div style={{ marginTop: '24px', textAlign: 'center', animation: 'fadeIn 0.5s ease-out 0.2s backwards' }}>
                                        <p style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
                                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>auto_fix_high</span>
                                                Model Input (224px Processed)
                                            </span>
                                        </p>
                                        <div style={{ position: 'relative', display: 'inline-block' }}>
                                            <img
                                                src={`http://localhost:8000${result.processed_url}`}
                                                alt="Processed"
                                                style={{
                                                    borderRadius: '50%',
                                                    border: '4px solid white',
                                                    width: '200px',
                                                    height: '200px',
                                                    objectFit: 'cover',
                                                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                                                }}
                                            />
                                            <div style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 10px', borderRadius: '20px', fontSize: '10px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                                Face Region
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {error && (
                            <div style={{ padding: '16px', background: '#fef2f2', color: '#ef4444', borderRadius: '12px', fontSize: '14px', border: '1px solid #fee2e2', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span className="material-symbols-outlined">error</span>
                                {error}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleUpload}
                        disabled={!file || uploading}
                        style={{
                            ...s.runBtn,
                            opacity: (!file || uploading) ? 0.5 : 1,
                            cursor: (!file || uploading) ? 'not-allowed' : 'pointer',
                        }}
                    >
                        Run Prediction
                    </button>
                    <style>{`
                        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                    `}</style>
                </div>
            </div>
        </div>
    );
};

export default TestImageUpload;
