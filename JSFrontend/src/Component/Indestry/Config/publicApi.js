import { httpClient } from "./AxiosHelper";

export const registerOrganization = (data) => {
    return httpClient.post("/auth/organization/register", data);
}

export const loginOrganization = (data) => {
    return httpClient.post("/auth/organization/login", data);
}

export const getAllProblems = () => {
    return httpClient.get("/auth/organization");
}

export const acceptChallenge = (organizationId, problemId) =>
    httpClient.post(`/industry/organization/${organizationId}/Problem/${problemId}`
);

export const getAllProjects = (organizationId) => {
    return httpClient.get(`/industry/organization/${organizationId}/projects`);
}

export const getAssignmentDetails = (organizationWorkId) => {
    return httpClient.get(
        `/industry/organization/assignments/${encodeURIComponent(organizationWorkId)}`
    );
}

export const getOrganizationImageUrl = (imageName) => {
    return `${httpClient.defaults.baseURL}/industry/organization/images/${encodeURIComponent(imageName)}`;
}

export const addAssignmentImages = (organizationWorkId, file) => {
    const formData = new FormData();
    formData.append("file", file);
    return httpClient.post(
        `/industry/organization/${organizationWorkId}/Problem`,
        formData,
        {
            headers: { "Content-Type": "multipart/form-data" },
            timeout: 60000,
        }
    );
}