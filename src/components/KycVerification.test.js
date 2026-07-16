import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import KycVerification from './KycVerification';

describe('KycVerification Component', () => {
  let originalOpen;

  beforeAll(() => {
    originalOpen = window.open;
    window.open = jest.fn();
  });

  afterAll(() => {
    window.open = originalOpen;
  });

  beforeEach(() => {
    // Clear environment variables before each test
    delete process.env.REACT_APP_DEEPIDV_API_KEY;
    delete process.env.REACT_APP_DEEPIDV_API_URL;
    jest.clearAllMocks();
  });

  test('renders the KYC introduction and start button', () => {
    render(<KycVerification />);
    expect(screen.getByText(/Identity Verification \(KYC\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Start KYC Onboarding/i)).toBeInTheDocument();
  });

  test('shows warning when starting without API Key configured', async () => {
    render(<KycVerification />);
    const startButton = screen.getByText(/Start KYC Onboarding/i);
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(screen.getByText(/DeepIDV API Key is not set in environment variables/i)).toBeInTheDocument();
    });
  });

  test('calls API when key is configured', async () => {
    process.env.REACT_APP_DEEPIDV_API_KEY = 'test_key_123';
    process.env.REACT_APP_DEEPIDV_API_URL = 'https://api.example.com';

    const mockFetch = jest.fn().mockImplementation(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          id: 'sess_test_999',
          status: 'PENDING',
          verificationUrl: 'https://verify.example.com/test'
        })
      })
    );
    global.fetch = mockFetch;

    render(<KycVerification />);
    const startButton = screen.getByText(/Start KYC Onboarding/i);
    fireEvent.click(startButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        'https://api.example.com/v1/sessions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            'Authorization': 'Bearer test_key_123'
          })
        })
      );
    });
  });
});
