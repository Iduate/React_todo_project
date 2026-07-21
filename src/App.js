import React, { Component } from 'react'

import 'bootstrap/dist/css/bootstrap.min.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import KycOnboarding from './components/KycOnboarding'

export default class App extends Component {
  state ={
    items : [],
    id : 0,
    item : "",
    editItem : false,
    kycStatus: 'UNVERIFIED',
    showKycModal: false,
    kycVerifiedUser: null
  }

  handleVerificationComplete = (data) => {
    this.setState({
      kycStatus: 'VERIFIED',
      kycVerifiedUser: data,
      showKycModal: false
    });
  }

  handleChange = e =>{
    this.setState({
      item : e.target.value
    })
  }

  handleSubmit = e =>{
    e.preventDefault();

    if (this.state.kycStatus !== 'VERIFIED') {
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
    if (this.state.kycStatus !== 'VERIFIED') {
      this.setState({ showKycModal: true });
      return;
    }

    this.setState({
      items : []
    })
  }

  handleDelete = (id) => {
    if (this.state.kycStatus !== 'VERIFIED') {
      this.setState({ showKycModal: true });
      return;
    }

    const sortedItems = this.state.items.filter(item => item.id !== id);

    this.setState({
      items : sortedItems
    })
  }

  handleEdit = id => {
    if (this.state.kycStatus !== 'VERIFIED') {
      this.setState({ showKycModal: true });
      return;
    }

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
    return (
      <div className='container'>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              {/* KYC Status Banner */}
              <div className="card mb-4 border-0 shadow-sm bg-light">
                <div className="card-body d-flex align-items-center justify-content-between p-3">
                  <div>
                    <h5 className="card-title h6 mb-1 text-primary">
                      <i className="fas fa-user-shield me-2"></i>
                      Identity Verification (KYC)
                    </h5>
                    <p className="card-text small text-muted mb-0">
                      {this.state.kycStatus === 'VERIFIED' ? (
                        <span>Verified as <strong>{this.state.kycVerifiedUser?.firstName} {this.state.kycVerifiedUser?.lastName}</strong>. Full access granted.</span>
                      ) : (
                        <span>Please verify your identity with <strong>deepidv</strong> to add, edit, or delete todo items.</span>
                      )}
                    </p>
                  </div>
                  <div>
                    {this.state.kycStatus === 'VERIFIED' ? (
                      <span className="badge bg-success p-2">
                        <i className="fas fa-check-circle me-1"></i> VERIFIED
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => this.setState({ showKycModal: true })}
                      >
                        Verify with deepidv
                      </button>
                    )}
                  </div>
                </div>
              </div>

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

          {/* KYC Onboarding Modal */}
          <KycOnboarding
            isOpen={this.state.showKycModal}
            onClose={() => this.setState({ showKycModal: false })}
            onVerificationComplete={this.handleVerificationComplete}
          />

      </div>
    )
  }
}
