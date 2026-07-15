import React, { Component } from 'react';

export default class KycVerification extends Component {
  state = {
    // Config via environment variables or manual fallback
    apiKey: process.env.REACT_APP_DEEPIDV_API_KEY || '',
    baseUrl: process.env.REACT_APP_DEEPIDV_BASE_URL || 'https://api.deepidv.com',
    workflowId: process.env.REACT_APP_DEEPIDV_WORKFLOW_ID || '',

    // User / Applicant Input
    email: '',
    phone: '',
    externalId: '',

    // UI State
    mode: (process.env.REACT_APP_DEEPIDV_API_KEY) ? 'api' : 'simulation',
    loading: false,
    error: null,
    successMessage: '',

    // Session State
    sessionId: '',
    sessionStatus: 'NOT_STARTED', // NOT_STARTED, PENDING, VERIFYING, VERIFIED, REJECTED
    verificationUrl: '',

    // Simulation Control
    simulatedOutcome: 'VERIFIED', // VERIFIED or REJECTED
  };

  componentDidMount() {
    // Look for persisted session status in localStorage
    const savedSessionId = localStorage.getItem('deepidv_session_id');
    const savedStatus = localStorage.getItem('deepidv_session_status');
    const savedUrl = localStorage.getItem('deepidv_verification_url');
    const savedMode = localStorage.getItem('deepidv_mode');

    if (savedStatus) {
      this.setState({
        sessionId: savedSessionId || '',
        sessionStatus: savedStatus,
        verificationUrl: savedUrl || '',
        mode: savedMode || (process.env.REACT_APP_DEEPIDV_API_KEY ? 'api' : 'simulation')
      }, () => {
        // Notify parent of existing status
        if (this.props.onStatusChange) {
          this.props.onStatusChange(savedStatus);
        }
        // If pending or verifying, start auto-polling / state checking
        if (savedStatus === 'PENDING' || savedStatus === 'VERIFYING') {
          this.startPolling();
        }
      });
    }
  }

  componentWillUnmount() {
    this.stopPolling();
  }

  pollingInterval = null;

  startPolling = () => {
    this.stopPolling();
    this.pollingInterval = setInterval(() => {
      this.checkStatus();
    }, 5000);
  };

  stopPolling = () => {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
  };

  handleInputChange = (e) => {
    this.setState({
      [e.target.name]: e.target.value,
    });
  };

  toggleMode = (selectedMode) => {
    this.setState({
      mode: selectedMode,
      error: null,
      successMessage: '',
    });
  };

  // Create deepidv Verification Session
  handleInitiate = async (e) => {
    e.preventDefault();
    const { email, phone, externalId, workflowId, mode, apiKey, baseUrl, simulatedOutcome } = this.state;

    if (!email) {
      this.setState({ error: 'Email is required to initiate onboarding.' });
      return;
    }

    this.setState({ loading: true, error: null, successMessage: '' });

    if (mode === 'simulation') {
      // Simulation Mode Flow
      setTimeout(() => {
        const mockSessionId = 'mock_session_' + Math.random().toString(36).substring(2, 9);
        const mockUrl = `https://verify.deepidv.com/start/${mockSessionId}`;
        const initialStatus = 'PENDING';

        this.setState({
          loading: false,
          sessionId: mockSessionId,
          sessionStatus: initialStatus,
          verificationUrl: mockUrl,
          successMessage: 'Simulation session initiated successfully! Follow the verification link below.'
        }, () => {
          this.saveSessionState();
          if (this.props.onStatusChange) {
            this.props.onStatusChange(initialStatus);
          }
          this.startPolling();
        });
      }, 1000);
    } else {
      // Live deepidv API Integration Flow
      try {
        if (!apiKey) {
          throw new Error('deepidv API key is missing. Please set REACT_APP_DEEPIDV_API_KEY environment variable.');
        }

        const payload = {
          email,
          phone: phone || undefined,
          externalId: externalId || undefined,
        };

        if (workflowId) {
          payload.workflowId = workflowId;
        }

        const response = await fetch(`${baseUrl}/v1/sessions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.message || `API error: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        // Use fields from standard deepidv session response
        const sessionId = data.id;
        const initialStatus = data.status || 'PENDING';
        const verificationUrl = data.url || `https://verify.deepidv.com/start/${sessionId}`;

        this.setState({
          loading: false,
          sessionId,
          sessionStatus: initialStatus,
          verificationUrl,
          successMessage: 'deepidv verification session created successfully!'
        }, () => {
          this.saveSessionState();
          if (this.props.onStatusChange) {
            this.props.onStatusChange(initialStatus);
          }
          this.startPolling();
        });

      } catch (err) {
        this.setState({
          loading: false,
          error: err.message || 'An error occurred while creating deepidv session.'
        });
      }
    }
  };

  // Check verification status from deepidv
  checkStatus = async () => {
    const { mode, sessionId, sessionStatus, simulatedOutcome, apiKey, baseUrl } = this.state;

    if (!sessionId) return;

    if (mode === 'simulation') {
      // Simulate status updates over time
      if (sessionStatus === 'PENDING') {
        const nextStatus = 'VERIFYING';
        this.setState({ sessionStatus: nextStatus }, () => {
          this.saveSessionState();
          if (this.props.onStatusChange) this.props.onStatusChange(nextStatus);
        });
      } else if (sessionStatus === 'VERIFYING') {
        const nextStatus = simulatedOutcome; // VERIFIED or REJECTED
        this.setState({ sessionStatus: nextStatus }, () => {
          this.saveSessionState();
          if (this.props.onStatusChange) this.props.onStatusChange(nextStatus);
          this.stopPolling();
        });
      }
    } else {
      // Live deepidv API call to fetch session details
      try {
        const response = await fetch(`${baseUrl}/v1/sessions/${sessionId}`, {
          method: 'GET',
          headers: {
            'x-api-key': apiKey,
            'Authorization': `Bearer ${apiKey}`
          },
        });

        if (response.ok) {
          const data = await response.json();
          const currentStatus = data.status;

          if (currentStatus !== sessionStatus) {
            this.setState({ sessionStatus: currentStatus }, () => {
              this.saveSessionState();
              if (this.props.onStatusChange) this.props.onStatusChange(currentStatus);

              if (currentStatus === 'VERIFIED' || currentStatus === 'REJECTED') {
                this.stopPolling();
              }
            });
          }
        }
      } catch (err) {
        console.error('Error checking deepidv session status:', err);
      }
    }
  };

  saveSessionState = () => {
    const { sessionId, sessionStatus, verificationUrl, mode } = this.state;
    localStorage.setItem('deepidv_session_id', sessionId);
    localStorage.setItem('deepidv_session_status', sessionStatus);
    localStorage.setItem('deepidv_verification_url', verificationUrl);
    localStorage.setItem('deepidv_mode', mode);
  };

  resetVerification = () => {
    this.stopPolling();
    localStorage.removeItem('deepidv_session_id');
    localStorage.removeItem('deepidv_session_status');
    localStorage.removeItem('deepidv_verification_url');
    localStorage.removeItem('deepidv_mode');

    const initialMode = process.env.REACT_APP_DEEPIDV_API_KEY ? 'api' : 'simulation';
    this.setState({
      email: '',
      phone: '',
      externalId: '',
      sessionId: '',
      sessionStatus: 'NOT_STARTED',
      verificationUrl: '',
      error: null,
      successMessage: '',
      mode: initialMode
    }, () => {
      if (this.props.onStatusChange) {
        this.props.onStatusChange('NOT_STARTED');
      }
    });
  };

  getStatusBadgeClass = (status) => {
    switch (status) {
      case 'VERIFIED':
        return 'bg-success text-white';
      case 'REJECTED':
        return 'bg-danger text-white';
      case 'PENDING':
        return 'bg-warning text-dark';
      case 'VERIFYING':
        return 'bg-info text-white';
      default:
        return 'bg-secondary text-white';
    }
  };

  getStatusIcon = (status) => {
    switch (status) {
      case 'VERIFIED':
        return 'fa-check-circle';
      case 'REJECTED':
        return 'fa-times-circle';
      case 'PENDING':
        return 'fa-hourglass-half';
      case 'VERIFYING':
        return 'fa-spinner fa-spin';
      default:
        return 'fa-user-shield';
    }
  };

  render() {
    const {
      email,
      phone,
      externalId,
      mode,
      loading,
      error,
      successMessage,
      sessionId,
      sessionStatus,
      verificationUrl,
      simulatedOutcome,
      apiKey
    } = this.state;

    return (
      <div className="card shadow-sm border-0 my-4">
        <div className="card-header bg-primary text-white py-3">
          <h4 className="card-title mb-0 d-flex align-items-center">
            <i className="fas fa-id-card me-2"></i> Identity Verification (KYC)
          </h4>
        </div>

        <div className="card-body">
          {/* Mode Selector */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <span className="text-muted fw-bold small uppercase">Integration Mode:</span>
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className={`btn ${mode === 'simulation' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => this.toggleMode('simulation')}
              >
                <i className="fas fa-vial me-1"></i> Simulation Mode
              </button>
              <button
                type="button"
                className={`btn ${mode === 'api' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => this.toggleMode('api')}
              >
                <i className="fas fa-network-wired me-1"></i> Live API
              </button>
            </div>
          </div>

          {/* Mode alerts/notices */}
          {mode === 'api' && !apiKey && (
            <div className="alert alert-warning small">
              <i className="fas fa-exclamation-triangle me-1"></i> No local deepidv API key found in the environment. Set <code>REACT_APP_DEEPIDV_API_KEY</code> in your environment variables to enable live integration.
            </div>
          )}

          {mode === 'simulation' && sessionStatus === 'NOT_STARTED' && (
            <div className="alert alert-info small">
              <i className="fas fa-info-circle me-1"></i> <strong>Simulation Mode Active:</strong> You can test the complete deepidv onboarding lifecycle (including status updates and user flows) without requiring active deepidv API credentials.
            </div>
          )}

          {/* Verification Status Display */}
          {sessionStatus !== 'NOT_STARTED' && (
            <div className="p-3 mb-4 rounded border bg-light">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="fw-bold">Verification Status:</span>
                <span className={`badge px-3 py-2 rounded-pill ${this.getStatusBadgeClass(sessionStatus)}`}>
                  <i className={`fas ${this.getStatusIcon(sessionStatus)} me-1`}></i>
                  {sessionStatus}
                </span>
              </div>

              {sessionId && (
                <div className="small text-muted mb-3">
                  <strong>Session ID:</strong> <code>{sessionId}</code>
                </div>
              )}

              {/* Progress Tracker */}
              <div className="row g-1 text-center my-3 small text-uppercase fw-bold text-muted">
                <div className="col border-end">
                  <div className={sessionStatus !== 'NOT_STARTED' ? 'text-primary' : ''}>1. Initiated</div>
                </div>
                <div className="col border-end">
                  <div className={(sessionStatus === 'PENDING' || sessionStatus === 'VERIFYING' || sessionStatus === 'VERIFIED' || sessionStatus === 'REJECTED') ? 'text-primary' : ''}>2. Pending Review</div>
                </div>
                <div className="col">
                  <div className={sessionStatus === 'VERIFIED' ? 'text-success' : sessionStatus === 'REJECTED' ? 'text-danger' : ''}>3. Outcome</div>
                </div>
              </div>

              {/* Link to external deepidv verification flow */}
              {verificationUrl && (sessionStatus === 'PENDING' || sessionStatus === 'VERIFYING') && (
                <div className="text-center my-4">
                  <p className="small mb-2 text-secondary">Please complete your identity check using the secure verification portal:</p>
                  <a
                    href={verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-success px-4"
                    onClick={() => {
                      if (sessionStatus === 'PENDING') {
                        this.setState({ sessionStatus: 'VERIFYING' }, () => {
                          this.saveSessionState();
                          if (this.props.onStatusChange) this.props.onStatusChange('VERIFYING');
                        });
                      }
                    }}
                  >
                    <i className="fas fa-external-link-alt me-1"></i> Start deepidv Verification Portal
                  </a>
                  <div className="mt-2 small text-muted">
                    <em>This link will open a secure deepidv-hosted identity verification session.</em>
                  </div>
                </div>
              )}

              {/* Simulation Controller */}
              {mode === 'simulation' && (sessionStatus === 'PENDING' || sessionStatus === 'VERIFYING') && (
                <div className="bg-white p-3 rounded border mt-3">
                  <label className="form-label small fw-bold">Select Simulated Outcome:</label>
                  <div className="d-flex gap-3 align-items-center">
                    <div className="form-check form-check-inline">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="simulatedOutcome"
                        id="outcomeVerify"
                        value="VERIFIED"
                        checked={simulatedOutcome === 'VERIFIED'}
                        onChange={this.handleInputChange}
                      />
                      <label className="form-check-label text-success" htmlFor="outcomeVerify">
                        <i className="fas fa-check-circle me-1"></i> Verify
                      </label>
                    </div>
                    <div className="form-check form-check-inline">
                      <input
                        className="form-check-input"
                        type="radio"
                        name="simulatedOutcome"
                        id="outcomeReject"
                        value="REJECTED"
                        checked={simulatedOutcome === 'REJECTED'}
                        onChange={this.handleInputChange}
                      />
                      <label className="form-check-label text-danger" htmlFor="outcomeReject">
                        <i className="fas fa-times-circle me-1"></i> Reject
                      </label>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline-secondary btn-sm ms-auto"
                      onClick={this.checkStatus}
                    >
                      <i className="fas fa-sync-alt me-1"></i> Step Simulation
                    </button>
                  </div>
                  <div className="form-text small mt-1">
                    Click <strong>Step Simulation</strong> to advance state (Pending &rarr; Verifying &rarr; Selected Outcome).
                  </div>
                </div>
              )}

              {/* Manual Refresh & Restart */}
              <div className="d-flex gap-2 justify-content-end mt-3">
                {(sessionStatus === 'PENDING' || sessionStatus === 'VERIFYING') && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={this.checkStatus}
                  >
                    <i className="fas fa-sync-alt me-1"></i> Check Status Now
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={this.resetVerification}
                >
                  <i className="fas fa-undo me-1"></i> Reset &amp; Restart Onboarding
                </button>
              </div>
            </div>
          )}

          {/* Form to Initiate Verification */}
          {sessionStatus === 'NOT_STARTED' && (
            <form onSubmit={this.handleInitiate}>
              <h5 className="mb-3 text-secondary border-bottom pb-2">Applicant Details</h5>

              <div className="mb-3">
                <label className="form-label" htmlFor="email">
                  Email Address <span className="text-danger">*</span>
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <i className="fas fa-envelope text-secondary"></i>
                  </span>
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    value={email}
                    onChange={this.handleInputChange}
                    placeholder="applicant@example.com"
                    required
                  />
                </div>
                <div className="form-text">We will send verification updates to this email address.</div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="phone">
                  Phone Number (Optional)
                </label>
                <div className="input-group">
                  <span className="input-group-text bg-light">
                    <i className="fas fa-phone text-secondary"></i>
                  </span>
                  <input
                    type="tel"
                    className="form-control"
                    id="phone"
                    name="phone"
                    value={phone}
                    onChange={this.handleInputChange}
                    placeholder="+1 (555) 019-2834"
                  />
                </div>
                <div className="form-text">SMS invite will be sent to this number.</div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label" htmlFor="externalId">
                    External ID (Optional)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="externalId"
                    name="externalId"
                    value={externalId}
                    onChange={this.handleInputChange}
                    placeholder="e.g. user_9925838"
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label" htmlFor="workflowId">
                    Workflow ID (Optional)
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="workflowId"
                    name="workflowId"
                    value={this.state.workflowId}
                    onChange={this.handleInputChange}
                    placeholder="deepidv Workflow ID"
                  />
                </div>
              </div>

              {/* Status and Error messages */}
              {error && (
                <div className="alert alert-danger" role="alert">
                  <i className="fas fa-exclamation-circle me-1"></i> {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 mt-2 fw-bold"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin me-1"></i> Creating deepidv Verification Session...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-check me-1"></i> Initiate Verification
                  </>
                )}
              </button>
            </form>
          )}

          {successMessage && (
            <div className="alert alert-success mt-3 small" role="alert">
              <i className="fas fa-check-circle me-1"></i> {successMessage}
            </div>
          )}
        </div>

        {/* Security / Consent footer */}
        <div className="card-footer bg-light py-3 small text-muted">
          <div className="d-flex align-items-start">
            <i className="fas fa-shield-alt text-primary mt-1 me-2" style={{ fontSize: '1.25rem' }}></i>
            <div>
              <strong>Secure Identity Assurance:</strong> By initiating this process, you consent to secure biometric identity verification, AML checks, and sanctions screening managed by deepidv. Biometric credentials, document face images, and selfies are encrypted in transit and at rest, and are strictly handled according to authorized compliance retention rules.
            </div>
          </div>
        </div>
      </div>
    );
  }
}
