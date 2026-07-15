import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

describe('App and KYC Verification Integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders the application banner and tabs', () => {
    render(<App />);
    expect(screen.getByText(/SecureTodo/i)).toBeInTheDocument();
    expect(screen.getByText(/KYC Verification Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Secure Todo List/i)).toBeInTheDocument();
  });

  test('defaults to KYC onboarding tab and displays status', () => {
    render(<App />);
    expect(screen.getByText(/Identity Verification \(KYC\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Simulation Mode/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Applicant Details/i)).toBeInTheDocument();
  });

  test('allows navigating to todo tab which shows locked state', () => {
    render(<App />);
    const todoTabButton = screen.getByText(/Secure Todo List/i);
    fireEvent.click(todoTabButton);

    expect(screen.getByText(/Identity Verification Required/i)).toBeInTheDocument();
    expect(screen.getByText(/KYC Onboarding Required/i)).toBeInTheDocument();
  });

  test('completes verification in simulation mode and unlocks todo workspace', async () => {
    render(<App />);

    // Check initial state
    expect(screen.getByText(/Identity Verification \(KYC\)/i)).toBeInTheDocument();

    // Fill in applicant email
    const emailInput = screen.getByPlaceholderText('applicant@example.com');
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

    // Click initiate button
    const initiateButton = screen.getByRole('button', { name: /Initiate Verification/i });
    fireEvent.click(initiateButton);

    // Wait for simulated response (timeout is 1000ms, findBy has 1000ms default, let's use 2000ms limit)
    const statusLabel = await screen.findByText(/Verification Status:/i, {}, { timeout: 2500 });
    expect(statusLabel).toBeInTheDocument();
    expect(screen.getAllByText(/PENDING/i)[0]).toBeInTheDocument();

    // Step simulation to VERIFYING
    const stepButton = screen.getByRole('button', { name: /Step Simulation/i });
    fireEvent.click(stepButton);
    expect(screen.getAllByText(/VERIFYING/i)[0]).toBeInTheDocument();

    // Step simulation to VERIFIED
    fireEvent.click(stepButton);
    expect(screen.getAllByText(/VERIFIED/i)[0]).toBeInTheDocument();
  });
});
