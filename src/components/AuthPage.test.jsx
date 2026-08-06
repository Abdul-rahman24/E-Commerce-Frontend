import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import AuthPage from './AuthPage';
import * as cognitoService from '../services/cognito';

vi.mock('../services/cognito', () => ({
  signInUser: vi.fn(),
  signUpUser: vi.fn(),
  confirmOtp: vi.fn(),
}));

describe('AuthPage Component', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders sign in view by default', () => {
    render(<AuthPage onAuthSuccess={() => {}} />);
    expect(screen.getByText('Sign in to your account')).toBeInTheDocument();
  });

  it('switches to sign up view on button click', () => {
    render(<AuthPage onAuthSuccess={() => {}} />);
    const toggleButton = screen.getByText(/Create an account/i);
    fireEvent.click(toggleButton);
    expect(screen.getByText('Create your customer account')).toBeInTheDocument();
  });

  it('handles sign in submission successfully', async () => {
    const handleAuthSuccess = vi.fn();
    cognitoService.signInUser.mockResolvedValueOnce({ success: true });

    // FIX: Extract container to use standard DOM query selectors
    const { container } = render(<AuthPage onAuthSuccess={handleAuthSuccess} />);

    const emailInput = container.querySelector('input[name="email"]');
    const passwordInput = container.querySelector('input[name="password"]');

    fireEvent.change(emailInput, { target: { value: 'user@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'Password123!' } });
    
    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(cognitoService.signInUser).toHaveBeenCalledWith('user@test.com', 'Password123!');
      expect(handleAuthSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it('handles sign up and transitions to OTP confirmation view', async () => {
    cognitoService.signUpUser.mockResolvedValueOnce({ success: true });

    render(<AuthPage onAuthSuccess={() => {}} />);
    fireEvent.click(screen.getByText(/Create an account/i));

    fireEvent.change(screen.getByPlaceholderText(/Syed Abdul Rahman/i), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByPlaceholderText(/\+91 98765 43210/i), { target: { value: '+919999999999' } });
    fireEvent.change(screen.getByPlaceholderText(/Chennai, India/i), { target: { value: 'Chennai, India' } });
    fireEvent.change(screen.getByPlaceholderText(/Street address/i), { target: { value: '123 Main St' } });
    fireEvent.change(screen.getByPlaceholderText(/you@example.com/i), { target: { value: 'john@example.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Min 8 chars/i), { target: { value: 'Pass1234!' } });

    fireEvent.click(screen.getByRole('button', { name: /Create Account/i }));

    await waitFor(() => {
      expect(cognitoService.signUpUser).toHaveBeenCalledWith('john@example.com', 'Pass1234!');
      expect(screen.getByText('Verify your email address')).toBeInTheDocument();
    });
  });
});