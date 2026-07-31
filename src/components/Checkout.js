import React, { Component } from 'react';
import { verifyIdentityBeforeCheckout } from '../services/deepidv';

export default class Checkout extends Component {
  state = {
    verifying: false,
    verified: false,
    error: null,
    checkoutComplete: false,
    email: '',
  };

  handleEmailChange = (e) => {
    this.setState({ email: e.target.value });
  };

  handleCheckout = async (e) => {
    if (e) e.preventDefault();
    const { items } = this.props;
    if (!items || items.length === 0) {
      this.setState({ error: 'Cart is empty' });
      return;
    }

    this.setState({ verifying: true, error: null });

    try {
      const verification = await verifyIdentityBeforeCheckout({
        email: this.state.email || 'customer@example.com',
        externalId: `checkout_${Date.now()}`,
      });

      this.setState({
        verifying: false,
        verified: verification.verified,
        checkoutComplete: true,
      });

      if (this.props.onCheckoutSuccess) {
        this.props.onCheckoutSuccess(verification);
      }
    } catch (err) {
      this.setState({
        verifying: false,
        error: err.message || 'deepidv identity verification failed',
      });
    }
  };

  render() {
    const { items } = this.props;
    const { verifying, verified, error, checkoutComplete, email } = this.state;

    return (
      <div className="card card-body my-3">
        <h4 className="text-center">Checkout</h4>
        {items && items.length > 0 ? (
          <div>
            <div className="mb-3">
              <label htmlFor="checkout-email" className="form-label">
                Email for deepidv identity verification
              </label>
              <input
                type="email"
                id="checkout-email"
                className="form-control"
                placeholder="Enter email for verification"
                value={email}
                onChange={this.handleEmailChange}
              />
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {checkoutComplete && (
              <div className="alert alert-success" role="alert">
                {verified
                  ? 'deepidv identity verification verified. Checkout completed!'
                  : 'deepidv identity verification session created. Please complete verification.'}
              </div>
            )}

            <button
              type="button"
              className="btn btn-sm btn-block btn-success mt-2"
              onClick={this.handleCheckout}
              disabled={verifying}
            >
              {verifying
                ? 'Verifying deepidv identity...'
                : 'Verify deepidv identity & Checkout'}
            </button>
          </div>
        ) : (
          <p className="text-muted text-center">No items to checkout</p>
        )}
      </div>
    );
  }
}
