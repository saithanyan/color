
import React, { useState, useEffect } from 'react';
import axios from 'axios';

// Components
import ConsultantLayout from '../components/consultant/ConsultantLayout';
import OverviewStats from '../components/consultant/OverviewStats';
import PredictionsReview from '../components/consultant/PredictionsReview';
import ModelVersions from '../components/consultant/ModelVersions';
import TrainingLogs from '../components/consultant/TrainingLogs';
import TestImageUpload from '../components/consultant/TestImageUpload';

const ConsultantDashboard = ({ keycloak }) => {
    const [activeSection, setActiveSection] = useState('overview');
    const [models, setModels] = useState([]);
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [training, setTraining] = useState(false);
    // Notification system could be added here

    const fetchData = async () => {
        try {
            await keycloak.updateToken(30);
            // Fetch Models
            const resModels = await axios.get("http://localhost:8000/models", {
                headers: { Authorization: `Bearer ${keycloak.token} ` }
            });
            if (resModels.data.status === "success") {
                setModels(resModels.data.models);
            }

            // Fetch Recent Predictions
            const resPred = await axios.get("http://localhost:8000/predictions", {
                headers: { Authorization: `Bearer ${keycloak.token} ` }
            });
            if (resPred.data.status === "success") {
                setPredictions(resPred.data.predictions);
            }

        } catch (err) {
            console.error("Dashboard Fetch Error:", err);
        }
    };

    useEffect(() => {
        fetchData();
        // Optional: Poll every 30s
        const interval = setInterval(fetchData, 30000);
        return () => clearInterval(interval);
    }, []);

    // Handlers
    const handleReciew = async (predId, rating, comment) => {
        try {
            await keycloak.updateToken(30);
            const formData = new FormData();
            formData.append("prediction_id", predId);
            formData.append("rating", rating);
            formData.append("comment", comment || "");

            await axios.post("http://localhost:8000/review", formData, {
                headers: { Authorization: `Bearer ${keycloak.token} ` }
            });

            // Refresh Data
            fetchData();
            // Could show a toast success message here
        } catch (err) {
            console.error(err);
            alert("Error submitting review");
        }
    };

    const handleActivateModel = async (modelId) => {
        setLoading(true);
        try {
            await keycloak.updateToken(30);
            const formData = new FormData();
            formData.append("model_version_id", modelId);
            await axios.post("http://localhost:8000/models/activate", formData, {
                headers: { Authorization: `Bearer ${keycloak.token} ` }
            });
            fetchData();
        } catch (err) {
            alert("Error activating model: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleInvalidateModel = async (modelId) => {
        if (!window.confirm("Are you sure you want to invalidate this model? It will be deactivated immediately.")) {
            return;
        }
        setLoading(true);
        try {
            await keycloak.updateToken(30);
            const formData = new FormData();
            formData.append("model_version_id", modelId);
            await axios.post("http://localhost:8000/models/invalidate", formData, {
                headers: { Authorization: `Bearer ${keycloak.token} ` }
            });
            fetchData();
        } catch (err) {
            alert("Error invalidating model: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleTrain = async () => {
        setTraining(true);
        try {
            await keycloak.updateToken(30);
            const res = await axios.post("http://localhost:8000/train", {}, {
                headers: { Authorization: `Bearer ${keycloak.token} ` }
            });
            if (res.data.status === "success") {
                // Keep training state on for a bit to show logs
                setTimeout(() => setTraining(false), 8000);
            }
        } catch (err) {
            alert("Error triggering training: " + err.message);
            setTraining(false);
        }
    };

    const activeModelVersion = models.find(m => m.is_active)?.version_name;
    const consultantName = keycloak?.tokenParsed?.name || keycloak?.tokenParsed?.preferred_username || 'Consultant';

    return (
        <ConsultantLayout
            activeSection={activeSection}
            setActiveSection={setActiveSection}
            activeModel={activeModelVersion}
            consultantName={consultantName}
            onLogout={() => keycloak.logout()}
        >
            {activeSection === 'overview' && (
                <OverviewStats
                    predictions={predictions}
                    models={models}
                    triggeringTraining={training}
                />
            )}

            {activeSection === 'review' && (
                <PredictionsReview
                    predictions={predictions}
                    onReview={handleReciew}
                />
            )}

            {activeSection === 'models' && (
                <ModelVersions
                    models={models}
                    onActivate={handleActivateModel}
                    onInvalidate={handleInvalidateModel}
                />
            )}

            {activeSection === 'training' && (
                <TrainingLogs
                    onTrain={handleTrain}
                    isTraining={training}
                />
            )}

            {activeSection === 'test' && (
                <TestImageUpload
                    activeModel={models.find(m => m.is_active)}
                    keycloak={keycloak}
                />
            )}
        </ConsultantLayout>
    );
};

export default ConsultantDashboard;
