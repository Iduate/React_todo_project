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
    kycStatus: 'UNVERIFIED',
    kycRequired: true,
    kycMessage: ''
  }

  handleKycStatusChange = (kycData) => {
    this.setState({
      kycStatus: kycData.status,
      kycMessage: kycData.status === 'VERIFIED' ? '' : this.state.kycMessage
    });
  }

  handleChange = e =>{
    this.setState({
      item : e.target.value
    })
  }

  handleSubmit = e =>{
    e.preventDefault();

    if (this.state.kycRequired && this.state.kycStatus !== 'VERIFIED') {
      this.setState({
        kycMessage: 'deepidv KYC verification is required before adding tasks.'
      });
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
      editItem : false,
      kycMessage: ''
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
      item : selectedItem ? selectedItem.item : '',
      editItem : true,
      id : id
    })


  }

  render() {
    return (
      <div className='container'>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              <h3 className='text-capitalize text-center'>

                todo input

              </h3>

              <KycVerification
                kycStatus={this.state.kycStatus}
                onStatusChange={this.handleKycStatusChange}
              />

              {this.state.kycMessage && (
                <div className="alert alert-warning text-center" role="alert">
                  {this.state.kycMessage}
                </div>
              )}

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
