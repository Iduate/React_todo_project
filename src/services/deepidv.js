const API_BASE_URL = process.env.REACT_APP_DEEPIDV_API_URL || 'https://api.deepidv.com';
const API_KEY = process.env.REACT_APP_DEEPIDV_API_KEY;

/**
 * Creates a new deepidv KYC verification session for an applicant.
 * Uses process.env.REACT_APP_DEEPIDV_API_KEY for authorization.
 */
export const createVerificationSession = async (applicantData = {}) => {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (API_KEY) {
    headers['Authorization'] = `Bearer ${API_KEY}`;
  }

  const response = await fetch(`${API_BASE_URL}/v1/sessions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email: applicantData.email,
      phone: applicantData.phone,
      first_name: applicantData.firstName,
      last_name: applicantData.lastName,
      workflow_id: applicantData.workflowId,
      external_id: applicantData.externalId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `deepidv API error (${response.status})`);
  }

  return await response.json();
};

/**
 * Checks the status of a deepidv verification session by ID.
 */
export const checkVerificationStatus = async (sessionId) => {
  const headers = {};

  if (API_KEY) {
    headers['Authorization'] = `Bearer ${API_KEY}`;
  }

  const response = await fetch(`${API_BASE_URL}/v1/sessions/${sessionId}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `deepidv status check error (${response.status})`);
  }

  return await response.json();
};
