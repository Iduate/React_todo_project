/**
 * Service for deepidv KYC verification integration.
 * Uses environment variables for deepidv credentials without exposing secret keys in client code.
 */

const getApiUrl = () => {
  return process.env.REACT_APP_DEEPIDV_API_URL || 'https://api.deepidv.com';
};

const getWorkflowId = () => {
  return process.env.REACT_APP_DEEPIDV_WORKFLOW_ID || '';
};

/**
 * Creates a deepidv verification session.
 * @param {Object} applicantInfo Optional applicant details (e.g. email, externalId)
 * @returns {Promise<Object>} Session data returned from deepidv API
 */
export const createVerificationSession = async (applicantInfo = {}) => {
  const baseUrl = getApiUrl();
  const workflowId = getWorkflowId();

  const payload = {
    email: applicantInfo.email || undefined,
    phone: applicantInfo.phone || undefined,
    external_id: applicantInfo.externalId || `user_${Date.now()}`,
    ...(workflowId ? { workflow_id: workflowId } : {}),
  };

  const headers = {
    'Content-Type': 'application/json',
  };

  if (process.env.REACT_APP_DEEPIDV_CLIENT_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.REACT_APP_DEEPIDV_CLIENT_TOKEN}`;
  }

  const response = await fetch(`${baseUrl}/v1/sessions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `deepidv verification session creation failed: status ${response.status}`);
  }

  return await response.json();
};

/**
 * Fetches current session status from deepidv.
 * @param {string} sessionId The session ID
 * @returns {Promise<Object>} Session status object
 */
export const checkSessionStatus = async (sessionId) => {
  if (!sessionId) {
    throw new Error('Session ID is required to check status');
  }

  const baseUrl = getApiUrl();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (process.env.REACT_APP_DEEPIDV_CLIENT_TOKEN) {
    headers['Authorization'] = `Bearer ${process.env.REACT_APP_DEEPIDV_CLIENT_TOKEN}`;
  }

  const response = await fetch(`${baseUrl}/v1/sessions/${sessionId}`, {
    method: 'GET',
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to retrieve deepidv session status: status ${response.status}`);
  }

  return await response.json();
};

/**
 * Processes verification status callbacks and updates status state.
 * @param {Object} callbackData Session or webhook callback payload
 * @param {Function} onStatusChange Callback handler
 * @returns {string} Normalized status string
 */
export const processVerificationCallback = (callbackData, onStatusChange) => {
  if (!callbackData) return 'UNVERIFIED';

  const rawStatus = callbackData.status || callbackData.verification_status || 'UNVERIFIED';
  const status = String(rawStatus).toUpperCase();

  if (typeof onStatusChange === 'function') {
    onStatusChange({
      sessionId: callbackData.id || callbackData.sessionId,
      status,
      updatedAt: new Date().toISOString(),
    });
  }

  return status;
};
