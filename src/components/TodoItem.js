import React, { Component } from 'react'

export default class TodoItem extends Component {
  render() {
    const {title, handleDelete, handleEdit, disabled} = this.props;

    return (
      <li className='list-group-item text-capitalize d-flex justify-content-between my-2'>
        <h6 className={disabled ? 'text-muted' : ''}>{title}</h6>

        <div className='todo-icon' style={{ cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.5 : 1 }}>

          <span className={`mx-2 ${disabled ? 'text-muted' : 'text-success'}`} onClick={disabled ? null : handleEdit}>

            <i className='fas fa-pen' />

          </span>

          <span className={`mx-2 ${disabled ? 'text-muted' : 'text-danger'}`} onClick={disabled ? null : handleDelete}>

            <i className='fas fa-trash' />

          </span>

        </div>

      </li>
    )
  }
}
