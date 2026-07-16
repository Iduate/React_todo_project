import React, { Component } from 'react';

export default class deepidvVerification extends Component {
  state = {
    email: '',
    phone: '',
    workflowId: '',
    externalId: '',
    session: null,
    loading: false,
    error: '',
    success: false,
    statusCheckLoading: false,
    statusCheckResult: null,
    simulationMode: false,
  };

  componentDidMount() {
    // Check if deepidv API key is set
    const apiKey = process.env.REACT_APP_deepidv_api_key;
    if (!apiKey) {
      this.setState({ simulationMode: true });
    }
  }

  handleChange = (e) => {
    this.setState({
      [e.target.name]: e.target.value,
    });
  };

  handleStartVerification = async (e) => {
    e.preventDefault();
    const { email, phone, workflowId, externalId, simulationMode } = this.state;

    if (!email) {
      this.setState({ error: 'Applicant email is required.' });
      return;
    }

    this.setState({ loading: true, error: '', success: false, session: null, statusCheckResult: null });

    const apiKey = process.env.REACT_APP_deepidv_api_key;
    const apiUrl = process.env.REACT_APP_deepidv_api_url || 'https://api.deepidv.com';

    if (simulationMode || !apiKey) {
      // Simulate session creation
      setTimeout(() => {
        const mockSession = {
          id: 'sess_' + Math.random().toString(36).substr(2, 9),
          applicantEmail: email,
          applicantPhone: phone || undefined,
          externalId: externalId || 'ext_' + Math.random().toString(36).substr(2, 9),
          workflowId: workflowId || 'default-workflow',
          status: 'PENDING',
          verificationUrl: 'https://verify.deepidv.com/start/mock-session-url',
          createdAt: new Date().toISOString(),
        };
        this.setState({
          loading: false,
          success: true,
          session: mockSession,
          statusCheckResult: 'PENDING',
        });
      }, 1000);
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/v1/sessions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'x-api-key': apiKey,
        },
        body: JSON.stringify({
          applicantEmail: email,
          applicantPhone: phone || undefined,
          externalId: externalId || undefined,
          workflowId: workflowId || undefined,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to create session (status ${response.status})`);
      }

      const session = await response.json();
      this.setState({
        loading: false,
        success: true,
        session,
        statusCheckResult: session.status || 'PENDING',
      });
    } catch (err) {
      this.setState({
        loading: false,
        error: err.message || 'An unexpected error occurred during deepidv session creation.',
      });
    }
  };

  handleCheckStatus = async () => {
    const { session, simulationMode } = this.state;
    if (!session || !session.id) return;

    this.setState({ statusCheckLoading: true, error: '' });

    const apiKey = process.env.REACT_APP_deepidv_api_key;
    const apiUrl = process.env.REACT_APP_deepidv_api_url || 'https://api.deepidv.com';

    if (simulationMode || !apiKey) {
      // Simulate fetching session status (transition from PENDING to VERIFIED)
      setTimeout(() => {
        const nextStatus = this.state.statusCheckResult === 'PENDING' ? 'VERIFIED' : this.state.statusCheckResult;
        this.setState({
          statusCheckLoading: false,
          statusCheckResult: nextStatus,
          session: {
            ...session,
            status: nextStatus,
          },
        });
      }, 1000);
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/v1/sessions/${session.id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'x-api-key': apiKey,
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch session status (status ${response.status})`);
      }

      const sessionDetail = await response.json();
      this.setState({
        statusCheckLoading: false,
        statusCheckResult: sessionDetail.status,
        session: sessionDetail,
      });
    } catch (err) {
      this.setState({
        statusCheckLoading: false,
        error: err.message || 'An error occurred while checking session status.',
      });
    }
  };

  handleSimulateApplicantVerification = () => {
    const { session } = this.state;
    if (!session) return;

    // Toggle simulated status between VERIFIED and REJECTED
    const nextStatus = this.state.statusCheckResult === 'VERIFIED' ? 'REJECTED' : 'VERIFIED';
    this.setState({
      statusCheckResult: nextStatus,
      session: {
        ...session,
        status: nextStatus,
      },
    });
  };

  render() {
    const {
      email,
      phone,
      workflowId,
      externalId,
      session,
      loading,
      error,
      success,
      statusCheckLoading,
      statusCheckResult,
      simulationMode,
    } = this.state;

    return (
      <div className="card card-body my-4 border-info">
        <h4 className="text-capitalize text-center text-info mb-3">
          deepidv KYC Onboarding
        </h4>

        {simulationMode && (
          <div className="alert alert-warning py-2 small" role="alert">
            Running in <strong>simulation mode</strong>. (Set <code>REACT_APP_deepidv_api_key</code> to connect to live API)
          </div>
        )}

        {error && (
          <div className="alert alert-danger py-2 small" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={this.handleStartVerification}>
          <div className="form-group mb-3">
            <label htmlFor="deepidv-email" className="form-label small fw-bold">Applicant Email *</label>
            <input
              id="deepidv-email"
              type="email"
              name="email"
              className="form-control form-control-sm"
              placeholder="applicant@example.com"
              value={email}
              onChange={this.handleChange}
              required
            />
          </div>

          <div className="form-group mb-3">
            <label htmlFor="deepidv-phone" className="form-label small fw-bold">Applicant Phone (Optional)</label>
            <input
              id="deepidv-phone"
              type="tel"
              name="phone"
              className="form-control form-control-sm"
              placeholder="+15555555555"
              value={phone}
              onChange={this.handleChange}
            />
          </div>

          <div className="form-group mb-3">
            <label htmlFor="deepidv-workflow" className="form-label small fw-bold">Workflow ID (Optional)</label>
            <input
              id="deepidv-workflow"
              type="text"
              name="workflowId"
              className="form-control form-control-sm"
              placeholder="e.g., standard-kyc-workflow"
              value={workflowId}
              onChange={this.handleChange}
            />
          </div>

          <div className="form-group mb-3">
            <label htmlFor="deepidv-external" className="form-label small fw-bold">External ID (Optional)</label>
            <input
              id="deepidv-external"
              type="text"
              name="externalId"
              className="form-control form-control-sm"
              placeholder="e.g., usr_123456"
              value={externalId}
              onChange={this.handleChange}
            />
          </div>

          <button
            type="submit"
            className="btn btn-sm btn-info btn-block w-100 text-white fw-bold mb-3"
            disabled={loading}
          >
            {loading ? 'Starting deepidv verification...' : 'Start deepidv Verification'}
          </button>
        </form>

        {success && session && (
          <div className="mt-3 p-3 bg-light border rounded">
            <h6 className="text-success fw-bold">✓ Verification Session Created</h6>
            <div className="small mb-2">
              <strong>Session ID:</strong> <code>{session.id}</code>
            </div>
            {session.verificationUrl && (
              <div className="mb-3">
                <strong>Verification Link:</strong>{' '}
                <a
                  href={session.verificationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-decoration-underline"
                >
                  {session.verificationUrl}
                </a>
              </div>
            )}
            <div className="mb-3">
              <strong>Current Status:</strong>{' '}
              <span
                className={`badge ${
                  statusCheckResult === 'VERIFIED'
                    ? 'bg-success'
                    : statusCheckResult === 'REJECTED'
                    ? 'bg-danger'
                    : 'bg-warning text-dark'
                }`}
              >
                {statusCheckResult}
              </span>
            </div>

            <div className="d-flex gap-2">
              <button
                type="button"
                onClick={this.handleCheckStatus}
                className="btn btn-xs btn-outline-secondary"
                disabled={statusCheckLoading}
              >
                {statusCheckLoading ? 'Checking...' : 'Refresh Status'}
              </button>

              {simulationMode && (
                <button
                  type="button"
                  onClick={this.handleSimulateApplicantVerification}
                  className="btn btn-xs btn-outline-warning text-dark"
                >
                  Simulate Verification Toggle
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
}
