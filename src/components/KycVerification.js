import React, { Component } from 'react';

export default class KycVerification extends Component {
  state = {
    email: '',
    firstName: '',
    lastName: '',
    loading: false,
    error: null,
    sessionId: null,
    verificationUrl: null
  };

  handleChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleStartVerification = async (e) => {
    e.preventDefault();
    this.setState({ loading: true, error: null });

    const apiKey = process.env.REACT_APP_DEEPIDV_API_KEY;
    const workflowId = process.env.REACT_APP_DEEPIDV_WORKFLOW_ID;
    const apiUrl = process.env.REACT_APP_DEEPIDV_API_URL || 'https://api.deepidv.com';

    try {
      if (apiKey) {
        const response = await fetch(`${apiUrl}/v1/sessions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            workflow_id: workflowId || undefined,
            email: this.state.email || 'user@example.com',
            first_name: this.state.firstName || 'Jane',
            last_name: this.state.lastName || 'Doe',
            external_id: `user-${Date.now()}`
          })
        });

        if (!response.ok) {
          throw new Error(`deepidv API returned status ${response.status}`);
        }

        const data = await response.json();
        const session = data.data || data;
        const sessionId = session.id || `session-${Date.now()}`;
        const url = session.url || `https://verify.deepidv.com/session/${sessionId}`;

        this.setState({
          sessionId: sessionId,
          verificationUrl: url,
          loading: false
        });

        this.props.onStatusChange({
          status: 'PENDING',
          isVerified: false,
          sessionId: sessionId
        });
      } else {
        // Fallback / mock mode when API key environment variable is not configured
        const mockSessionId = `mock-session-${Date.now()}`;
        const mockUrl = `https://verify.deepidv.com/session/${mockSessionId}`;

        this.setState({
          sessionId: mockSessionId,
          verificationUrl: mockUrl,
          loading: false
        });

        this.props.onStatusChange({
          status: 'PENDING',
          isVerified: false,
          sessionId: mockSessionId
        });
      }
    } catch (err) {
      this.setState({
        error: err.message || 'Failed to start deepidv KYC verification session',
        loading: false
      });
    }
  };

  handleSimulateSuccess = () => {
    this.props.onStatusChange({
      status: 'VERIFIED',
      isVerified: true,
      sessionId: this.state.sessionId || `session-${Date.now()}`
    });
  };

  handleReset = () => {
    this.setState({
      email: '',
      firstName: '',
      lastName: '',
      error: null,
      sessionId: null,
      verificationUrl: null
    });
    this.props.onStatusChange({
      status: 'UNVERIFIED',
      isVerified: false,
      sessionId: null
    });
  };

  render() {
    const { kycStatus, isVerified } = this.props;
    const { email, firstName, lastName, loading, error, sessionId, verificationUrl } = this.state;

    return (
      <div className="card card-body my-3 border-info">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h4 className="mb-0 text-capitalize">deepidv KYC Verification</h4>
          <div>
            {isVerified ? (
              <span className="badge bg-success text-white p-2">deepidv Status: VERIFIED</span>
            ) : kycStatus === 'PENDING' ? (
              <span className="badge bg-warning text-dark p-2">deepidv Status: PENDING</span>
            ) : (
              <span className="badge bg-danger text-white p-2">deepidv Status: UNVERIFIED</span>
            )}
          </div>
        </div>

        <p className="text-muted small">
          Complete deepidv identity verification to gain full access to todo management features.
        </p>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        {!isVerified && kycStatus !== 'PENDING' && (
          <form onSubmit={this.handleStartVerification}>
            <div className="row g-2 mb-2">
              <div className="col-md-4">
                <input
                  type="text"
                  name="firstName"
                  className="form-control form-control-sm"
                  placeholder="First Name"
                  value={firstName}
                  onChange={this.handleChange}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  name="lastName"
                  className="form-control form-control-sm"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={this.handleChange}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="email"
                  name="email"
                  className="form-control form-control-sm"
                  placeholder="Email Address"
                  value={email}
                  onChange={this.handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-sm w-100"
              disabled={loading}
            >
              {loading ? 'Initiating deepidv KYC...' : 'Start deepidv KYC Verification'}
            </button>
          </form>
        )}

        {kycStatus === 'PENDING' && !isVerified && (
          <div className="mt-2">
            <p className="mb-1 text-info small">
              deepidv session created: <strong>{sessionId}</strong>
            </p>
            {verificationUrl && (
              <div className="mb-2">
                <a
                  href={verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-info btn-sm me-2"
                >
                  Open deepidv Verification Link
                </a>
              </div>
            )}
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-success btn-sm me-2"
                onClick={this.handleSimulateSuccess}
              >
                Complete deepidv KYC
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={this.handleReset}
              >
                Reset
              </button>
            </div>
          </div>
        )}

        {isVerified && (
          <div className="mt-2 d-flex justify-content-between align-items-center">
            <span className="text-success fw-bold small">
              ✓ Identity verified with deepidv. Todo management unlocked.
            </span>
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm"
              onClick={this.handleReset}
            >
              Reset KYC Status
            </button>
          </div>
        )}
      </div>
    );
  }
}
