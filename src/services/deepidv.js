export const getDeepIdvApiKey = () => {
  return process.env.REACT_APP_DEEPIDV_API_KEY || process.env.DEEPIDV_API_KEY || '';
};

export const createCheckoutVerificationSession = async (applicantData = {}) => {
  const apiKey = getDeepIdvApiKey();
  if (!apiKey) {
    throw new Error('deepidv API key is not configured');
  }

  const response = await fetch('https://api.deepidv.com/v1/sessions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      workflowId: applicantData.workflowId || 'checkout_verification',
      email: applicantData.email,
      phone: applicantData.phone,
      external_id: applicantData.externalId,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `deepidv verification failed with status ${response.status}`);
  }

  return await response.json();
};

export const verifyIdentityBeforeCheckout = async (applicantData = {}) => {
  const session = await createCheckoutVerificationSession(applicantData);
  const isVerified = session.status === 'VERIFIED' || session.verified === true;
  return {
    verified: isVerified,
    sessionId: session.id,
    session,
  };
};
