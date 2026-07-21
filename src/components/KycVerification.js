import React, { useState, useEffect } from 'react';

// Use environment variables for DeepIDV credentials. Never hardcode API keys, tokens, or secrets.
const DEEPIDV_API_KEY = process.env.REACT_APP_DEEPIDV_API_KEY || '';
const DEEPIDV_WORKFLOW_ID = process.env.REACT_APP_DEEPIDV_WORKFLOW_ID || '';

export default function KycVerification({ onVerificationSuccess, onBypass }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [consent, setConsent] = useState(false);

  const [status, setStatus] = useState('unverified'); // 'unverified', 'loading', 'active', 'submitted', 'verified', 'rejected', 'error'
  const [sessionId, setSessionId] = useState('');
  const [verificationUrl, setVerificationUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSandbox, setIsSandbox] = useState(!DEEPIDV_API_KEY);

  // Load state from localStorage on mount to preserve session
  useEffect(() => {
    const savedStatus = localStorage.getItem('deepidv_kyc_status');
    const savedSessionId = localStorage.getItem('deepidv_kyc_session_id');
    const savedUrl = localStorage.getItem('deepidv_kyc_url');

    if (savedStatus) {
      setStatus(savedStatus);
      if (savedStatus === 'verified' && onVerificationSuccess) {
        onVerificationSuccess();
      }
    }
    if (savedSessionId) {
      setSessionId(savedSessionId);
    }
    if (savedUrl) {
      setVerificationUrl(savedUrl);
    }
  }, [onVerificationSuccess]);

  // Save critical non-PII state to localStorage
  const updateStatus = (newStatus) => {
    setStatus(newStatus);
    localStorage.setItem('deepidv_kyc_status', newStatus);
    if (newStatus === 'verified' && onVerificationSuccess) {
      onVerificationSuccess();
    }
  };

  const handleStartVerification = async (e) => {
    e.preventDefault();
    if (!consent) {
      setErrorMsg('You must consent to the identity verification process to proceed.');
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    try {
      if (isSandbox) {
        // Simulate DeepIDV session creation
        const mockSessionId = 'test_sess_' + Math.random().toString(36).substring(2, 11);
        const mockUrl = 'https://verify.deepidv.com/' + mockSessionId + '?sandbox=true';

        setSessionId(mockSessionId);
        setVerificationUrl(mockUrl);
        localStorage.setItem('deepidv_kyc_session_id', mockSessionId);
        localStorage.setItem('deepidv_kyc_url', mockUrl);

        updateStatus('active');
      } else {
        // Real API call using environment variables
        const response = await fetch('https://api.deepidv.com/v1/sessions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${DEEPIDV_API_KEY}`,
            'x-api-key': DEEPIDV_API_KEY
          },
          body: JSON.stringify({
            firstName,
            lastName,
            email,
            phone,
            workflowId: DEEPIDV_WORKFLOW_ID || undefined,
            sendEmailInvite: false,
            sendPhoneInvite: false
          })
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || `Failed to create deepidv session: ${response.statusText}`);
        }

        const data = await response.json();
        const sessId = data.id || data.session_id;
        const url = data.session_url || data.verification_url || `https://verify.deepidv.com/${sessId}`;

        setSessionId(sessId);
        setVerificationUrl(url);
        localStorage.setItem('deepidv_kyc_session_id', sessId);
        localStorage.setItem('deepidv_kyc_url', url);

        updateStatus('active');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err.message || 'An unexpected error occurred during deepidv session initialization.');
    }
  };

  // Poll status from the deepidv API
  const handleCheckStatus = async () => {
    if (isSandbox) {
      // In sandbox mode, status is checked manually or simulated
      return;
    }

    try {
      const response = await fetch(`https://api.deepidv.com/v1/sessions/${sessionId}`, {
        headers: {
          'Authorization': `Bearer ${DEEPIDV_API_KEY}`,
          'x-api-key': DEEPIDV_API_KEY
        }
      });

      if (!response.ok) {
        throw new Error('Failed to retrieve session status');
      }

      const data = await response.json();
      const apiStatus = data.status; // PENDING, SUBMITTED, VERIFIED, REJECTED, VOIDED

      if (apiStatus === 'VERIFIED') {
        updateStatus('verified');
      } else if (apiStatus === 'REJECTED') {
        updateStatus('rejected');
      } else if (apiStatus === 'SUBMITTED') {
        updateStatus('submitted');
      } else if (apiStatus === 'PENDING') {
        updateStatus('active');
      }
    } catch (err) {
      setErrorMsg('Could not update status from deepidv. Please try again.');
    }
  };

  // Simulate completion for sandbox testing
  const handleSimulateStatus = (outcome) => {
    if (outcome === 'VERIFIED') {
      updateStatus('verified');
    } else {
      updateStatus('rejected');
    }
  };

  const handleReset = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setPhone('');
    setConsent(false);
    setErrorMsg('');
    setSessionId('');
    setVerificationUrl('');

    localStorage.removeItem('deepidv_kyc_status');
    localStorage.removeItem('deepidv_kyc_session_id');
    localStorage.removeItem('deepidv_kyc_url');

    setStatus('unverified');
  };

  if (status === 'verified') {
    return (
      <div className="card card-body text-center my-4 p-4 shadow-sm">
        <div className="text-success mb-3">
          <i className="fas fa-check-circle fa-4x"></i>
        </div>
        <h4 className="card-title text-success">Identity Verified</h4>
        <p className="card-text">
          Thank you! Your identity has been successfully verified via deepidv. You now have full access to the application.
        </p>
        <div className="mt-3">
          <button className="btn btn-success me-2" onClick={onBypass}>
            Continue to App
          </button>
          <button className="btn btn-outline-secondary" onClick={handleReset}>
            Reset KYC State
          </button>
        </div>
      </div>
    );
  }

  if (status === 'rejected') {
    return (
      <div className="card card-body text-center my-4 p-4 shadow-sm">
        <div className="text-danger mb-3">
          <i className="fas fa-times-circle fa-4x"></i>
        </div>
        <h4 className="card-title text-danger">Verification Failed</h4>
        <p className="card-text">
          Unfortunately, we were unable to verify your identity via deepidv. Please check your documents and try again.
        </p>
        <div className="mt-3">
          <button className="btn btn-primary" onClick={handleReset}>
            Retry Verification
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card card-body my-4 p-4 shadow-sm">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="card-title text-primary m-0">Identity Verification</h4>
        <span className={`badge ${isSandbox ? 'bg-warning text-dark' : 'bg-success text-white'}`}>
          {isSandbox ? 'deepidv Sandbox Mode' : 'deepidv Live Mode'}
        </span>
      </div>

      <p className="text-muted small">
        To securely access this application, please verify your identity using deepidv verification infrastructure. Your personal data is handled securely and encrypted in transit.
      </p>

      {errorMsg && (
        <div className="alert alert-danger py-2 small" role="alert">
          {errorMsg}
        </div>
      )}

      {status === 'unverified' && (
        <form onSubmit={handleStartVerification}>
          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label small font-weight-bold">First Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label small font-weight-bold">Last Name</label>
              <input
                type="text"
                className="form-control"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label small font-weight-bold">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small font-weight-bold">Phone Number</label>
            <input
              type="tel"
              className="form-control"
              placeholder="+1234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>

          <div className="form-check mb-4">
            <input
              type="checkbox"
              className="form-check-input"
              id="kycConsent"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
            />
            <label className="form-check-label small text-muted" htmlFor="kycConsent">
              I consent to deepidv processing my identification documents and face biometric verification data in accordance with the Privacy Policy.
            </label>
          </div>

          <button type="submit" className="btn btn-primary w-100">
            Start Verification Flow
          </button>
        </form>
      )}

      {status === 'loading' && (
        <div className="text-center py-4">
          <div className="spinner-border text-primary mb-3" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted">Initializing deepidv verification session...</p>
        </div>
      )}

      {(status === 'active' || status === 'submitted') && (
        <div>
          <div className="alert alert-info py-2 small mb-3">
            Verification session initiated. Please complete the flow in the secure iframe below.
          </div>

          {isSandbox ? (
            <div className="border rounded p-4 mb-3 bg-light text-center">
              <h5 className="text-warning">deepidv Simulation Sandbox</h5>
              <p className="small text-muted mb-4">
                This is a simulated identity verification iframe. In production, deepidv will load a secure web interface asking for user document scanning and face liveness matching.
              </p>
              <div className="d-flex justify-content-center gap-2">
                <button
                  type="button"
                  className="btn btn-success me-2"
                  onClick={() => handleSimulateStatus('VERIFIED')}
                >
                  Simulate Document Approved
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => handleSimulateStatus('REJECTED')}
                >
                  Simulate Document Rejected
                </button>
              </div>
            </div>
          ) : (
            <div className="mb-3" style={{ height: '450px', position: 'relative' }}>
              <iframe
                title="deepidv Identity Verification"
                src={verificationUrl}
                width="100%"
                height="100%"
                frameBorder="0"
                allow="camera; microphone"
                style={{ border: '1px solid #ddd', borderRadius: '4px' }}
              />
            </div>
          )}

          <div className="d-flex justify-content-between">
            <button type="button" className="btn btn-outline-secondary" onClick={handleReset}>
              Cancel Onboarding
            </button>
            {!isSandbox && (
              <button type="button" className="btn btn-primary" onClick={handleCheckStatus}>
                I Completed Verification
              </button>
            )}
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="text-center py-3">
          <button type="button" className="btn btn-primary" onClick={handleReset}>
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
