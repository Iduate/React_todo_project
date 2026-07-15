import React, { Component } from 'react'

import 'bootstrap/dist/css/bootstrap.min.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import KycVerification from './components/KycVerification'

export default class App extends Component {
  state ={
    items : [],
    id : 0,
    item : "",
    editItem : false,
    kycStatus: localStorage.getItem('deepidv_session_status') || 'NOT_STARTED',
    activeTab: (localStorage.getItem('deepidv_session_status') === 'VERIFIED') ? 'todo' : 'kyc'
  }

  handleKycStatusChange = (status) => {
    this.setState({ kycStatus: status });
    if (status === 'VERIFIED' && this.state.activeTab === 'kyc') {
      this.setState({ activeTab: 'todo' });
    }
  }

  handleChange = e =>{
    this.setState({
      item : e.target.value
    })
  }

  handleSubmit = e =>{
    e.preventDefault();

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
    const { items, item, editItem, kycStatus, activeTab } = this.state;
    const isVerified = kycStatus === 'VERIFIED';

    return (
      <div className="container py-4">
        {/* Header App Banner */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between border-bottom pb-3 mb-4">
          <div className="d-flex align-items-center">
            <span className="bg-primary text-white p-2 rounded me-3">
              <i className="fas fa-check-double fa-2x"></i>
            </span>
            <div>
              <h1 className="h3 mb-0 text-dark fw-bold">SecureTodo</h1>
              <p className="text-muted mb-0 small">Secure task management with built-in compliance onboarding</p>
            </div>
          </div>

          <div className="mt-3 mt-md-0 d-flex gap-2">
            {isVerified ? (
              <span className="badge bg-success text-white px-3 py-2 rounded d-flex align-items-center gap-1">
                <i className="fas fa-user-shield"></i> KYC Verified
              </span>
            ) : (
              <span className="badge bg-warning text-dark px-3 py-2 rounded d-flex align-items-center gap-1">
                <i className="fas fa-exclamation-triangle"></i> KYC Pending Onboarding
              </span>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <ul className="nav nav-pills mb-4 justify-content-center justify-content-md-start">
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'kyc' ? 'active' : ''}`}
              onClick={() => this.setState({ activeTab: 'kyc' })}
            >
              <i className="fas fa-id-card me-1"></i> KYC Verification Dashboard
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link fw-bold ${activeTab === 'todo' ? 'active' : ''}`}
              onClick={() => this.setState({ activeTab: 'todo' })}
            >
              <i className={`fas ${isVerified ? 'fa-list-alt' : 'fa-lock'} me-1`}></i> Secure Todo List
            </button>
          </li>
        </ul>

        {/* Content Area */}
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8">
            {activeTab === 'kyc' && (
              <KycVerification onStatusChange={this.handleKycStatusChange} />
            )}

            {activeTab === 'todo' && (
              <div>
                {!isVerified && (
                  <div className="alert alert-warning border border-warning shadow-sm mb-4">
                    <div className="d-flex">
                      <i className="fas fa-lock fa-2x me-3 text-warning"></i>
                      <div>
                        <h5 className="alert-heading fw-bold">Identity Verification Required</h5>
                        <p className="mb-1 small">
                          This is a secure workspace. To protect applicant data and comply with local KYC/AML guidelines, creating and editing task records requires completing identity onboarding.
                        </p>
                        <button
                          type="button"
                          className="btn btn-sm btn-warning fw-bold mt-2 text-dark"
                          onClick={() => this.setState({ activeTab: 'kyc' })}
                        >
                          <i className="fas fa-user-check me-1"></i> Start deepidv Verification Now
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="card shadow-sm border-0">
                  <div className="card-header bg-dark text-white py-3">
                    <h4 className="card-title mb-0 d-flex align-items-center justify-content-between">
                      <span><i className="fas fa-tasks me-2"></i> Todo Input</span>
                      {!isVerified && <span className="badge bg-danger small"><i className="fas fa-lock me-1"></i> Locked</span>}
                    </h4>
                  </div>

                  <div className={`card-body ${!isVerified ? 'bg-light position-relative' : ''}`} style={!isVerified ? { minHeight: '300px' } : {}}>
                    {!isVerified ? (
                      <div className="text-center p-4" style={{ zIndex: 10 }}>
                        <i className="fas fa-shield-alt fa-3x text-primary mb-3"></i>
                        <h5 className="fw-bold text-dark">KYC Onboarding Required</h5>
                        <p className="small text-muted mb-3">Please complete the identity verification process to fully unlock your secure todo workspace capabilities.</p>
                        <button
                          className="btn btn-primary btn-sm fw-bold"
                          onClick={() => this.setState({ activeTab: 'kyc' })}
                        >
                          <i className="fas fa-arrow-left me-1"></i> Go to KYC Verification
                        </button>
                      </div>
                    ) : (
                      <>
                        <TodoInput
                          item={item}
                          handleChange={this.handleChange}
                          handleSubmit={this.handleSubmit}
                          editItem={editItem}
                        />

                        <TodoList
                          items={items}
                          handleDelete={this.handleDelete}
                          clearList={this.clearList}
                          handleEdit={this.handleEdit}
                        />
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
}
