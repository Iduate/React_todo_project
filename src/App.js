import React, { Component } from 'react'

import 'bootstrap/dist/css/bootstrap.min.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import KycVerification from './components/KycVerification'

export default class App extends Component {
  state = {
    items: [],
    id: 0,
    item: "",
    editItem: false,
    isKycVerified: false,
    kycStatus: "UNVERIFIED",
    kycSessionId: null,
    kycError: null
  }

  handleKycStatusChange = (kycData) => {
    this.setState({
      kycStatus: kycData.status,
      isKycVerified: kycData.isVerified,
      kycSessionId: kycData.sessionId,
      kycError: null
    })
  }

  handleChange = e => {
    this.setState({
      item: e.target.value
    })
  }

  handleSubmit = e => {
    e.preventDefault();

    if (!this.state.isKycVerified) {
      this.setState({
        kycError: "deepidv KYC verification is required before adding or editing todo items."
      });
      return;
    }

    if (!this.state.item || !this.state.item.trim()) {
      return;
    }

    const newItem = {
      id: this.state.id || Date.now(),
      item: this.state.item
    }

    const updateItems = [...this.state.items, newItem];

    this.setState({
      items: updateItems,
      id: Date.now(),
      item: "",
      editItem: false,
      kycError: null
    })
  }

  clearList = () => {
    this.setState({
      items: []
    })
  }

  handleDelete = (id) => {
    const sortedItems = this.state.items.filter(item => item.id !== id);

    this.setState({
      items: sortedItems
    })
  }

  handleEdit = id => {
    if (!this.state.isKycVerified) {
      this.setState({
        kycError: "deepidv KYC verification is required to edit todo items."
      });
      return;
    }

    const filterItems = this.state.items.filter(item => item.id !== id);
    const selectedItem = this.state.items.find(item => item.id === id)

    this.setState({
      items: filterItems,
      item: selectedItem ? selectedItem.item : "",
      editItem: true,
      id: id,
      kycError: null
    })
  }

  render() {
    return (
      <div className='container'>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              <h3 className='text-capitalize text-center'>

                todo app with deepidv KYC

              </h3>

              <KycVerification
                kycStatus={this.state.kycStatus}
                isVerified={this.state.isKycVerified}
                onStatusChange={this.handleKycStatusChange}
              />

              {this.state.kycError && (
                <div className='alert alert-warning py-2 text-center'>
                  {this.state.kycError}
                </div>
              )}

              <TodoInput item ={this.state.item}
              handleChange={this.handleChange}
              handleSubmit={this.handleSubmit}
              editItem = {this.state.editItem}
              isKycVerified = {this.state.isKycVerified} />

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
