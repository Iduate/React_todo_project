import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import App from './App';

describe('App Component with deepidv Integration', () => {
  test('renders Todo list and deepidv onboarding flow side-by-side', () => {
    render(<App />);
    expect(screen.getByText('todo input')).toBeInTheDocument();
    expect(screen.getByText('todo list')).toBeInTheDocument();
    expect(screen.getByText('deepidv KYC Onboarding')).toBeInTheDocument();
  });
});
