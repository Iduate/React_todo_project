import React, { Component } from 'react'

import TodoItem from './TodoItem'

export default class TodoList extends Component {
  render() {
    const {items, clearList, handleDelete, handleEdit, disabled} = this.props
    return (
      <ul className='list-group my-5'>
        
        <h3 className='text-capitalize text-center'>

          todo list

        </h3>

        {items.map (item =>{
          return <TodoItem handleDelete = { () => handleDelete(item.id)}
          key={item.id || items.id}
          title = {item.item}
          handleEdit = {() => handleEdit(item.id)}
          disabled={disabled} />
        })}

        <TodoItem />

        <button type='button' disabled={disabled} className='btn btn-sm btn-danger block mt-5' onClick={clearList}>

          Clear List

        </button>

      </ul>
    )
  }
}
