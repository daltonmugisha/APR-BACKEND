const { body, validationResult } = require('express-validator');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateUserRegistration = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),
  
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail(),
  
  body('phone')
    .matches(/^\+?\d{10,15}$/)
    .withMessage('Please enter a valid phone number'),
  
  body('password')
    .if(body('role').not().equals('guest'))
    .isLength({ min: 10 })
    .withMessage('Password must be at least 10 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/)
    .withMessage('Password must contain uppercase, lowercase, and a number'),
  
  body('role')
    .optional()
    .isIn(['customer', 'beneficiary', 'admin', 'guest'])
    .withMessage('Invalid role'),
  
  body('location.province')
    .trim()
    .notEmpty()
    .withMessage('Province is required'),
  
  body('location.district')
    .trim()
    .notEmpty()
    .withMessage('District is required'),
  
  body('location.fullAddress')
    .trim()
    .notEmpty()
    .withMessage('Full address is required')
    .isLength({ max: 200 })
    .withMessage('Address cannot exceed 200 characters'),
  
  // Beneficiary specific validation
  body('beneficiaryInfo.company')
    .if(body('role').equals('beneficiary'))
    .trim()
    .notEmpty()
    .withMessage('Company name is required for beneficiaries'),
  
  body('beneficiaryInfo.sharePercentage')
    .if(body('role').equals('beneficiary'))
    .isFloat({ min: 1, max: 100 })
    .withMessage('Share percentage must be between 1 and 100'),
  
  body('beneficiaryInfo.investmentAmount')
    .if(body('role').equals('beneficiary'))
    .isFloat({ min: 0 })
    .withMessage('Investment amount must be positive'),
  
  // Admin specific validation
  body('adminInfo.department')
    .if(body('role').equals('admin'))
    .isIn(['Finance', 'Content Management', 'Order Processing', 'Customer Support', 'IT Support'])
    .withMessage('Invalid department'),
  
  handleValidationErrors
];

// User login validation
const validateUserLogin = [
  body('email')
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  
  handleValidationErrors
];

// Jersey creation validation
const validateJerseyCreation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Jersey name is required')
    .isLength({ max: 100 })
    .withMessage('Jersey name cannot exceed 100 characters'),
  
  body('type')
    .isIn(['Jersey', 'Training Kit', 'Fan Wear', 'Accessories'])
    .withMessage('Invalid jersey type'),
  
  body('year')
    .matches(/^\d{4}\/\d{4}$/)
    .withMessage('Year must be in format YYYY/YYYY'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('sizes')
    .isArray({ min: 1 })
    .withMessage('At least one size is required')
    .custom((sizes) => {
      const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
      return sizes.every(size => validSizes.includes(size));
    })
    .withMessage('Invalid size provided'),
  
  body('material')
    .trim()
    .notEmpty()
    .withMessage('Material is required'),
  
  body('fabricType')
    .trim()
    .notEmpty()
    .withMessage('Fabric type is required'),
  
  body('fit')
    .isIn(['Regular', 'Slim', 'Loose'])
    .withMessage('Invalid fit type'),
  
  body('origin')
    .trim()
    .notEmpty()
    .withMessage('Origin is required'),
  
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  
  handleValidationErrors
];

// Order creation validation
const validateOrderCreation = [
  body('customer.name')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required'),
  
  body('customer.email')
    .isEmail()
    .withMessage('Please enter a valid customer email'),
  
  body('customer.phone')
    .matches(/^\+?\d{10,15}$/)
    .withMessage('Please enter a valid customer phone number'),
  
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one item is required'),
  
  body('items.*.jersey')
    .notEmpty()
    .withMessage('Jersey ID is required for each item'),
  
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  
  body('items.*.size')
    .isIn(['XS', 'S', 'M', 'L', 'XL', 'XXL'])
    .withMessage('Invalid size'),
  
  body('items.*.price')
    .isFloat({ min: 0 })
    .withMessage('Price must be positive'),
  
  body('delivery.address.province')
    .trim()
    .notEmpty()
    .withMessage('Delivery province is required'),
  
  body('delivery.address.district')
    .trim()
    .notEmpty()
    .withMessage('Delivery district is required'),
  
  body('delivery.address.fullAddress')
    .trim()
    .notEmpty()
    .withMessage('Full delivery address is required'),
  
  handleValidationErrors
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateJerseyCreation,
  validateOrderCreation,
  handleValidationErrors
};
