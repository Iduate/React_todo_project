import React, { Component } from 'react'

import 'bootstrap/dist/css/bootstrap.min.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'

export default class App extends Component {
  state ={
    items : [],
    id : 0,
    item : "",
    editItem : false,
    kycStatus: 'unverified', // 'unverified', 'pending', 'verified', 'failed'
    kycSessionUrl: '',
    kycError: null,
    showKycModal: false,
    email: '',
    phone: '',
    workflowId: ''
  }

  handleChange = e =>{
    this.setState({
      item : e.target.value
    })
  }

  handleKycInputChange = e => {
    this.setState({
      [e.target.name]: e.target.value
    })
  }

  handleStartVerification = async (e) => {
    if (e) e.preventDefault();
    this.setState({ kycStatus: 'pending', kycError: null });

    // In frontend application, deepidv credentials must never be hardcoded.
    // They are retrieved from environment variables.
    const apiKey = process.env.REACT_APP_DEEPIDV_API_KEY;
    const workflowId = process.env.REACT_APP_DEEPIDV_WORKFLOW_ID || this.state.workflowId;

    try {
      if (!apiKey) {
        // Fallback to simulated session URL for safe testing/development without exposed secrets
        setTimeout(() => {
          this.setState({
            kycSessionUrl: 'https://verify.deepidv.com/session/mock-session-id',
            showKycModal: true
          });
        }, 500);
        return;
      }

      const response = await fetch('https://api.deepidv.com/v1/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          workflowId: workflowId || undefined,
          email: this.state.email || undefined,
          phone: this.state.phone || undefined
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to create verification session: ${response.status}`);
      }

      const data = await response.json();
      this.setState({
        kycSessionUrl: data.verificationUrl || `https://verify.deepidv.com/session/${data.id}`,
        showKycModal: true
      });
    } catch (err) {
      this.setState({
        kycStatus: 'failed',
        kycError: err.message
      });
    }
  }

  handleCompleteKyc = (success) => {
    this.setState({
      kycStatus: success ? 'verified' : 'failed',
      showKycModal: false,
      kycSessionUrl: ''
    });
  }

  handleSubmit = e =>{
    e.preventDefault();

    // Trigger point: If the user is not verified, prompt verification instead of adding item
    if (this.state.kycStatus !== 'verified') {
      this.setState({ showKycModal: true });
      return;
    }

    const newItem = {
      id : this.state.id,
      item : this.state.item
    }

    const updateItems = [...this.state.items, newItem];

    this.setState({
      items : updateItems,
      id : this.state.id +11111,
      item : "",
      editItem : false
    })

  }
  
  clearList = () =>{
    this.setState({
      items : []
    })
  }

  handleDelete = (id) => {
    const sortedItems = this.state.items.filter(item => item.id !== id);

    this.setState({
      items : sortedItems
    })
  }

  handleEdit = id => {
    const filterItems = this.state.items.filter(item => item.id !== id);

    const selectedItem = this.state.items.find(item => item.id === id)



    this.setState({
      items : filterItems,
      item : selectedItem,
      editItem : true,
      id : id
    })


  }

  render() {
    const { kycStatus, kycSessionUrl, kycError, showKycModal, email, phone, workflowId } = this.state;

    return (
      <div className='container'>
        <div className='row'>
          <div className='col-10 mx-auto col-md-8 mt-4'>

            {/* deepidv KYC Status Banner */}
            <div className="card mb-4 shadow-sm">
              <div className="card-body d-flex justify-content-between align-items-center">
                <div>
                  <h5 className="card-title mb-1">Identity Verification (KYC)</h5>
                  <p className="card-text text-muted small mb-0">
                    {kycStatus === 'verified' && "Your identity has been successfully verified."}
                    {kycStatus === 'pending' && "Your verification session is active or pending completion."}
                    {kycStatus === 'unverified' && "Verification is required to add or edit tasks."}
                    {kycStatus === 'failed' && "Verification was unsuccessful. Please try again."}
                  </p>
                </div>
                <div>
                  {kycStatus === 'verified' ? (
                    <span className="badge bg-success p-2">
                      <i className="fas fa-check-circle me-1" /> Verified
                    </span>
                  ) : kycStatus === 'pending' ? (
                    <button className="btn btn-warning btn-sm" onClick={() => this.setState({ showKycModal: true })}>
                      <span className="spinner-grow spinner-grow-sm me-1" role="status" aria-hidden="true" /> Pending Flow
                    </button>
                  ) : (
                    <button className="btn btn-primary btn-sm" onClick={() => this.setState({ showKycModal: true })}>
                      Verify Identity
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* KYC Onboarding Modal */}
            {showKycModal && (
              <div className="modal fade show d-block" tabIndex="-1" role="dialog" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <div className="modal-dialog modal-lg" role="document">
                  <div className="modal-content">
                    <div className="modal-header d-flex justify-content-between">
                      <h5 className="modal-title">deepidv Verification</h5>
                      <button type="button" className="btn-close" aria-label="Close" onClick={() => this.setState({ showKycModal: false })}></button>
                    </div>
                    <div className="modal-body">
                      {kycError && (
                        <div className="alert alert-danger" role="alert">
                          {kycError}
                        </div>
                      )}

                      {!kycSessionUrl ? (
                        <form onSubmit={this.handleStartVerification}>
                          <p className="text-muted mb-4">
                            Please provide your details below to create a secure identity verification session. No sensitive files or biometrics are stored locally on your device.
                          </p>
                          <div className="mb-3">
                            <label className="form-label">Email Address</label>
                            <input
                              type="email"
                              className="form-control"
                              name="email"
                              value={email}
                              onChange={this.handleKycInputChange}
                              placeholder="applicant@example.com"
                              required
                            />
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Phone Number (Optional)</label>
                            <input
                              type="tel"
                              className="form-control"
                              name="phone"
                              value={phone}
                              onChange={this.handleKycInputChange}
                              placeholder="+15555555555"
                            />
                          </div>
                          <div className="mb-3">
                            <label className="form-label">Workflow ID (Optional)</label>
                            <input
                              type="text"
                              className="form-control"
                              name="workflowId"
                              value={workflowId}
                              onChange={this.handleKycInputChange}
                              placeholder="wf_..."
                            />
                          </div>
                          <button type="submit" className="btn btn-primary w-100">
                            Start Secure Verification
                          </button>
                        </form>
                      ) : (
                        <div>
                          <div className="alert alert-info">
                            <strong>Verification Link Created!</strong> Please use the secure deepidv link below to complete the onboarding flow:
                            <div className="mt-2">
                              <a href={kycSessionUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-primary w-100 text-truncate">
                                {kycSessionUrl}
                              </a>
                            </div>
                          </div>

                          <div className="card mt-4 border-warning">
                            <div className="card-body bg-light">
                              <h6 className="card-title text-warning">Simulation Panel (Development Mode)</h6>
                              <p className="card-text small text-muted">
                                Click below to mock deepidv's webhook/redirection callback outcome for local testing:
                              </p>
                              <div className="d-flex gap-2">
                                <button className="btn btn-success btn-sm flex-grow-1" onClick={() => this.handleCompleteKyc(true)}>
                                  Simulate Success (Verify)
                                </button>
                                <button className="btn btn-danger btn-sm flex-grow-1" onClick={() => this.handleCompleteKyc(false)}>
                                  Simulate Failure (Reject)
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => this.setState({ showKycModal: false })}>
                        Close
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <h3 className='text-capitalize text-center'>
              todo input
            </h3>

            <TodoInput item ={this.state.item}
            handleChange={this.handleChange}
            handleSubmit={this.handleSubmit}
            editItem = {this.state.editItem} />

            <TodoList items = {this.state.items}
            handleDelete= {this.handleDelete}
            clearList={this.clearList}
            handleEdit= {this.handleEdit} />

          </div>
        </div>
      </div>
    )
  }
}
