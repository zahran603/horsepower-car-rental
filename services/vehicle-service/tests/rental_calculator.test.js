const {
  calculateRentalCost
} = require('../modules/rental_calculator');

describe('calculateRentalCost', () => {
  test('calculates cost for one rental day', () => {
    expect(calculateRentalCost(150, 1)).toBe(150);
  });

  test('calculates cost for multiple rental days', () => {
    expect(calculateRentalCost(150, 2)).toBe(300);
  });

  test('accepts a database price stored as a string', () => {
    expect(calculateRentalCost('200.00', 3)).toBe(600);
  });

  test('preserves two-decimal precision', () => {
    expect(calculateRentalCost(99.99, 2)).toBe(199.98);
  });

  test('rejects a zero daily rate', () => {
    expect(() => calculateRentalCost(0, 2))
      .toThrow('Daily rate must be greater than zero');
  });

  test('rejects a negative daily rate', () => {
    expect(() => calculateRentalCost(-100, 2))
      .toThrow('Daily rate must be greater than zero');
  });

  test('rejects a zero-day rental', () => {
    expect(() => calculateRentalCost(150, 0))
      .toThrow('Number of days must be a positive integer');
  });

  test('rejects a negative rental duration', () => {
    expect(() => calculateRentalCost(150, -2))
      .toThrow('Number of days must be a positive integer');
  });

  test('rejects a partial rental day', () => {
    expect(() => calculateRentalCost(150, 1.5))
      .toThrow('Number of days must be a positive integer');
  });

  test('rejects invalid price text', () => {
    expect(() => calculateRentalCost('invalid', 2))
      .toThrow('Daily rate must be greater than zero');
  });
});