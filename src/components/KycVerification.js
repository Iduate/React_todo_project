import React, { Component } from 'react';
import { createKycSession, getKycSessionStatus } from '../services/deepidvService';

export default class KycVerification extends Component {
  state = {
    email: '',
    phone: '',
    sessionId: '',
    status: 'UNVERIFIED',
    verificationUrl: '',
    loading: false,
    error: null
  };

  handleInputChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  handleStartVerification = async (e) => {
    e.preventDefault();
    this.setState({ loading: true, error: null });

    try {
      const session = await createKycSession({
        email: this.state.email,
        phone: this.state.phone
      });

      const newStatus = session.status || 'PENDING';
      this.setState({
        sessionId: session.id || '',
        status: newStatus,
        verificationUrl: session.url || session.verification_url || '',
        loading: false
      });

      if (this.props.onStatusChange) {
        this.props.onStatusChange(newStatus, session);
      }
    } catch (err) {
      this.setState({
        error: err.message || 'failed to create deepidv verification session',
        loading: false
      });
    }
  };

  handleCheckStatus = async () => {
    if (!this.state.sessionId) return;
    this.setState({ loading: true, error: null });

    try {
      const session = await getKycSessionStatus(this.state.sessionId);
      const newStatus = session.status || this.state.status;

      this.setState({
        status: newStatus,
        loading: false
      });

      if (this.props.onStatusChange) {
        this.props.onStatusChange(newStatus, session);
      }
    } catch (err) {
      this.setState({
        error: err.message || 'failed to check deepidv verification status',
        loading: false
      });
    }
  };

  renderStatusBadge() {
    const { status } = this.state;
    let badgeClass = 'badge bg-secondary';
    if (status === 'VERIFIED') badgeClass = 'badge bg-success';
    else if (status === 'PENDING') badgeClass = 'badge bg-warning text-dark';
    else if (status === 'REJECTED') badgeClass = 'badge bg-danger';

    return <span className={badgeClass}>{status}</span>;
  }

  render() {
    const { email, phone, sessionId, status, verificationUrl, loading, error } = this.state;

    return (
      <div className="card card-body mb-4 border-info">
        <h4 className="card-title text-center text-primary mb-3">
          deepidv KYC verification
        </h4>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <span>Verification status:</span>
          {this.renderStatusBadge()}
        </div>

        {error && <div className="alert alert-danger py-2">{error}</div>}

        {status === 'UNVERIFIED' && (
          <form onSubmit={this.handleStartVerification}>
            <div className="mb-2">
              <label className="form-label small">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-control form-control-sm"
                placeholder="Enter applicant email"
                value={email}
                onChange={this.handleInputChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label small">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-control form-control-sm"
                placeholder="Enter applicant phone"
                value={phone}
                onChange={this.handleInputChange}
              />
            </div>
            <button
              type="submit"
              className="btn btn-sm btn-info text-white w-100"
              disabled={loading}
            >
              {loading ? 'Starting deepidv verification...' : 'Start deepidv KYC verification'}
            </button>
          </form>
        )}

        {sessionId && (
          <div className="mt-2 text-center">
            <p className="small text-muted mb-1">
              deepidv session ID: <code>{sessionId}</code>
            </p>

            {verificationUrl && (
              <a
                href={verificationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-outline-primary my-2 d-inline-block"
              >
                Complete deepidv verification
              </a>
            )}

            <div>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary mt-1"
                onClick={this.handleCheckStatus}
                disabled={loading}
              >
                {loading ? 'Checking status...' : 'Refresh verification status'}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
}
