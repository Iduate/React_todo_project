import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import deepidvVerification from './deepidvVerification';

describe('deepidvVerification Component', () => {
  beforeEach(() => {
    // Clear env vars to default to simulation mode
    delete process.env.REACT_APP_deepidv_api_key;
  });

  test('renders the component with correct elements', () => {
    render(React.createElement(deepidvVerification));
    expect(screen.getByText('deepidv KYC Onboarding')).toBeInTheDocument();
    expect(screen.getByText(/running in/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Applicant Email *')).toBeInTheDocument();
    expect(screen.getByLabelText('Applicant Phone (Optional)')).toBeInTheDocument();
  });

  test('allows typing email and submitting form', async () => {
    render(React.createElement(deepidvVerification));
    const emailInput = screen.getByLabelText('Applicant Email *');
    const submitButton = screen.getByRole('button', { name: /start deepidv verification/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.click(submitButton);

    expect(screen.getByText(/starting deepidv verification/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('✓ Verification Session Created')).toBeInTheDocument();
    });

    expect(screen.getByText('PENDING')).toBeInTheDocument();
  });
});
