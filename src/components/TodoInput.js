import React, { Component } from 'react'

export default class TodoInput extends Component {
  render() {
    const {item, handleChange, handleSubmit, editItem, isKycVerified} = this.props
    return (
      <div className='card card-body my-3'>
          <form onSubmit={handleSubmit}>

            <div className='input-group'>

                <div className='input-group-text bg-primary text-white'>

                  <i className='fas fa-book' />

                </div>

              <input type='text' className='form-control text-capitalize'
              placeholder={isKycVerified ? 'Add A Todo Item' : 'Complete deepidv KYC to enable todo input'}
              value={item}
              onChange={handleChange}
              disabled={!isKycVerified} />

            </div>

            <div className='list-group'>

              <button type='submit'
              disabled={!isKycVerified}
              className={editItem ? "btn btn-sm btn-block btn-success mt-3" :
              "btn btn-sm btn-block btn-primary mt-3"}>

                {editItem ? "Edit Item" : "Add Item"}

              </button>

            </div>

          </form>

      </div>
    )
  }
}
