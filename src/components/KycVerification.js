import React, { Component } from 'react';
import {
  createVerificationSession,
  checkSessionStatus,
  processVerificationCallback,
} from '../services/deepidvService';

export default class KycVerification extends Component {
  state = {
    email: '',
    loading: false,
    error: null,
    sessionId: null,
  };

  handleEmailChange = (e) => {
    this.setState({ email: e.target.value });
  };

  handleStartVerification = async (e) => {
    if (e) e.preventDefault();
    this.setState({ loading: true, error: null });

    try {
      const session = await createVerificationSession({
        email: this.state.email,
      });

      const sessionId = session.id || session.sessionId;
      const status = session.status || 'PENDING';

      this.setState({
        sessionId,
        loading: false,
      });

      processVerificationCallback({ id: sessionId, status }, this.props.onStatusChange);

      if (session.verification_url || session.redirect_url) {
        window.open(session.verification_url || session.redirect_url, '_blank');
      }
    } catch (err) {
      this.setState({
        error: err.message || 'Failed to start deepidv verification',
        loading: false,
      });
    }
  };

  handleCheckStatus = async () => {
    if (!this.state.sessionId) return;
    this.setState({ loading: true, error: null });

    try {
      const sessionData = await checkSessionStatus(this.state.sessionId);
      this.setState({ loading: false });
      processVerificationCallback(sessionData, this.props.onStatusChange);
    } catch (err) {
      this.setState({
        error: err.message || 'Failed to refresh deepidv session status',
        loading: false,
      });
    }
  };

  renderStatusBadge() {
    const { kycStatus } = this.props;

    switch (kycStatus) {
      case 'VERIFIED':
        return <span className="badge bg-success text-white">deepidv verified</span>;
      case 'PENDING':
        return <span className="badge bg-warning text-dark">deepidv verification pending</span>;
      case 'REJECTED':
        return <span className="badge bg-danger text-white">deepidv verification rejected</span>;
      default:
        return <span className="badge bg-secondary text-white">deepidv unverified</span>;
    }
  }

  render() {
    const { kycStatus } = this.props;
    const { email, loading, error, sessionId } = this.state;

    return (
      <div className="card card-body my-3 border-info">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0 text-capitalize">deepidv KYC verification</h5>
          {this.renderStatusBadge()}
        </div>

        {error && (
          <div className="alert alert-danger py-2 text-center" role="alert">
            {error}
          </div>
        )}

        {kycStatus === 'VERIFIED' ? (
          <p className="text-success mb-0">
            Your identity has been successfully verified via deepidv. You have full access.
          </p>
        ) : (
          <div>
            <p className="text-muted small mb-2">
              Complete deepidv identity verification to unlock full application functionality.
            </p>
            <form onSubmit={this.handleStartVerification} className="row g-2">
              <div className="col-12 col-md-8">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter email for deepidv verification"
                  value={email}
                  onChange={this.handleEmailChange}
                  disabled={loading}
                />
              </div>
              <div className="col-12 col-md-4">
                <button
                  type="submit"
                  className="btn btn-outline-primary w-100"
                  disabled={loading}
                >
                  {loading ? 'Starting...' : 'Start deepidv KYC'}
                </button>
              </div>
            </form>

            {sessionId && (
              <div className="mt-2 d-flex align-items-center justify-content-between">
                <span className="small text-muted">Session ID: {sessionId}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-link text-decoration-none"
                  onClick={this.handleCheckStatus}
                  disabled={loading}
                >
                  Refresh status
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
}
