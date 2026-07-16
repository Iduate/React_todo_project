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
    const { view } = this.state;
    return (
      <div className='container'>
          <div className='row my-4'>
            <div className='col-10 mx-auto col-md-8 text-center'>
              <button
                className={`btn btn-sm mx-2 ${view === 'todo' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => this.setState({ view: 'todo' })}
              >
                Todo App
              </button>
              <button
                className={`btn btn-sm mx-2 ${view === 'kyc' ? 'btn-primary' : 'btn-outline-primary'}`}
                onClick={() => this.setState({ view: 'kyc' })}
              >
                KYC Onboarding
              </button>
            </div>
          </div>

          <div className='row'>

            <div className='col-10 mx-auto col-md-8 mt-4'>

              {view === 'todo' ? (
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
                <KycOnboarding />
              )}

            </div>

          </div>

      </div>
    )
  }
}
