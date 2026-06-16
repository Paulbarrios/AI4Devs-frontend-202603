import React, { useEffect, useState } from 'react';
import { Container, Card, Button, Spinner, Alert } from 'react-bootstrap';
import { ArrowLeft } from 'react-bootstrap-icons';
import { useParams, useNavigate } from 'react-router-dom';
import {
    getInterviewFlow,
    getCandidatesByPosition,
    updateCandidateStage,
} from '../services/positionService';

type InterviewStep = {
    id: number;
    interviewFlowId: number;
    interviewTypeId: number;
    name: string;
    orderIndex: number;
};

type Candidate = {
    id: number;
    applicationId: number;
    fullName: string;
    currentInterviewStep: string;
    averageScore: number;
};

const PositionDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [positionName, setPositionName] = useState<string>('');
    const [steps, setSteps] = useState<InterviewStep[]>([]);
    const [candidates, setCandidates] = useState<Candidate[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [updateError, setUpdateError] = useState<string | null>(null);
    const [movingId, setMovingId] = useState<number | null>(null);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const [flow, candidatesData] = await Promise.all([
                    getInterviewFlow(id),
                    getCandidatesByPosition(id),
                ]);
                setPositionName(flow.positionName);
                setSteps(flow.interviewFlow?.interviewSteps ?? []);
                setCandidates(candidatesData);
            } catch (e) {
                setError(e instanceof Error ? e.message : 'Error al cargar la posición');
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [id]);

    const orderedSteps = [...steps].sort((a, b) => a.orderIndex - b.orderIndex);

    const handleDragStart = (e: React.DragEvent, candidateId: number) => {
        e.dataTransfer.setData('candidateId', String(candidateId));
    };

    const handleDrop = async (e: React.DragEvent, targetStep: InterviewStep) => {
        e.preventDefault();
        const candidateId = Number(e.dataTransfer.getData('candidateId'));
        const candidate = candidates.find((c) => c.id === candidateId);
        if (!candidate || candidate.currentInterviewStep === targetStep.name) {
            return;
        }

        const previousStep = candidate.currentInterviewStep;
        // Actualización optimista
        setUpdateError(null);
        setMovingId(candidateId);
        setCandidates((prev) =>
            prev.map((c) =>
                c.id === candidateId ? { ...c, currentInterviewStep: targetStep.name } : c
            )
        );

        try {
            await updateCandidateStage(candidateId, candidate.applicationId, targetStep.id);
        } catch (err) {
            // Revertir si falla
            setCandidates((prev) =>
                prev.map((c) =>
                    c.id === candidateId ? { ...c, currentInterviewStep: previousStep } : c
                )
            );
            setUpdateError('No se pudo actualizar la fase del candidato. Inténtalo de nuevo.');
        } finally {
            setMovingId(null);
        }
    };

    if (loading) {
        return (
            <Container className="mt-5 text-center">
                <Spinner animation="border" role="status" />
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="mt-5">
                <Button variant="link" className="ps-0 mb-3" onClick={() => navigate('/positions')}>
                    <ArrowLeft size={20} /> Volver
                </Button>
                <Alert variant="danger">{error}</Alert>
            </Container>
        );
    }

    return (
        <Container className="mt-5">
            <div className="d-flex align-items-center mb-4">
                <Button
                    variant="link"
                    className="p-0 me-3 text-dark"
                    aria-label="Volver al listado de posiciones"
                    onClick={() => navigate('/positions')}
                >
                    <ArrowLeft size={28} />
                </Button>
                <h2 className="m-0">{positionName}</h2>
            </div>

            {updateError && (
                <Alert variant="danger" dismissible onClose={() => setUpdateError(null)}>
                    {updateError}
                </Alert>
            )}

            {orderedSteps.length === 0 ? (
                <Alert variant="info">Esta posición no tiene fases configuradas.</Alert>
            ) : (
                <div className="d-flex flex-column flex-md-row gap-3" style={{ overflowX: 'auto' }}>
                    {orderedSteps.map((step) => {
                        const stepCandidates = candidates.filter(
                            (c) => c.currentInterviewStep === step.name
                        );
                        return (
                            <div
                                key={step.id}
                                className="flex-md-fill"
                                style={{ minWidth: 250 }}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => handleDrop(e, step)}
                            >
                                <Card className="bg-light h-100">
                                    <Card.Header className="fw-bold text-center">
                                        {step.name}
                                    </Card.Header>
                                    <Card.Body>
                                        {stepCandidates.length === 0 ? (
                                            <p className="text-muted text-center small m-0">
                                                Sin candidatos
                                            </p>
                                        ) : (
                                            stepCandidates.map((candidate) => (
                                                <Card
                                                    key={candidate.id}
                                                    className="mb-2 shadow-sm"
                                                    draggable
                                                    onDragStart={(e) =>
                                                        handleDragStart(e, candidate.id)
                                                    }
                                                    style={{
                                                        cursor: 'grab',
                                                        opacity: movingId === candidate.id ? 0.5 : 1,
                                                    }}
                                                >
                                                    <Card.Body className="p-2">
                                                        <div className="fw-semibold">
                                                            {candidate.fullName}
                                                        </div>
                                                        <small className="text-muted">
                                                            Puntuación: {candidate.averageScore}
                                                        </small>
                                                    </Card.Body>
                                                </Card>
                                            ))
                                        )}
                                    </Card.Body>
                                </Card>
                            </div>
                        );
                    })}
                </div>
            )}
        </Container>
    );
};

export default PositionDetails;
