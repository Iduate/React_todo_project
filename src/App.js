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
    kycCompleted: sessionStorage.getItem('kyc_verified') === 'true',
    kycUser: sessionStorage.getItem('kyc_user') ? JSON.parse(sessionStorage.getItem('kyc_user')) : null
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

  handleKycComplete = (verificationDetails) => {
    const userDetails = {
      name: verificationDetails.applicant ? `${verificationDetails.applicant.first_name} ${verificationDetails.applicant.last_name}` : 'Verified User',
      verifiedAt: new Date().toISOString()
    };

    sessionStorage.setItem('kyc_verified', 'true');
    sessionStorage.setItem('kyc_user', JSON.stringify(userDetails));

    this.setState({
      kycCompleted: true,
      kycUser: userDetails
    });
  }

  handleResetKyc = () => {
    sessionStorage.removeItem('kyc_verified');
    sessionStorage.removeItem('kyc_user');
    this.setState({
      kycCompleted: false,
      kycUser: null
    });
  }

  render() {
    return (
      <div className='container'>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              {/* Header section with KYC Status indicator */}
              <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3">
                <h2 className="mb-0 text-primary font-weight-bold">Todo Workspace</h2>
                <div>
                  {this.state.kycCompleted ? (
                    <div className="d-flex align-items-center">
                      <span className="badge bg-success me-2 py-2 px-3">
                        ✓ KYC Verified {this.state.kycUser && `(${this.state.kycUser.name})`}
                      </span>
                      <button type="button" className="btn btn-outline-danger btn-sm" onClick={this.handleResetKyc}>
                        Reset KYC
                      </button>
                    </div>
                  ) : (
                    <span className="badge bg-warning text-dark py-2 px-3">
                      ⚠️ KYC Verification Pending
                    </span>
                  )}
                </div>
              </div>

              {!this.state.kycCompleted ? (
                <KycOnboarding onVerificationComplete={this.handleKycComplete} />
              ) : (
                <>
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
                </>
              )}

            </div>

          </div>

      </div>
    )
  }
}
