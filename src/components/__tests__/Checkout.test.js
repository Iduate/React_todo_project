import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import Checkout from '../Checkout';
import * as deepidvService from '../../services/deepidv';

jest.mock('../../services/deepidv');

describe('Checkout Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders disabled/empty message when no items in cart', () => {
    render(<Checkout items={[]} />);
    expect(screen.getByText(/no items to checkout/i)).toBeInTheDocument();
  });

  test('triggers deepidv identity verification on checkout click with test credential', async () => {
    deepidvService.verifyIdentityBeforeCheckout.mockResolvedValue({
      verified: true,
      sessionId: 'sess_test_123',
    });

    const items = [{ id: 1, item: 'Test Todo' }];
    render(<Checkout items={items} />);

    const button = screen.getByRole('button', { name: /verify deepidv identity & checkout/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(deepidvService.verifyIdentityBeforeCheckout).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'customer@example.com',
        })
      );
    });

    expect(
      screen.getByText(/deepidv identity verification verified\. checkout completed!/i)
    ).toBeInTheDocument();
  });
});
