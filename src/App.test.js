import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import React from 'react';
import App from './App';

describe('KYC Onboarding Flow in React Todo App', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  test('renders the KYC onboarding component by default when unverified', () => {
    render(<App />);

    // Check if deepidv KYC panel is shown
    expect(screen.getByText(/Identity Verification/i)).toBeInTheDocument();
    expect(screen.getByText(/Start Verification Flow/i)).toBeInTheDocument();

    // Ensure todo input is NOT shown (gated)
    expect(screen.queryByPlaceholderText(/Add A Todo Item/i)).not.toBeInTheDocument();
  });

  test('shows validation error when starting verification without consent', () => {
    render(<App />);

    // Fill out form
    fireEvent.change(screen.getByPlaceholderText(/First Name/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByPlaceholderText(/Last Name/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByPlaceholderText(/email@example.com/i), { target: { value: 'john.doe@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/\+1234567890/i), { target: { value: '+15555555555' } });

    // Submit form without checking consent checkbox
    fireEvent.click(screen.getByRole('button', { name: /Start Verification Flow/i }));

    // Should display validation error
    expect(screen.getByText(/You must consent to the identity verification process/i)).toBeInTheDocument();
  });

  test('initiates deepidv sandbox verification and allows simulation of success', async () => {
    render(<App />);

    // Fill form and check consent
    fireEvent.change(screen.getByPlaceholderText(/First Name/i), { target: { value: 'John' } });
    fireEvent.change(screen.getByPlaceholderText(/Last Name/i), { target: { value: 'Doe' } });
    fireEvent.change(screen.getByPlaceholderText(/email@example.com/i), { target: { value: 'john.doe@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/\+1234567890/i), { target: { value: '+15555555555' } });
    fireEvent.click(screen.getByRole('checkbox'));

    // Start flow
    fireEvent.click(screen.getByRole('button', { name: /Start Verification Flow/i }));

    // Should load the Sandbox simulation panel
    await waitFor(() => {
      expect(screen.getByText(/deepidv Simulation Sandbox/i)).toBeInTheDocument();
    });

    // Simulate approval
    fireEvent.click(screen.getByRole('button', { name: /Simulate Document Approved/i }));

    // Todo application should now be unlocked and render todo components
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/Add A Todo Item/i)).toBeInTheDocument();
    });
  });
});
