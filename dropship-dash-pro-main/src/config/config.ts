// Configuration file for the dropship dashboard
export const config = {
  // API Configuration
  api: {
    baseUrl: 'http://localhost:5000/api', // Hardcoded for now
    timeout: 10000, // 10 seconds
  },
  
  // App Configuration
  app: {
    name: 'Dropship Dash Pro',
    version: '1.0.0',
    description: 'Professional dropshipping management dashboard',
  },
  
  // Feature Flags
  features: {
    enableAnalytics: true,
    enableNotifications: true,
    enableExport: true,
  },
  
  // Pagination
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },
  
  // Date Formatting
  dateFormat: 'MMM dd, yyyy',
  timeFormat: 'HH:mm:ss',
  
  // Currency
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
};

export default config;
