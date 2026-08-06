import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ProductList from './ProductList';
import * as apiService from '../services/api';

vi.mock('../services/api', () => ({
  fetchProducts: vi.fn(),
  addToCart: vi.fn(),
  searchCatalog: vi.fn(),
}));

describe('ProductList Component', () => {
  const mockProducts = [
    { id: 'p1', name: 'Mechanical Keyboard', price: 89.99, category: 'Peripherals', stock: 10 },
    { id: 'p2', name: 'Gaming Mouse', price: 49.99, category: 'Peripherals', stock: 15 }
  ];

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches and displays products on mount', async () => {
    // FIX: Use mockResolvedValue so it survives the SearchBar's re-trigger
    apiService.fetchProducts.mockResolvedValue({ data: mockProducts });

    render(<ProductList />);

    await waitFor(() => {
      // FIX: Use getAllByText because products appear in the slider & grid
      expect(screen.getAllByText('Mechanical Keyboard').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Gaming Mouse').length).toBeGreaterThan(0);
    });
  });

  it('triggers onProductClick when a product card is clicked', async () => {
    const handleProductClick = vi.fn();
    apiService.fetchProducts.mockResolvedValue({ data: mockProducts });

    render(<ProductList onProductClick={handleProductClick} />);

    await waitFor(() => {
      // Find and click the actual button that holds the onClick handler
      const shopNowButtons = screen.getAllByText('Shop Now →');
      
      // Click the button for the first featured product (Mechanical Keyboard)
      fireEvent.click(shopNowButtons[0]);
      
      expect(handleProductClick).toHaveBeenCalledWith(mockProducts[0]);
    });
  });
});