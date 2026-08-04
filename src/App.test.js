import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';
import * as deepidvService from './services/deepidvService';

jest.mock('./services/deepidvService');

describe('App with deepidv KYC Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.open = jest.fn();
  });

  test('renders deepidv KYC verification component and gates task addition when unverified', () => {
    render(<App />);

    expect(screen.getByText(/deepidv KYC verification/i)).toBeInTheDocument();
    expect(screen.getByText(/deepidv unverified/i)).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Add A Todo Item/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    fireEvent.change(input, { target: { value: 'Buy groceries' } });
    fireEvent.click(addButton);

    expect(
      screen.getByText(/deepidv KYC verification is required before adding tasks/i)
    ).toBeInTheDocument();
  });

  test('triggers deepidv session creation and updates state on verification callback', async () => {
    deepidvService.createVerificationSession.mockResolvedValueOnce({
      id: 'test_session_123',
      status: 'PENDING',
      verification_url: 'https://verify.deepidv.com/test_session_123',
    });

    deepidvService.processVerificationCallback.mockImplementation((data, callback) => {
      const status = data.status || 'PENDING';
      if (typeof callback === 'function') {
        callback({ sessionId: data.id, status });
      }
      return status;
    });

    render(<App />);

    const emailInput = screen.getByPlaceholderText(/Enter email for deepidv verification/i);
    const startButton = screen.getByRole('button', { name: /Start deepidv KYC/i });

    fireEvent.change(emailInput, { target: { value: 'user@example.com' } });
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(deepidvService.createVerificationSession).toHaveBeenCalledWith({
        email: 'user@example.com',
      });
    });

    expect(screen.getByText(/deepidv verification pending/i)).toBeInTheDocument();
  });

  test('allows task creation once deepidv KYC verification is complete', async () => {
    deepidvService.createVerificationSession.mockResolvedValueOnce({
      id: 'test_session_456',
      status: 'VERIFIED',
    });

    deepidvService.processVerificationCallback.mockImplementation((data, callback) => {
      if (typeof callback === 'function') {
        callback({ sessionId: data.id, status: 'VERIFIED' });
      }
      return 'VERIFIED';
    });

    render(<App />);

    const emailInput = screen.getByPlaceholderText(/Enter email for deepidv verification/i);
    const startButton = screen.getByRole('button', { name: /Start deepidv KYC/i });

    fireEvent.change(emailInput, { target: { value: 'verified@example.com' } });
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(screen.getByText(/deepidv verified/i)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/Add A Todo Item/i);
    const addButton = screen.getByRole('button', { name: /Add Item/i });

    fireEvent.change(input, { target: { value: 'Secure task' } });
    fireEvent.click(addButton);

    expect(
      screen.queryByText(/deepidv KYC verification is required before adding tasks/i)
    ).not.toBeInTheDocument();
    expect(screen.getByText('Secure task')).toBeInTheDocument();
  });
});
