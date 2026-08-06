import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import PaymentModal from './PaymentModal';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  processPayment: vi.fn(),
}));

describe('PaymentModal Component', () => {
  const mockOrder = { order_id: 'ORD-999', total_amount: 250.00 };
  const mockCartItems = [{ product_id: 'p1', name: 'Smartwatch', price: 250.00, quantity: 1 }];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders payment gateway modal with order summary', () => {
    render(
      <PaymentModal
        order={mockOrder}
        cartItems={mockCartItems}
        estDelivery="Fri, Aug 10"
        address="Chennai, India"
        onClose={() => {}}
        onPaymentSuccess={() => {}}
      />
    );

    expect(screen.getByText('IDP Secure Gateway')).toBeInTheDocument();
    // FIX: $250.00 appears in the header and the line items
    expect(screen.getAllByText('$250.00').length).toBeGreaterThan(0);
    expect(screen.getByText('Chennai, India')).toBeInTheDocument();
  });

  it('allows changing payment methods', () => {
    render(
      <PaymentModal
        order={mockOrder}
        cartItems={mockCartItems}
        estDelivery="Fri, Aug 10"
        address="Chennai, India"
        onClose={() => {}}
        onPaymentSuccess={() => {}}
      />
    );

    const upiOption = screen.getByText('📱 UPI / QR');
    fireEvent.click(upiOption);

    expect(screen.getByText('[DYNAMIC UPI QR]')).toBeInTheDocument();
  });

  it('processes payment successfully when Pay Now is clicked', async () => {
    const handleSuccess = vi.fn();
    apiService.processPayment.mockResolvedValueOnce({ success: true, transaction_id: 'TXN-123' });

    render(
      <PaymentModal
        order={mockOrder}
        cartItems={mockCartItems}
        estDelivery="Fri, Aug 10"
        address="Chennai, India"
        onClose={() => {}}
        onPaymentSuccess={handleSuccess}
      />
    );

    const submitBtn = screen.getByRole('button', { name: /Authorize Payment/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(apiService.processPayment).toHaveBeenCalledWith('ORD-999', 250.00, 'CREDIT_CARD');
      expect(handleSuccess).toHaveBeenCalledWith({ success: true, transaction_id: 'TXN-123' });
    }, { timeout: 2500 });
  });

  it('triggers onClose when cancel button is clicked', () => {
    const handleClose = vi.fn();
    render(
      <PaymentModal
        order={mockOrder}
        cartItems={mockCartItems}
        estDelivery="Fri, Aug 10"
        address="Chennai, India"
        onClose={handleClose}
        onPaymentSuccess={() => {}}
      />
    );

    fireEvent.click(screen.getByText('✕ Cancel Checkout'));
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});