const API_BASE_URL = 'http://localhost:3010';

// GET /position/:id/interviewflow
// El backend responde doble-envuelto: { interviewFlow: { positionName, interviewFlow: { interviewSteps } } }
// Desenvolvemos un nivel para devolver { positionName, interviewFlow: { interviewSteps } }.
export const getInterviewFlow = async (positionId) => {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/interviewflow`);
    if (!response.ok) {
        throw new Error('Error al obtener el flujo de entrevista');
    }
    const json = await response.json();
    return json.interviewFlow;
};

// GET /position/:id/candidates -> [{ id, applicationId, fullName, currentInterviewStep, averageScore }]
export const getCandidatesByPosition = async (positionId) => {
    const response = await fetch(`${API_BASE_URL}/position/${positionId}/candidates`);
    if (!response.ok) {
        throw new Error('Error al obtener los candidatos');
    }
    return response.json();
};

// PUT /candidates/:id -> actualiza la fase del candidato.
//   :id            -> candidateId (de candidate.id)
//   applicationId  -> Application.id (de candidate.applicationId)
//   currentInterviewStep -> id de la fase destino (interviewStep.id)
export const updateCandidateStage = async (candidateId, applicationId, interviewStepId) => {
    const response = await fetch(`${API_BASE_URL}/candidates/${candidateId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            applicationId: String(applicationId),
            currentInterviewStep: String(interviewStepId),
        }),
    });
    if (!response.ok) {
        throw new Error('Error al actualizar la fase del candidato');
    }
    return response.json();
};
