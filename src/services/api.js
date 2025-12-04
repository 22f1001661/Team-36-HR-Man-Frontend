const API_BASE_URL = (process.env.VUE_APP_API_BASE_URL || 'http://localhost:8000').replace(/\/$/, '')

const defaultHeaders = () => {
  const headers = {
    'Content-Type': 'application/json'
  }

  const token = localStorage.getItem('authToken')
  if (token) {
    headers.Authorization = `Token ${token}`
  }

  return headers
}

const buildUrl = (path, params) => {
  const url = new URL(`${API_BASE_URL}${path}`)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, value)
      }
    })
  }

  return url.toString()
}

const request = async (path, { method = 'GET', body, params, headers = {} } = {}) => {
  const url = buildUrl(path, params)
  const response = await fetch(url, {
    method,
    headers: { ...defaultHeaders(), ...headers },
    body: body ? JSON.stringify(body) : undefined
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

// Authentication
export const obtainToken = (credentials) =>
  request('/api/auth/token/', { method: 'POST', body: credentials })

export const revokeToken = () => request('/api/auth/token/revoke/', { method: 'POST' })

// Profile
export const fetchMyProfile = () => request('/api/profiles/me/')

// Candidates
export const fetchCandidateProfiles = (filters) =>
  request('/api/candidate-profiles/', { params: filters })

export const fetchCandidateProfile = (id) =>
  request(`/api/candidate-profiles/${id}/`)

export const createCandidateProfile = (payload) =>
  request('/api/candidate-profiles/', { method: 'POST', body: payload })

export const updateCandidateProfile = (id, payload) =>
  request(`/api/candidate-profiles/${id}/`, { method: 'PUT', body: payload })

export const patchCandidateProfile = (id, payload) =>
  request(`/api/candidate-profiles/${id}/`, { method: 'PATCH', body: payload })

export const deleteCandidateProfile = (id) =>
  request(`/api/candidate-profiles/${id}/`, { method: 'DELETE' })

// Jobs
export const fetchJobs = (filters) => request('/api/jobs/', { params: filters })

export const fetchJob = (id) => request(`/api/jobs/${id}/`)

export const createJob = (payload) => request('/api/jobs/', { method: 'POST', body: payload })

export const updateJob = (id, payload) => request(`/api/jobs/${id}/`, { method: 'PUT', body: payload })

export const deleteJob = (id) => request(`/api/jobs/${id}/`, { method: 'DELETE' })

// Job Applications
export const fetchJobApplications = (filters) =>
  request('/api/job-applications/', { params: filters })

export const fetchJobApplication = (id) =>
  request(`/api/job-applications/${id}/`)

export const createJobApplication = (payload) =>
  request('/api/job-applications/', { method: 'POST', body: payload })

export const updateJobApplication = (id, payload) =>
  request(`/api/job-applications/${id}/`, { method: 'PUT', body: payload })

export const deleteJobApplication = (id) =>
  request(`/api/job-applications/${id}/`, { method: 'DELETE' })

// Interviews
export const fetchInterviews = (filters) => request('/api/interviews/', { params: filters })

export const fetchInterview = (id) => request(`/api/interviews/${id}/`)

export const createInterview = (payload) =>
  request('/api/interviews/', { method: 'POST', body: payload })

export const updateInterview = (id, payload) =>
  request(`/api/interviews/${id}/`, { method: 'PUT', body: payload })

export const deleteInterview = (id) =>
  request(`/api/interviews/${id}/`, { method: 'DELETE' })

// Interview feedback
export const fetchInterviewFeedback = (filters) =>
  request('/api/interview-feedback/', { params: filters })

export const submitInterviewFeedback = (payload) =>
  request('/api/interview-feedback/', { method: 'POST', body: payload })

export const fetchInterviewFeedbackDetail = (id) =>
  request(`/api/interview-feedback/${id}/`)

export const updateInterviewFeedback = (id, payload) =>
  request(`/api/interview-feedback/${id}/`, { method: 'PUT', body: payload })

export const deleteInterviewFeedback = (id) =>
  request(`/api/interview-feedback/${id}/`, { method: 'DELETE' })

export default {
  obtainToken,
  revokeToken,
  fetchMyProfile,
  fetchCandidateProfiles,
  fetchCandidateProfile,
  createCandidateProfile,
  updateCandidateProfile,
  patchCandidateProfile,
  deleteCandidateProfile,
  fetchJobs,
  fetchJob,
  createJob,
  updateJob,
  deleteJob,
  fetchJobApplications,
  fetchJobApplication,
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
  fetchInterviews,
  fetchInterview,
  createInterview,
  updateInterview,
  deleteInterview,
  fetchInterviewFeedback,
  submitInterviewFeedback,
  fetchInterviewFeedbackDetail,
  updateInterviewFeedback,
  deleteInterviewFeedback
}
