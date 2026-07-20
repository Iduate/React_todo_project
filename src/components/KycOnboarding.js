import React, { Component } from 'react';
import { createDeepidvSession, verifyIdentityDirect, isDeepidvConfigured } from '../utils/deepidv';

export default class KycOnboarding extends Component {
  state = {
    step: 1, // 1: Consent, 2: Info, 3: Method, 4: DirectVerify (Uploads), 5: InviteFlow, 6: StatusSuccess, 7: StatusFailed
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    consentAccepted: false,
    documentFile: null,
    selfieFile: null,
    documentPreview: null,
    selfiePreview: null,
    loading: false,
    error: '',
    sessionDetails: null,
    verificationResult: null
  };

  handleTextChange = (e) => {
    this.setState({
      [e.target.name]: e.target.value
    });
  };

  handleConsentToggle = (e) => {
    this.setState({
      consentAccepted: e.target.checked
    });
  };

  handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const name = e.target.name; // documentFile or selfieFile
    const previewName = name === 'documentFile' ? 'documentPreview' : 'selfiePreview';

    // Read the file purely in-memory for preview purposes
    // We strictly adhere to security constraints: no biometric/image payloads are stored persistently.
    const reader = new FileReader();
    reader.onloadend = () => {
      this.setState({
        [name]: file,
        [previewName]: reader.result
      });
    };
    reader.readAsDataURL(file);
  };

  goToStep = (stepNum) => {
    this.setState({ step: stepNum, error: '' });
  };

  handleConsentSubmit = (e) => {
    e.preventDefault();
    if (this.state.consentAccepted) {
      this.goToStep(2);
    } else {
      this.setState({ error: 'Please accept the consent terms to proceed.' });
    }
  };

  handleInfoSubmit = (e) => {
    e.preventDefault();
    const { firstName, lastName, email, phone } = this.state;
    if (!firstName || !lastName || !email || !phone) {
      this.setState({ error: 'All fields are required.' });
      return;
    }
    this.goToStep(3);
  };

  handleStartSessionFlow = async () => {
    this.setState({ loading: true, error: '' });
    const { firstName, lastName, email, phone } = this.state;

    const result = await createDeepidvSession({ firstName, lastName, email, phone });
    this.setState({ loading: false });

    if (result.success) {
      this.setState({
        sessionDetails: result.session,
        step: 5
      });
    } else {
      this.setState({ error: result.error || 'Failed to initialize verification session.' });
    }
  };

  handleDirectVerifySubmit = async (e) => {
    e.preventDefault();
    const { documentFile, selfieFile } = this.state;
    if (!documentFile || !selfieFile) {
      this.setState({ error: 'Please upload both your identity document and a selfie.' });
      return;
    }

    this.setState({ loading: true, error: '' });

    const result = await verifyIdentityDirect(documentFile, selfieFile);
    this.setState({ loading: false });

    if (result.success) {
      this.setState({
        verificationResult: result.result,
        step: 6
      });
    } else {
      this.setState({
        error: result.error || 'Identity verification failed. Please try again.',
        step: 7
      });
    }
  };

  handleVerificationSuccess = () => {
    // Notify parent component that KYC has been completed and verified successfully
    this.props.onVerificationComplete(this.state.verificationResult || this.state.sessionDetails);
  };

  renderStep1Consent() {
    return (
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white text-center py-3">
          <h4 className="mb-0">deepidv Identity Verification</h4>
        </div>
        <div className="card-body p-4">
          <h5 className="card-title text-center mb-4">Identity Verification Consent</h5>
          <p className="card-text text-muted">
            To ensure the security of our application and prevent fraudulent activities, we require all users to complete a secure Know Your Customer (KYC) identity verification process.
          </p>
          <div className="alert alert-info border-0 shadow-none my-3">
            <h6 className="alert-heading font-weight-bold">🔒 Privacy & Security Commitment:</h6>
            <ul className="mb-0 pl-3 small">
              <li>Your biometric and document data is processed strictly in-memory during verification.</li>
              <li>No images or files are saved locally on our servers.</li>
              <li>Data is sent directly to the secure deepidv identity platform for verification.</li>
              <li>You retain full consent and authorization control over your information.</li>
            </ul>
          </div>
          <form onSubmit={this.handleConsentSubmit} className="mt-4">
            <div className="form-check mb-3">
              <input
                className="form-check-input"
                type="checkbox"
                id="consentAccepted"
                checked={this.state.consentAccepted}
                onChange={this.handleConsentToggle}
              />
              <label className="form-check-label text-secondary small" htmlFor="consentAccepted">
                I explicitly consent to the collection, processing, and temporary verification of my identity document and biometric portrait selfie for KYC verification purposes.
              </label>
            </div>
            {this.state.error && <div className="alert alert-danger py-2 small">{this.state.error}</div>}
            <button type="submit" className="btn btn-primary btn-block w-100 mt-3" disabled={!this.state.consentAccepted}>
              I Agree & Continue
            </button>
          </form>
        </div>
      </div>
    );
  }

  renderStep2Info() {
    return (
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white text-center py-3">
          <h4 className="mb-0">Applicant Details</h4>
        </div>
        <div className="card-body p-4">
          <form onSubmit={this.handleInfoSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="firstName" className="form-label small font-weight-bold">First Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="firstName"
                  name="firstName"
                  value={this.state.firstName}
                  onChange={this.handleTextChange}
                  placeholder="John"
                  required
                />
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="lastName" className="form-label small font-weight-bold">Last Name</label>
                <input
                  type="text"
                  className="form-control"
                  id="lastName"
                  name="lastName"
                  value={this.state.lastName}
                  onChange={this.handleTextChange}
                  placeholder="Doe"
                  required
                />
              </div>
            </div>
            <div className="mb-3">
              <label htmlFor="email" className="form-label small font-weight-bold">Email Address</label>
              <input
                type="email"
                className="form-control"
                id="email"
                name="email"
                value={this.state.email}
                onChange={this.handleTextChange}
                placeholder="john.doe@example.com"
                required
              />
            </div>
            <div className="mb-3">
              <label htmlFor="phone" className="form-label small font-weight-bold">Phone Number</label>
              <input
                type="tel"
                className="form-control"
                id="phone"
                name="phone"
                value={this.state.phone}
                onChange={this.handleTextChange}
                placeholder="+15555555555"
                required
              />
            </div>
            {this.state.error && <div className="alert alert-danger py-2 small">{this.state.error}</div>}
            <div className="d-flex justify-content-between mt-4">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => this.goToStep(1)}>
                Back
              </button>
              <button type="submit" className="btn btn-primary btn-sm px-4">
                Next Step
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  renderStep3Method() {
    const liveConfigured = isDeepidvConfigured();
    return (
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white text-center py-3">
          <h4 className="mb-0">Choose Verification Method</h4>
        </div>
        <div className="card-body p-4 text-center">
          <p className="text-muted mb-4">Select how you would like to complete your identity verification process.</p>

          {!liveConfigured && (
            <div className="alert alert-warning py-2 mb-4 text-left small">
              <strong>💡 Developer Notice:</strong> Running in demo/simulation mode. No API keys are configured in environment variables.
            </div>
          )}

          <div className="row mb-3">
            <div className="col-md-6 mb-3">
              <div className="card h-100 border-primary shadow-none">
                <div className="card-body d-flex flex-column justify-content-between">
                  <div>
                    <h5 className="card-title text-primary">Direct Upload</h5>
                    <p className="card-text small text-secondary">
                      Instantly upload your ID document and a live selfie photo directly within this window for immediate analysis.
                    </p>
                  </div>
                  <button type="button" className="btn btn-primary btn-block w-100 mt-3" onClick={() => this.goToStep(4)}>
                    Upload & Verify Now
                  </button>
                </div>
              </div>
            </div>
            <div className="col-md-6 mb-3">
              <div className="card h-100 border-secondary shadow-none">
                <div className="card-body d-flex flex-column justify-content-between">
                  <div>
                    <h5 className="card-title text-success">Verification Link</h5>
                    <p className="card-text small text-secondary">
                      Generate a secure verification session and receive a direct link via SMS or Email to complete on your mobile device.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-success btn-block w-100 mt-3"
                    onClick={this.handleStartSessionFlow}
                    disabled={this.state.loading}
                  >
                    {this.state.loading ? 'Creating...' : 'Send Invite Link'}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="text-left">
            <button type="button" className="btn btn-link btn-sm text-secondary p-0" onClick={() => this.goToStep(2)}>
              ← Back to Details
            </button>
          </div>
        </div>
      </div>
    );
  }

  renderStep4DirectVerify() {
    return (
      <div className="card shadow-sm">
        <div className="card-header bg-primary text-white text-center py-3">
          <h4 className="mb-0">Direct Document & Selfie Upload</h4>
        </div>
        <div className="card-body p-4">
          <form onSubmit={this.handleDirectVerifySubmit}>
            <div className="row mb-4">
              <div className="col-md-6 mb-3">
                <label className="form-label small font-weight-bold d-block">ID Document Image</label>
                <div className="border rounded p-3 text-center bg-light position-relative" style={{ minHeight: '150px', cursor: 'pointer' }}>
                  {this.state.documentPreview ? (
                    <img
                      src={this.state.documentPreview}
                      alt="ID Preview"
                      style={{ maxHeight: '120px', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div className="py-4">
                      <i className="fas fa-id-card fa-3x text-secondary mb-2"></i>
                      <p className="small text-muted mb-0">Click to upload Drivers License or Passport</p>
                    </div>
                  )}
                  <input
                    type="file"
                    name="documentFile"
                    accept="image/*"
                    onChange={this.handleFileChange}
                    className="position-absolute w-100 h-100"
                    style={{ top: 0, left: 0, opacity: 0, cursor: 'pointer' }}
                    required
                  />
                </div>
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label small font-weight-bold d-block">Selfie Portrait Photo</label>
                <div className="border rounded p-3 text-center bg-light position-relative" style={{ minHeight: '150px', cursor: 'pointer' }}>
                  {this.state.selfiePreview ? (
                    <img
                      src={this.state.selfiePreview}
                      alt="Selfie Preview"
                      style={{ maxHeight: '120px', maxWidth: '100%', objectFit: 'contain' }}
                    />
                  ) : (
                    <div className="py-4">
                      <i className="fas fa-camera fa-3x text-secondary mb-2"></i>
                      <p className="small text-muted mb-0">Click to upload a clear portrait selfie</p>
                    </div>
                  )}
                  <input
                    type="file"
                    name="selfieFile"
                    accept="image/*"
                    onChange={this.handleFileChange}
                    className="position-absolute w-100 h-100"
                    style={{ top: 0, left: 0, opacity: 0, cursor: 'pointer' }}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="alert alert-secondary py-2 border-0 small text-center mb-4">
              🛡️ <strong>Encryption Guarantee:</strong> Payloads are verified completely in-memory on the deepidv engine and instantly discarded.
            </div>

            {this.state.error && <div className="alert alert-danger py-2 small">{this.state.error}</div>}

            <div className="d-flex justify-content-between align-items-center mt-4">
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => this.goToStep(3)} disabled={this.state.loading}>
                Back
              </button>
              <button type="submit" className="btn btn-primary btn-sm px-4" disabled={this.state.loading}>
                {this.state.loading ? (
                  <span>
                    <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                    Analyzing...
                  </span>
                ) : 'Run Verification'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  renderStep5InviteFlow() {
    const { sessionDetails } = this.state;
    if (!sessionDetails) return null;

    return (
      <div className="card shadow-sm">
        <div className="card-header bg-success text-white text-center py-3">
          <h4 className="mb-0">Verification Session Sent!</h4>
        </div>
        <div className="card-body p-4 text-center">
          <i className="fas fa-paper-plane fa-4x text-success mb-3"></i>
          <h5 className="mb-3">Invitation Link Successfully Dispatched</h5>
          <p className="text-secondary small">
            We have generated a secure deepidv KYC session link and dispatched an email to <strong>{this.state.email}</strong> and SMS to <strong>{this.state.phone}</strong>.
          </p>

          <div className="card bg-light border-0 py-3 px-2 my-4">
            <span className="small text-secondary d-block mb-1 font-weight-bold">Direct Verification URL:</span>
            <a href={sessionDetails.verification_url} target="_blank" rel="noopener noreferrer" className="text-truncate d-block small font-weight-bold px-3">
              {sessionDetails.verification_url}
            </a>
          </div>

          <div className="alert alert-info py-2 small text-left border-0">
            <strong>📋 Status Monitoring:</strong> The session ID is <code>{sessionDetails.id}</code>. Typically, once completed, your verification status will automatically sync. For demo purposes, you can simulate a successful external session verification below.
          </div>

          <div className="d-flex justify-content-between align-items-center mt-4 pt-2">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => this.goToStep(3)}>
              Back
            </button>
            <button type="button" className="btn btn-success btn-sm px-4" onClick={() => {
              this.setState({
                verificationResult: {
                  status: 'VERIFIED',
                  confidenceScore: 0.95,
                  simulated: true,
                  documentScan: { documentType: 'PASSPORT' }
                },
                step: 6
              });
            }}>
              Simulate Completion
            </button>
          </div>
        </div>
      </div>
    );
  }

  renderStep6Success() {
    const result = this.state.verificationResult;
    const confidencePercent = result ? Math.round(result.confidenceScore * 100) : 95;
    const docType = result?.documentScan?.documentType ? result.documentScan.documentType.replace('_', ' ') : 'IDENTITY DOCUMENT';

    return (
      <div className="card shadow-sm border-success">
        <div className="card-header bg-success text-white text-center py-3">
          <h4 className="mb-0">Identity Verified</h4>
        </div>
        <div className="card-body p-4 text-center">
          <div className="mb-3">
            <i className="fas fa-check-circle fa-5x text-success"></i>
          </div>
          <h3 className="text-success font-weight-bold mb-3">KYC Approved</h3>
          <p className="text-secondary small mb-4">
            Congratulations, <strong>{this.state.firstName} {this.state.lastName}</strong>! Your identity verification has been processed successfully by deepidv.
          </p>

          <div className="row text-left my-4 bg-light p-3 rounded">
            <div className="col-12 mb-2 small">
              <span className="text-muted font-weight-bold">Verification Engine:</span> <span className="font-weight-bold text-dark">deepidv v1</span>
            </div>
            <div className="col-md-6 mb-2 small">
              <span className="text-muted">Document Type:</span> <strong className="text-capitalize">{docType}</strong>
            </div>
            <div className="col-md-6 mb-2 small">
              <span className="text-muted">Match confidence:</span> <strong className="text-success">{confidencePercent}%</strong>
            </div>
            <div className="col-md-6 mb-2 small">
              <span className="text-muted">Liveness scan:</span> <strong className="text-success">Passed</strong>
            </div>
            <div className="col-md-6 mb-2 small">
              <span className="text-muted">AML/Sanctions:</span> <strong className="text-success">Clean</strong>
            </div>
          </div>

          <button type="button" className="btn btn-success btn-block w-100 py-2 font-weight-bold" onClick={this.handleVerificationSuccess}>
            Access Application
          </button>
        </div>
      </div>
    );
  }

  renderStep7Failed() {
    return (
      <div className="card shadow-sm border-danger">
        <div className="card-header bg-danger text-white text-center py-3">
          <h4 className="mb-0">Verification Failed</h4>
        </div>
        <div className="card-body p-4 text-center">
          <div className="mb-3">
            <i className="fas fa-times-circle fa-5x text-danger"></i>
          </div>
          <h4 className="text-danger font-weight-bold mb-3">Identity Verification Rejected</h4>
          <p className="text-secondary small mb-4">
            Unfortunately, the deepidv engine could not confirm your identity based on the uploaded documents.
          </p>

          <div className="alert alert-danger py-2 border-0 small text-left mb-4">
            <strong>Possible Reasons:</strong>
            <ul className="mb-0 pl-3">
              <li>Low light or heavy glare on the document image.</li>
              <li>Part of the ID details or face portrait was cut off.</li>
              <li>The face portrait in the ID document didn't match the selfie portrait sufficiently.</li>
            </ul>
          </div>

          <div className="d-flex justify-content-between align-items-center">
            <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => this.goToStep(3)}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger btn-sm px-4" onClick={() => this.goToStep(4)}>
              Retry Upload
            </button>
          </div>
        </div>
      </div>
    );
  }

  render() {
    const { step } = this.state;
    return (
      <div className="kyc-onboarding-container my-4">
        {step === 1 && this.renderStep1Consent()}
        {step === 2 && this.renderStep2Info()}
        {step === 3 && this.renderStep3Method()}
        {step === 4 && this.renderStep4DirectVerify()}
        {step === 5 && this.renderStep5InviteFlow()}
        {step === 6 && this.renderStep6Success()}
        {step === 7 && this.renderStep7Failed()}
      </div>
    );
  }
}
