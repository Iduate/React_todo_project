import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import KycVerification from './KycVerification';
import * as deepidvService from '../services/deepidvService';

jest.mock('../services/deepidvService');

describe('KycVerification component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders initial unverified state and deepidv header', () => {
    render(<KycVerification />);
    expect(screen.getByRole('heading', { name: /deepidv KYC verification/i })).toBeInTheDocument();
    expect(screen.getByText(/UNVERIFIED/i)).toBeInTheDocument();
  });

  it('submits form and triggers session creation', async () => {
    const mockSession = {
      id: 'sess_999',
      status: 'PENDING',
      url: 'https://verify.deepidv.com/999'
    };
    deepidvService.createKycSession.mockResolvedValueOnce(mockSession);

    const onStatusChange = jest.fn();
    render(<KycVerification onStatusChange={onStatusChange} />);

    fireEvent.change(screen.getByPlaceholderText(/Enter applicant email/i), {
      target: { value: 'user@example.com' }
    });
    fireEvent.change(screen.getByPlaceholderText(/Enter applicant phone/i), {
      target: { value: '555-0100' }
    });

    fireEvent.click(screen.getByRole('button', { name: /Start deepidv KYC verification/i }));

    await waitFor(() => {
      expect(deepidvService.createKycSession).toHaveBeenCalledWith({
        email: 'user@example.com',
        phone: '555-0100'
      });
      expect(onStatusChange).toHaveBeenCalledWith('PENDING', mockSession);
    });

    expect(screen.getByText(/sess_999/i)).toBeInTheDocument();
  });
});
