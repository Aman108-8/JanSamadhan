import { httpClient } from "./AxiosHelper";

export const getAllProblems = () => {
    return httpClient.get("/api/problems");
}

export const getAllProjectsForGovernment = () => {
    return httpClient.get("/api/problems/government/project-tracking");
}

export const completeAssignment = (organizationWorkId) => {
    return httpClient.put(
        `/industry/organization/assignments/${encodeURIComponent(organizationWorkId)}/complete`
    );
}

export const getProblemReportImages = (reportId) => {
    return httpClient.get(`/api/problem-reports/${reportId}/images`);
};

export const getProblemImageUrl = (imageName) => {
    return `${httpClient.defaults.baseURL}/api/problem-reports/file/${encodeURIComponent(imageName)}`;
};

export const getOrganizationImageUrl = (imageName) => {
    return `${httpClient.defaults.baseURL}/industry/organization/images/${encodeURIComponent(imageName)}`;
};

// Update problem status
export const updateProblemStatus = (problemId, status) => {
    return httpClient.put(
        `/api/problems/status/${problemId}`,
        status,
        {
            headers: {
                "Content-Type": "text/plain"
            }
        }
    );
};