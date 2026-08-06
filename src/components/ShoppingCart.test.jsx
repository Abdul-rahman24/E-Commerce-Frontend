import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ShoppingCart from './ShoppingCart';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  fetchCart: vi.fn(),
  removeFromCart: vi.fn(),
  checkoutCart: vi.fn(),
  fetchProducts: vi.fn(),
}));

describe('ShoppingCart Component', () => {
  const mockCart = {
    items: [{ product_id: 'p1', name: 'Mechanical Keyboard', price: 89.99, quantity: 2 }]
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    apiService.fetchProducts.mockResolvedValue({ data: [] });
  });

  it('renders empty cart state when cart has no items', async () => {
    apiService.fetchCart.mockResolvedValueOnce({ items: [] });

    render(<ShoppingCart onBackToShopping={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Your cart is completely empty')).toBeInTheDocument();
    });
  });

  it('renders cart items and calculates total price', async () => {
    apiService.fetchCart.mockResolvedValueOnce(mockCart);

    render(<ShoppingCart onBackToShopping={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Mechanical Keyboard')).toBeInTheDocument();
      // FIX: Use getAllByText because $179.98 appears twice (line item & total)
      expect(screen.getAllByText('$179.98').length).toBeGreaterThan(0);
    });
  });

  it('handles item removal from cart', async () => {
    apiService.fetchCart.mockResolvedValue(mockCart);
    apiService.removeFromCart.mockResolvedValueOnce({ success: true });

    render(<ShoppingCart onBackToShopping={() => {}} />);

    await waitFor(() => {
      const removeBtn = screen.getByText('Remove');
      fireEvent.click(removeBtn);
      expect(apiService.removeFromCart).toHaveBeenCalledWith('p1');
    });
  });

  it('initiates checkout process on button click', async () => {
    apiService.fetchCart.mockResolvedValueOnce(mockCart);
    apiService.checkoutCart.mockResolvedValueOnce({ order_id: 'ORD-555', total_amount: 179.98 });

    render(<ShoppingCart onBackToShopping={() => {}} />);

    await waitFor(() => {
      const checkoutBtn = screen.getByRole('button', { name: /Proceed to Checkout/i });
      fireEvent.click(checkoutBtn);
      expect(apiService.checkoutCart).toHaveBeenCalledTimes(1);
    });
  });
});