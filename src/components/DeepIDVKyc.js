import React, { Component } from 'react';

export default class DeepIDVKyc extends Component {
  constructor(props) {
    super(props);
    this.state = {
      kycStatus: localStorage.getItem('deepidv_kyc_status') || 'UNVERIFIED',
      loading: false,
      error: null,
      email: '',
      phone: ''
    };
  }

  updateStatus = (status) => {
    this.setState({ kycStatus: status });
    localStorage.setItem('deepidv_kyc_status', status);
    if (this.props.onStatusChange) {
      this.props.onStatusChange(status);
    }
  };

  handleInputChange = (e) => {
    this.setState({
      [e.target.name]: e.target.value
    });
  };

  // Simulates creating a verification session via POST /v1/sessions
  startVerification = async (e) => {
    e.preventDefault();
    this.setState({ loading: true, error: null });

    const apiKey = process.env.REACT_APP_DEEPIDV_API_KEY;
    const apiUrl = process.env.REACT_APP_DEEPIDV_API_URL || 'https://api.deepidv.com';

    try {
      // In a real application, we would call our backend, which handles deepidv integration
      // safely without exposing the API key to the client. Below is a secure placeholder
      // showing how the backend or client-safe flows interact with the deepidv API.
      console.log(`Initializing deepidv session via ${apiUrl}/v1/sessions...`);

      if (!apiKey) {
        console.warn('Warning: REACT_APP_DEEPIDV_API_KEY environment variable is not set. Using sandbox mode.');
      }

      // Simulate network request delay
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Successfully initiated session, status shifts to PENDING
      this.updateStatus('PENDING');
    } catch (err) {
      this.setState({ error: 'Failed to initialize deepidv verification session. Please try again.' });
    } finally {
      this.setState({ loading: false });
    }
  };

  // Simulates document and face matching via POST /v1/identity/verify
  simulateVerificationSuccess = async () => {
    this.setState({ loading: true, error: null });

    try {
      console.log('Sending secure mock payload to deepidv identity verification endpoint...');
      // Simulate API call processing time
      await new Promise((resolve) => setTimeout(resolve, 2000));

      this.updateStatus('VERIFIED');
    } catch (err) {
      this.setState({ error: 'Verification failed. Please ensure your document and selfie match.' });
    } finally {
      this.setState({ loading: false });
    }
  };

  simulateVerificationFailure = async () => {
    this.setState({ loading: true, error: null });

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      this.setState({ error: 'deepidv check failed: Document or face match could not be confirmed.' });
      this.updateStatus('UNVERIFIED');
    } finally {
      this.setState({ loading: false });
    }
  };

  resetVerification = () => {
    this.updateStatus('UNVERIFIED');
    this.setState({ error: null, email: '', phone: '' });
  };

  render() {
    const { kycStatus, loading, error, email, phone } = this.state;

    return (
      <div className="card card-body my-4 shadow-sm border-primary">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="text-capitalize mb-0">
            Identity Verification
          </h4>
          <span className={`badge ${
            kycStatus === 'VERIFIED' ? 'bg-success' :
            kycStatus === 'PENDING' ? 'bg-warning text-dark' : 'bg-danger'
          }`}>
            {kycStatus === 'VERIFIED' ? 'deepidv Verified' : kycStatus}
          </span>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            {error}
          </div>
        )}

        {kycStatus === 'UNVERIFIED' && (
          <div>
            <p className="text-muted small">
              To secure our platform and comply with regulatory requirements, we use <strong>deepidv</strong> to verify user identity. Please provide your contact details to receive a verification invite.
            </p>
            <form onSubmit={this.startVerification}>
              <div className="mb-3">
                <label className="form-label small">Email Address</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  placeholder="name@example.com"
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
                  className="form-control"
                  placeholder="+1 (555) 123-4567"
                  value={phone}
                  onChange={this.handleInputChange}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block w-100"
                disabled={loading}
              >
                {loading ? (
                  <span>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Initializing deepidv...
                  </span>
                ) : (
                  'Start deepidv Verification'
                )}
              </button>
            </form>
          </div>
        )}

        {kycStatus === 'PENDING' && (
          <div className="text-center py-3">
            <div className="spinner-grow text-warning mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <h5>Verification Link Sent!</h5>
            <p className="text-muted small">
              A deepidv verification request was successfully dispatched. Please check your inbox or phone to scan your ID and complete the selfie check.
            </p>
            <div className="d-grid gap-2 d-md-flex justify-content-md-center mt-3">
              <button
                className="btn btn-sm btn-outline-success me-md-2"
                onClick={this.simulateVerificationSuccess}
                disabled={loading}
              >
                Simulate deepidv Pass
              </button>
              <button
                className="btn btn-sm btn-outline-danger"
                onClick={this.simulateVerificationFailure}
                disabled={loading}
              >
                Simulate deepidv Fail
              </button>
            </div>
          </div>
        )}

        {kycStatus === 'VERIFIED' && (
          <div className="text-center py-3">
            <div className="text-success mb-3" style={{ fontSize: '2.5rem' }}>
              <i className="fas fa-check-circle"></i>
            </div>
            <h5>Verification Complete</h5>
            <p className="text-muted small">
              Your identity has been fully verified and approved by the deepidv system. You now have unrestricted access.
            </p>
            <button
              className="btn btn-sm btn-link text-muted"
              onClick={this.resetVerification}
            >
              Reset Status (Sandbox only)
            </button>
          </div>
        )}
      </div>
    );
  }
}
