
export const currencies = [
  // Major Currencies
  { name: 'United States Dollar', code: 'USD', symbol: '$' },
  { name: 'Euro', code: 'EUR', symbol: '€' },
  { name: 'Japanese Yen', code: 'JPY', symbol: '¥' },
  { name: 'British Pound Sterling', code: 'GBP', symbol: '£' },
  { name: 'Australian Dollar', code: 'AUD', symbol: 'A$' },
  { name: 'Canadian Dollar', code: 'CAD', symbol: 'C$' },
  { name: 'Swiss Franc', code: 'CHF', symbol: 'CHF' },
  { name: 'Chinese Yuan', code: 'CNY', symbol: '¥' },
  { name: 'Indian Rupee', code: 'INR', symbol: '₹' },

  // Middle Eastern Currencies
  { name: 'United Arab Emirates Dirham', code: 'AED', symbol: 'د.إ' },
  { name: 'Saudi Riyal', code: 'SAR', symbol: '﷼' },
  { name: 'Qatari Riyal', code: 'QAR', symbol: '﷼' },
  { name: 'Kuwaiti Dinar', code: 'KWD', symbol: 'K.D.' },
  { name: 'Bahraini Dinar', code: 'BHD', symbol: '.د.ب' },
  { name: 'Omani Rial', code: 'OMR', symbol: '﷼' },
  { name: 'Egyptian Pound', code: 'EGP', symbol: 'E£' },
  { name: 'Israeli New Shekel', code: 'ILS', symbol: '₪' },
  { name: 'Jordanian Dinar', code: 'JOD', symbol: 'JD' },
  { name: 'Lebanese Pound', code: 'LBP', symbol: 'L£' },
  { name: 'Turkish Lira', code: 'TRY', symbol: '₺' },
  { name: 'Iranian Rial', code: 'IRR', symbol: '﷼' },
  
  // Asian Currencies
  { name: 'Singapore Dollar', code: 'SGD', symbol: 'S$' },
  { name: 'Hong Kong Dollar', code: 'HKD', symbol: 'HK$' },
  { name: 'South Korean Won', code: 'KRW', symbol: '₩' },
  { name: 'Malaysian Ringgit', code: 'MYR', symbol: 'RM' },
  { name: 'Indonesian Rupiah', code: 'IDR', symbol: 'Rp' },
  { name: 'Philippine Peso', code: 'PHP', symbol: '₱' },
  { name: 'Thai Baht', code: 'THB', symbol: '฿' },
  { name: 'Vietnamese Dong', code: 'VND', symbol: '₫' },
  { name: 'Pakistani Rupee', code: 'PKR', symbol: '₨' },
  { name: 'Bangladeshi Taka', code: 'BDT', symbol: '৳' },
  { name: 'Sri Lankan Rupee', code: 'LKR', symbol: 'Rs' },
  { name: 'Nepalese Rupee', code: 'NPR', symbol: '₨' },
  { name: 'Taiwan New Dollar', code: 'TWD', symbol: 'NT$' },
  { name: 'Kazakhstani Tenge', code: 'KZT', symbol: '₸' },
  { name: 'Uzbekistani Som', code: 'UZS', symbol: 'soʻm' },

  // Other Major Currencies
  { name: 'Russian Ruble', code: 'RUB', symbol: '₽' },
  { name: 'Brazilian Real', code: 'BRL', symbol: 'R$' },
  { name: 'Mexican Peso', code: 'MXN', symbol: '$' },
  { name: 'South African Rand', code: 'ZAR', symbol: 'R' },
  { name: 'New Zealand Dollar', code: 'NZD', symbol: 'NZ$' },
  { name: 'Swedish Krona', code: 'SEK', symbol: 'kr' },
  { name: 'Norwegian Krone', code: 'NOK', symbol: 'kr' },
  { name: 'Danish Krone', code: 'DKK', symbol: 'kr' },
  { name: 'Polish Złoty', code: 'PLN', symbol: 'zł' },
];

export const getCurrencySymbol = (code: string | undefined | null) => {
    if (!code) return '$';
    const currency = currencies.find(c => c.code === code);
    return currency ? currency.symbol : '$';
}
