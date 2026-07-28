function calculateRentalCost(dailyRate, numberOfDays) {
  const rate = Number(dailyRate);
  const days = Number(numberOfDays);

  if (!Number.isFinite(rate) || rate <= 0) {
    throw new Error('Daily rate must be greater than zero');
  }

  if (!Number.isInteger(days) || days <= 0) {
    throw new Error('Number of days must be a positive integer');
  }

  return Number((rate * days).toFixed(2));
}

module.exports = {
  calculateRentalCost
};