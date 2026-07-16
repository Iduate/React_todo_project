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
    view: 'todo' // 'todo' or 'kyc'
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

              <div className="d-flex justify-content-center mb-4">
                <div className="btn-group" role="group" aria-label="Navigation">
                  <button
                    type="button"
                    className={`btn ${this.state.view === 'todo' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => this.setState({ view: 'todo' })}
                  >
                    <i className="fas fa-list me-1" /> Todo List
                  </button>
                  <button
                    type="button"
                    className={`btn ${this.state.view === 'kyc' ? 'btn-primary' : 'btn-outline-primary'}`}
                    onClick={() => this.setState({ view: 'kyc' })}
                  >
                    <i className="fas fa-user-check me-1" /> Verify Identity (KYC)
                  </button>
                </div>
              </div>

              {this.state.view === 'todo' ? (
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
              ) : (
                <KycVerification />
              )}

            </div>

          </div>

      </div>
    )
  }
}
