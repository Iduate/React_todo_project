import React, { Component } from 'react';

export default class KycOnboarding extends Component {
  state = {
    loading: false,
    error: null,
    session: null,
    email: '',
    phone: '',
    firstName: '',
    lastName: '',
    workflowId: process.env.REACT_APP_DEEPIDV_WORKFLOW_ID || '',
  };

  handleInputChange = (e) => {
    this.setState({ [e.target.name]: e.target.value });
  };

  startVerification = async (e) => {
    e.preventDefault();
    this.setState({ loading: true, error: null, session: null });

    const apiKey = process.env.REACT_APP_DEEPIDV_API_KEY;
    if (!apiKey) {
      this.setState({
        loading: false,
        error: 'deepidv API key is not configured. Please set REACT_APP_DEEPIDV_API_KEY environment variable.',
      });
      return;
    }

    try {
      const response = await fetch('https://api.deepidv.com/v1/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          email: this.state.email || undefined,
          phone: this.state.phone || undefined,
          firstName: this.state.firstName || undefined,
          lastName: this.state.lastName || undefined,
          workflowId: this.state.workflowId || undefined,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.message || `Failed to create deepidv KYC session (${response.status})`);
      }

      const session = await response.json();
      this.setState({ session, loading: false });
    } catch (error) {
      this.setState({ error: error.message, loading: false });
    }
  };

  render() {
    const { loading, error, session, email, phone, firstName, lastName, workflowId } = this.state;

    return (
      <div className="card card-body my-3">
        <h3 className="text-capitalize text-center mb-4">KYC Onboarding</h3>

        {session ? (
          <div className="alert alert-success text-center">
            <h5>KYC Session Created Successfully!</h5>
            <p className="mt-3">
              An invitation has been sent to the applicant.
            </p>
            {session.id && (
              <p className="small text-muted">
                Session ID: <code>{session.id}</code>
              </p>
            )}
            {session.url && (
              <div className="mt-3">
                <a
                  href={session.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-success"
                >
                  Go to Verification Link
                </a>
              </div>
            )}
            <button
              onClick={() => this.setState({ session: null, email: '', phone: '', firstName: '', lastName: '' })}
              className="btn btn-secondary btn-sm mt-3"
            >
              Start New Verification
            </button>
          </div>
        ) : (
          <form onSubmit={this.startVerification}>
            {error && <div className="alert alert-danger">{error}</div>}

            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-control"
                  placeholder="John"
                  value={firstName}
                  onChange={this.handleInputChange}
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-control"
                  placeholder="Doe"
                  value={lastName}
                  onChange={this.handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="john.doe@example.com"
                value={email}
                onChange={this.handleInputChange}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Phone Number</label>
              <input
                type="tel"
                name="phone"
                className="form-control"
                placeholder="+1234567890"
                value={phone}
                onChange={this.handleInputChange}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Workflow ID (Optional)</label>
              <input
                type="text"
                name="workflowId"
                className="form-control"
                placeholder="workflow-id-123"
                value={workflowId}
                onChange={this.handleInputChange}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block w-100 mt-3"
            >
              {loading ? 'Creating KYC Session...' : 'Start KYC Verification'}
            </button>
          </form>
        )}
      </div>
    );
  }
}
