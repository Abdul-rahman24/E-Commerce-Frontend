import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ProductDetail from './ProductDetail';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  addToCart: vi.fn(),
  fetchProducts: vi.fn(),
}));

describe('ProductDetail Component', () => {
  const mockProduct = {
    id: 'prod-1',
    name: 'Pro Noise Cancelling Headphones',
    price: '199.99',
    stock: 20,
    category: 'Electronics',
    description: 'High fidelity sound with zero latency.'
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    apiService.fetchProducts.mockResolvedValue({ data: [] });
  });

  it('renders product details accurately', () => {
    render(<ProductDetail product={mockProduct} onBack={() => {}} />);

    expect(screen.getByText('Pro Noise Cancelling Headphones')).toBeInTheDocument();
    expect(screen.getByText('$199.99')).toBeInTheDocument();
    expect(screen.getByText('High fidelity sound with zero latency.')).toBeInTheDocument();
  });

  it('adjusts quantity on button clicks', () => {
    render(<ProductDetail product={mockProduct} onBack={() => {}} />);

    const incrementBtn = screen.getByText('+');
    const decrementBtn = screen.getByText('-');

    fireEvent.click(incrementBtn);
    expect(screen.getByText('2')).toBeInTheDocument();

    fireEvent.click(decrementBtn);
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('triggers addToCart API call on button click', async () => {
    const handleCartSuccess = vi.fn();
    apiService.addToCart.mockResolvedValueOnce({ success: true });

    render(<ProductDetail product={mockProduct} onBack={() => {}} onAddToCartSuccess={handleCartSuccess} />);

    const addToCartBtn = screen.getByRole('button', { name: /Add 1 to Cart/i });
    fireEvent.click(addToCartBtn);

    await waitFor(() => {
      expect(apiService.addToCart).toHaveBeenCalledWith('prod-1', 1);
      expect(handleCartSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it('triggers onBack callback when back button is clicked', () => {
    const handleBack = vi.fn();
    render(<ProductDetail product={mockProduct} onBack={handleBack} />);

    fireEvent.click(screen.getByText('Back to Catalog'));
    expect(handleBack).toHaveBeenCalledTimes(1);
  });
});