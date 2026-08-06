import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SearchBar from './SearchBar';

describe('SearchBar Component', () => {
  it('renders search input field correctly', () => {
    render(<SearchBar onSearch={() => {}} />);
    const input = screen.getByPlaceholderText(/search/i);
    expect(input).toBeInTheDocument();
  });

  it('updates input value on user typing', () => {
    render(<SearchBar onSearch={() => {}} />);
    const input = screen.getByPlaceholderText(/search/i);
    fireEvent.change(input, { target: { value: 'laptop' } });
    expect(input.value).toBe('laptop');
  });

  // 💡 UPDATED TEST: Now handles the 300ms debounce and the object payload
  it('triggers search callback with debounce and correct payload', async () => {
    const handleSearch = vi.fn();
    render(<SearchBar onSearch={handleSearch} />);
    const input = screen.getByPlaceholderText(/search/i);
    
    // User types 'phone'
    fireEvent.change(input, { target: { value: 'phone' } });
    
    // Wait for the 300ms setTimeout inside the useEffect to finish
    await waitFor(() => {
      expect(handleSearch).toHaveBeenCalledWith({
        query: 'phone',
        category: 'ALL',
        minPrice: '',
        maxPrice: '',
        inStock: false,
        sortBy: ''
      });
    }, { timeout: 500 }); // Allow up to 500ms for the 300ms timer to clear
  });
});