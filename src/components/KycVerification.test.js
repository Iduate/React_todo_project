import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import KycVerification from './KycVerification';
import * as deepidvService from '../services/deepidv';

jest.mock('../services/deepidv');

describe('KycVerification component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders verification form initially', () => {
    render(<KycVerification />);
    expect(screen.getByText('deepidv KYC Verification')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter email for KYC verification')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Verify Identity' })).toBeInTheDocument();
  });

  test('calls createVerificationSession on form submit', async () => {
    const handleStatusChange = jest.fn();
    deepidvService.createVerificationSession.mockResolvedValueOnce({
      id: 'sess_abc',
      status: 'pending',
    });

    render(<KycVerification onStatusChange={handleStatusChange} />);

    const input = screen.getByPlaceholderText('Enter email for KYC verification');
    fireEvent.change(input, { target: { value: 'user@example.com' } });

    const button = screen.getByRole('button', { name: 'Verify Identity' });
    fireEvent.click(button);

    await waitFor(() => {
      expect(deepidvService.createVerificationSession).toHaveBeenCalledWith({
        email: 'user@example.com',
      });
      expect(handleStatusChange).toHaveBeenCalledWith('pending', {
        id: 'sess_abc',
        status: 'pending',
      });
    });
  });
});
