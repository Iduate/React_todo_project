import React, { Component } from 'react';
import { createVerificationSession, checkVerificationStatus } from '../services/deepidv';

export default class KycVerification extends Component {
  state = {
    email: '',
    sessionId: null,
    status: 'unverified', // 'unverified' | 'pending' | 'verified' | 'rejected'
    loading: false,
    error: null,
  };

  handleEmailChange = (e) => {
    this.setState({ email: e.target.value });
  };

  handleStartVerification = async (e) => {
    e.preventDefault();
    if (!this.state.email) {
      this.setState({ error: 'Please enter an email address for deepidv verification.' });
      return;
    }

    this.setState({ loading: true, error: null });

    try {
      const session = await createVerificationSession({
        email: this.state.email,
      });

      const newStatus = session.status || 'pending';
      this.setState({
        sessionId: session.id,
        status: newStatus,
        loading: false,
      });

      if (this.props.onStatusChange) {
        this.props.onStatusChange(newStatus, session);
      }
    } catch (err) {
      this.setState({
        error: err.message || 'Failed to initialize deepidv verification session.',
        loading: false,
      });
    }
  };

  handleCheckStatus = async () => {
    if (!this.state.sessionId) return;

    this.setState({ loading: true, error: null });

    try {
      const session = await checkVerificationStatus(this.state.sessionId);
      const newStatus = session.status || 'pending';

      this.setState({
        status: newStatus,
        loading: false,
      });

      if (this.props.onStatusChange) {
        this.props.onStatusChange(newStatus, session);
      }
    } catch (err) {
      this.setState({
        error: err.message || 'Failed to check deepidv status.',
        loading: false,
      });
    }
  };

  render() {
    const { status, loading, error, email, sessionId } = this.state;

    return (
      <div className="card card-body my-3 border-info">
        <h5 className="card-title text-center">deepidv KYC Verification</h5>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        {status === 'verified' ? (
          <div className="alert alert-success text-center mb-0">
            <strong>Verified!</strong> You have completed deepidv identity verification.
          </div>
        ) : (
          <div>
            <p className="text-muted small text-center mb-2">
              Status: <span className="badge bg-secondary text-uppercase">{status}</span>
            </p>

            {status === 'unverified' && (
              <form onSubmit={this.handleStartVerification}>
                <div className="input-group mb-2">
                  <input
                    type="email"
                    className="form-control"
                    placeholder="Enter email for KYC verification"
                    value={email}
                    onChange={this.handleEmailChange}
                    disabled={loading}
                    required
                  />
                  <button
                    type="submit"
                    className="btn btn-outline-primary"
                    disabled={loading}
                  >
                    {loading ? 'Starting...' : 'Verify Identity'}
                  </button>
                </div>
              </form>
            )}

            {sessionId && status !== 'verified' && (
              <div className="text-center mt-2">
                <button
                  type="button"
                  className="btn btn-sm btn-info text-white"
                  onClick={this.handleCheckStatus}
                  disabled={loading}
                >
                  {loading ? 'Checking...' : 'Check Verification Status'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}
