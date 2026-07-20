/**
 * DeepIDV Integration Utility
 *
 * Provides utility functions to interact with the deepidv public API.
 * Uses environment variables for credentials to avoid hardcoding secrets.
 *
 * To configure, set the following environment variables in your environment or .env file:
 * - REACT_APP_DEEPIDV_API_KEY: Your deepidv API authorization token.
 * - REACT_APP_DEEPIDV_API_URL: Custom API URL (defaults to https://api.deepidv.com).
 * - REACT_APP_DEEPIDV_WORKFLOW_ID: Optional workflow ID for custom verification flows.
 */

/**
 * DeepIDV Integration Utility
 *
 * Provides utility functions to interact with the deepidv public API.
 * Uses environment variables for credentials to avoid hardcoding secrets.
 *
 * To configure, set the following environment variables in your environment or .env file:
 * - REACT_APP_DEEPIDV_API_KEY: Your deepidv API authorization token.
 * - REACT_APP_DEEPIDV_API_URL: Custom API URL (defaults to https://api.deepidv.com).
 * - REACT_APP_DEEPIDV_WORKFLOW_ID: Optional workflow ID for custom verification flows.
 */

// Retrieve environment variables dynamically inside functions to support dynamic configurations and easier testing
const getApiKey = () => process.env.REACT_APP_DEEPIDV_API_KEY;
const getApiUrl = () => process.env.REACT_APP_DEEPIDV_API_URL || 'https://api.deepidv.com';
const getWorkflowId = () => process.env.REACT_APP_DEEPIDV_WORKFLOW_ID;

/**
 * Checks if the deepidv API is fully configured via environment variables.
 * @returns {boolean}
 */
export const isDeepidvConfigured = () => {
  const apiKey = getApiKey();
  return typeof apiKey === 'string' && apiKey.trim().length > 0;
};

/**
 * Creates an IDV (Identity Verification) session for an applicant.
 * Implements the POST /v1/sessions API.
 *
 * If credentials are not configured, runs in simulation/sandbox mode.
 *
 * @param {Object} applicant - Applicant details
 * @param {string} applicant.firstName - First name of the applicant
 * @param {string} applicant.lastName - Last name of the applicant
 * @param {string} applicant.email - Email of the applicant
 * @param {string} applicant.phone - Phone number of the applicant
 * @returns {Promise<Object>} The session details or a simulated session
 */
export const createDeepidvSession = async (applicant) => {
  if (!isDeepidvConfigured()) {
    console.warn(
      'deepidv: API key is not configured. Running in simulation mode. ' +
      'Please configure REACT_APP_DEEPIDV_API_KEY to use the live integration.'
    );
    // Simulate API latency
    await new Promise((resolve) => setTimeout(resolve, 1500));

    return {
      success: true,
      simulated: true,
      session: {
        id: `sess_sim_${Math.random().toString(36).substr(2, 9)}`,
        status: 'PENDING',
        verification_url: 'https://demo.deepidv.com/verify/simulated-flow',
        applicant: {
          first_name: applicant.firstName,
          last_name: applicant.lastName,
          email: applicant.email,
          phone_number: applicant.phone
        },
        created_at: new Date().toISOString()
      }
    };
  }

  try {
    const response = await fetch(`${getApiUrl()}/v1/sessions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getApiKey()}`
      },
      body: JSON.stringify({
        first_name: applicant.firstName,
        last_name: applicant.lastName,
        email: applicant.email,
        phone_number: applicant.phone,
        workflowId: getWorkflowId() || undefined
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      simulated: false,
      session: data
    };
  } catch (error) {
    console.error('deepidv: Failed to create session:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Performs a direct document and selfie verification check.
 * Implements the POST /v1/identity/verify API.
 *
 * Implements STRICT security requirements:
 * - NO biometric or image payloads are stored locally or persistently.
 * - Files are processed entirely in-memory and sent straight to the secure deepidv server.
 * - Credentials are load-on-demand from environment variables.
 *
 * If credentials are not configured, runs in simulation/sandbox mode.
 *
 * @param {File|Blob|string} documentImage - The identity document image
 * @param {File|Blob|string} selfieImage - The selfie portrait image
 * @returns {Promise<Object>} Verification results with confidence scores
 */
export const verifyIdentityDirect = async (documentImage, selfieImage) => {
  if (!isDeepidvConfigured()) {
    console.warn(
      'deepidv: API key is not configured. Running direct verification in simulation mode. ' +
      'Please configure REACT_APP_DEEPIDV_API_KEY to use the live integration.'
    );
    // Simulate API latency
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Simple deterministic simulation based on whether files are provided
    if (!documentImage || !selfieImage) {
      return {
        success: false,
        error: 'Missing required document or selfie image'
      };
    }

    return {
      success: true,
      simulated: true,
      result: {
        status: 'VERIFIED',
        confidenceScore: 0.96,
        documentScan: {
          faceDetected: true,
          confidence: 0.98,
          documentType: 'DRIVERS_LICENSE',
          structuredData: {
            firstName: 'JOHN',
            lastName: 'DOE',
            dateOfBirth: '1990-01-01',
            documentNumber: 'DL123456789'
          }
        },
        faceLiveness: {
          faceDetected: true,
          confidence: 0.99,
          livenessVerified: true
        },
        faceComparison: {
          isMatch: true,
          similarity: 0.95
        }
      }
    };
  }

  try {
    const formData = new FormData();
    formData.append('document', documentImage);
    formData.append('selfie', selfieImage);

    const response = await fetch(`${getApiUrl()}/v1/identity/verify`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${getApiKey()}`
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
      success: true,
      simulated: false,
      result: data
    };
  } catch (error) {
    console.error('deepidv: Failed direct verification:', error);
    return {
      success: false,
      error: error.message
    };
  }
};
