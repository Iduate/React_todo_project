import React, { Component } from 'react'

import 'bootstrap/dist/css/bootstrap.min.css'
import TodoInput from './components/TodoInput'
import TodoList from './components/TodoList'
import DeepIDVKyc from './components/DeepIDVKyc'

export default class App extends Component {
  state ={
    items : [],
    id : 0,
    item : "",
    editItem : false,
    kycStatus: localStorage.getItem('deepidv_kyc_status') || 'UNVERIFIED'
  }

  handleKycStatusChange = (status) => {
    this.setState({ kycStatus: status });
  }

  handleChange = e =>{
    this.setState({
      item : e.target.value
    })
  }

  handleSubmit = e =>{
    e.preventDefault();

    if (this.state.kycStatus !== 'VERIFIED') {
      alert('Verification required to add or modify todo items.');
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
      alert('Verification required to clear todo items.');
      return;
    }

    this.setState({
      items : []
    })
  }

  handleDelete = (id) => {
    if (this.state.kycStatus !== 'VERIFIED') {
      alert('Verification required to delete todo items.');
      return;
    }

    const sortedItems = this.state.items.filter(item => item.id !== id);

    this.setState({
      items : sortedItems
    })
  }

  handleEdit = id => {
    if (this.state.kycStatus !== 'VERIFIED') {
      alert('Verification required to edit todo items.');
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
    const isKycDisabled = this.state.kycStatus !== 'VERIFIED';

    return (
      <div className='container'>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              <DeepIDVKyc onStatusChange={this.handleKycStatusChange} />

              <h3 className='text-capitalize text-center mt-4'>

                todo input

              </h3>

              <TodoInput item ={this.state.item}
              handleChange={this.handleChange}
              handleSubmit={this.handleSubmit}
              editItem = {this.state.editItem}
              disabled={isKycDisabled} />

              <TodoList items = {this.state.items}
              handleDelete= {this.handleDelete}
              clearList={this.clearList}
              handleEdit= {this.handleEdit}
              disabled={isKycDisabled} />

            </div>

          </div>

      </div>
    )
  }
}
