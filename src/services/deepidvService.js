const DEEPIDV_API_URL = process.env.REACT_APP_DEEPIDV_API_URL || 'https://api.deepidv.com';

/**
 * Creates a new deepidv KYC verification session for user onboarding.
 * Credentials are retrieved securely from environment variables.
 *
 * @param {Object} applicant - Applicant details for deepidv session creation.
 * @param {string} [applicant.email] - Applicant email address.
 * @param {string} [applicant.phone] - Applicant phone number.
 * @param {string} [applicant.externalId] - External user reference ID.
 * @returns {Promise<Object>} Created deepidv session details.
 */
export async function createKycSession(applicant = {}) {
  const apiKey = process.env.REACT_APP_DEEPIDV_API_KEY;
  const workflowId = process.env.REACT_APP_DEEPIDV_WORKFLOW_ID;

  if (!apiKey) {
    throw new Error('deepidv API key is missing. Set REACT_APP_DEEPIDV_API_KEY in environment variables.');
  }

  const payload = {
    email: applicant.email,
    phone: applicant.phone,
    external_id: applicant.externalId,
    ...(workflowId ? { workflowId } : {})
  };

  const response = await fetch(`${DEEPIDV_API_URL}/v1/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `deepidv session creation failed with status ${response.status}`);
  }

  return response.json();
}

/**
 * Retrieves the current status of a deepidv verification session.
 *
 * @param {string} sessionId - The deepidv session ID.
 * @returns {Promise<Object>} Session status record.
 */
export async function getKycSessionStatus(sessionId) {
  const apiKey = process.env.REACT_APP_DEEPIDV_API_KEY;

  if (!apiKey) {
    throw new Error('deepidv API key is missing. Set REACT_APP_DEEPIDV_API_KEY in environment variables.');
  }

  if (!sessionId) {
    throw new Error('Session ID is required to fetch deepidv verification status.');
  }

  const response = await fetch(`${DEEPIDV_API_URL}/v1/sessions/${encodeURIComponent(sessionId)}`, {
    method: 'GET',
    headers: {
      'x-api-key': apiKey
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `Failed to fetch deepidv session status: ${response.status}`);
  }

  return response.json();
}
