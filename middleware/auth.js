const jwt = require('jsonwebtoken');
const User = require('../models/User');

const buildPermissions = (user) => {
  const permissions = new Set();

  if (user?.directPermissions?.length) {
    user.directPermissions.forEach((perm) => permissions.add(perm));
  }

  if (user?.adminInfo?.permissions?.length) {
    user.adminInfo.permissions.forEach((perm) => permissions.add(perm));
  }

  if (user?.roles?.length) {
    user.roles.forEach((role) => {
      if (role?.status && role.status !== 'Active') return;
      if (role?.permissions?.length) {
        role.permissions.forEach((perm) => permissions.add(perm));
      }
      if (role?.name) {
        permissions.add(`ROLE_${role.name.toUpperCase().replace(/\s+/g, '_')}`);
      }
    });
  }

  if (user?.role) {
    permissions.add(`ROLE_${user.role.toUpperCase()}`);
  }

  return permissions;
};

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id)
      .select('-password')
      .populate('roles', 'name permissions status isSystem');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Account is not active.'
      });
    }

    req.user = user;
    req.userPermissions = buildPermissions(user);
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token.'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired.'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error in authentication.'
    });
  }
};

// Role-based authorization middleware
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. User not authenticated.'
      });
    }

    const normalizedRoles = roles.map((role) => role.toLowerCase());
    const directRole = req.user.role ? req.user.role.toLowerCase() : null;
    const assignedRoles = Array.isArray(req.user.roles)
      ? req.user.roles.map((role) => role?.name?.toLowerCase()).filter(Boolean)
      : [];

    if (!normalizedRoles.includes(directRole) && !assignedRoles.some((role) => normalizedRoles.includes(role))) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

// Permission-based authorization for admins
const requirePermission = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. User not authenticated.'
      });
    }

    if (!req.userPermissions) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Permission set missing.'
      });
    }

    if (req.userPermissions.has('Full Access') || req.userPermissions.has('FULL_ACCESS')) {
      return next();
    }

    if (!req.userPermissions.has(permission)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Permission '${permission}' required.`
      });
    }

    next();
  };
};

module.exports = {
  auth,
  authorize,
  requirePermission
};
