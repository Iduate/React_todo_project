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
    isKycVerified: localStorage.getItem('deepidv_kyc_status') === 'verified'
  }

  handleKycSuccess = () => {
    this.setState({
      isKycVerified: true
    })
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
    return (
      <div className='container'>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              <h3 className='text-capitalize text-center mb-4'>

                Todo App with deepidv KYC

              </h3>

              {!this.state.isKycVerified ? (
                <KycVerification
                  onVerificationSuccess={this.handleKycSuccess}
                  onBypass={this.handleKycSuccess}
                />
              ) : (
                <>
                  <div className="alert alert-success d-flex justify-content-between align-items-center mb-4">
                    <span>
                      <i className="fas fa-check-circle me-2"></i>
                      Identity Verified via deepidv
                    </span>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => {
                        localStorage.removeItem('deepidv_kyc_status');
                        localStorage.removeItem('deepidv_kyc_session_id');
                        localStorage.removeItem('deepidv_kyc_url');
                        this.setState({ isKycVerified: false });
                      }}
                    >
                      Reset KYC
                    </button>
                  </div>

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
