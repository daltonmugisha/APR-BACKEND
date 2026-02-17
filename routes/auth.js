const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { auth, authorize } = require('../middleware/auth');
const { validateUserRegistration, validateUserLogin } = require('../middleware/validation');
const { sendTokenResponse, createSampleUsers } = require('../utils/helpers');
const { sendAdminOtpEmail, sendPasswordResetEmail, sendPasswordResetOtpEmail } = require('../utils/email');

const router = express.Router();
const ADMIN_OTP_EXPIRES_MINUTES = 10;
const ADMIN_RESET_OTP_EXPIRES_MINUTES = 10;
const DEMO_ADMIN_ENABLED = String(process.env.DEMO_ADMIN_ENABLED || '').toLowerCase() === 'true';
const DEMO_ADMIN_EMAIL = String(process.env.DEMO_ADMIN_EMAIL || 'admin@apr.rw').toLowerCase();
const DEMO_ADMIN_PASSWORD = String(process.env.DEMO_ADMIN_PASSWORD || 'Admin@2025');
const DEMO_ADMIN_OTP = String(process.env.DEMO_ADMIN_OTP || '123456');

const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');
const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const signAdminOtpChallenge = (userId, email) =>
  jwt.sign(
    { id: String(userId), email, scope: 'admin-otp' },
    process.env.JWT_SECRET,
    { expiresIn: `${ADMIN_OTP_EXPIRES_MINUTES}m` }
  );

const verifyAdminOtpChallenge = (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  if (decoded?.scope !== 'admin-otp') throw new Error('Invalid OTP challenge');
  return decoded;
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', validateUserRegistration, async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, location, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { phone }] 
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or phone already exists'
      });
    }

    // Create user
    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      location,
      role: role || 'customer'
    });

    // Generate token and send response
    sendTokenResponse(user, 201, res);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', validateUserLogin, async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';
    const normalizedEmail = rawEmail.toLowerCase();
    const loginFilter = normalizedEmail.includes('@')
      ? { email: normalizedEmail }
      : { phone: rawEmail };

    // Check if user exists
    const user = await User.findOne(loginFilter).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (user.status !== 'active') {
      return res.status(401).json({
        success: false,
        message: 'Account is not active'
      });
    }

    // Check if password matches
    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Update last login
    await user.updateLastLogin();

    // Generate token and send response
    sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

// @route   POST /api/auth/admin/request-otp
// @desc    Validate superadmin credentials and send OTP via email
// @access  Public
router.post('/admin/request-otp', validateUserLogin, async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';
    const normalizedEmail = rawEmail.toLowerCase();

    // Demo mode: allow a fixed superadmin login without SMTP.
    // IMPORTANT: Use only for local development.
    if (DEMO_ADMIN_ENABLED && normalizedEmail === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASSWORD) {
      let user = await User.findOne({ email: normalizedEmail }).select(
        '+password +security.adminOtpCodeHash +security.adminOtpExpiresAt'
      );
      if (!user) {
        user = await User.create({
          firstName: 'APR',
          lastName: 'Admin',
          email: normalizedEmail,
          phone: '+250788000000',
          password: DEMO_ADMIN_PASSWORD,
          role: 'superadmin',
          status: 'active'
        });
        user = await User.findById(user._id).select('+password +security.adminOtpCodeHash +security.adminOtpExpiresAt');
      } else if (user.role !== 'superadmin') {
        user.role = 'superadmin';
      }

      const otpCode = DEMO_ADMIN_OTP;
      if (!user.security) user.security = {};
      user.security.adminOtpCodeHash = hashOtp(otpCode);
      user.security.adminOtpExpiresAt = new Date(Date.now() + ADMIN_OTP_EXPIRES_MINUTES * 60 * 1000);
      await user.save({ validateBeforeSave: false });

      return res.status(200).json({
        success: true,
        message: 'Demo OTP ready',
        challengeToken: signAdminOtpChallenge(user._id, user.email)
      });
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password +security.adminOtpCodeHash +security.adminOtpExpiresAt');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    if (user.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Access denied. Superadmin privileges required.' });
    }
    if (user.status !== 'active') {
      return res.status(401).json({ success: false, message: 'Account is not active' });
    }

    const passwordOk = await user.comparePassword(password);
    if (!passwordOk) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const otpCode = generateOtp();
    if (!user.security) user.security = {};
    user.security.adminOtpCodeHash = hashOtp(otpCode);
    user.security.adminOtpExpiresAt = new Date(Date.now() + ADMIN_OTP_EXPIRES_MINUTES * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const otpRecipient = (process.env.ADMIN_OTP_TO || user.email || '').trim();
    if (!otpRecipient) {
      return res.status(500).json({
        success: false,
        message: 'OTP recipient email is not configured'
      });
    }

    try {
      await sendAdminOtpEmail({
        to: otpRecipient,
        firstName: user.firstName,
        otpCode,
        expiresMinutes: ADMIN_OTP_EXPIRES_MINUTES
      });
    } catch (emailError) {
      console.error('OTP email send error:', emailError.message);
      return res.status(500).json({
        success: false,
        message: `OTP email delivery failed: ${emailError.message}`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'OTP sent to admin email',
      challengeToken: signAdminOtpChallenge(user._id, user.email)
    });
  } catch (error) {
    console.error('Admin request OTP error:', error);
    return res.status(500).json({ success: false, message: 'Server error during OTP request' });
  }
});

// @route   POST /api/auth/admin/verify-otp
// @desc    Verify OTP and complete superadmin login
// @access  Public
router.post('/admin/verify-otp', async (req, res) => {
  try {
    const otp = String(req.body?.otp || '').trim();
    const challengeToken = String(req.body?.challengeToken || '').trim();

    if (!otp || !challengeToken) {
      return res.status(400).json({ success: false, message: 'OTP and challenge token are required' });
    }

    const decoded = verifyAdminOtpChallenge(challengeToken);
    const user = await User.findById(decoded.id).select('+security.adminOtpCodeHash +security.adminOtpExpiresAt');
    if (!user || user.role !== 'superadmin') {
      return res.status(401).json({ success: false, message: 'Invalid OTP session' });
    }

    // Demo mode fast-path
    if (DEMO_ADMIN_ENABLED && String(user.email || '').toLowerCase() === DEMO_ADMIN_EMAIL) {
      if (otp !== DEMO_ADMIN_OTP) {
        return res.status(401).json({ success: false, message: 'Invalid OTP' });
      }
      user.security.adminOtpCodeHash = undefined;
      user.security.adminOtpExpiresAt = undefined;
      await user.updateLastLogin();
      await user.save({ validateBeforeSave: false });
      return sendTokenResponse(user, 200, res);
    }

    const expiresAt = user.security?.adminOtpExpiresAt ? new Date(user.security.adminOtpExpiresAt).getTime() : 0;
    if (!expiresAt || Date.now() > expiresAt) {
      return res.status(401).json({ success: false, message: 'OTP expired. Request a new code.' });
    }

    const expectedHash = user.security?.adminOtpCodeHash || '';
    if (!expectedHash || hashOtp(otp) !== expectedHash) {
      return res.status(401).json({ success: false, message: 'Invalid OTP' });
    }

    user.security.adminOtpCodeHash = undefined;
    user.security.adminOtpExpiresAt = undefined;
    await user.updateLastLogin();
    await user.save({ validateBeforeSave: false });

    return sendTokenResponse(user, 200, res);
  } catch (error) {
    console.error('Admin verify OTP error:', error);
    return res.status(401).json({ success: false, message: 'Invalid or expired OTP session' });
  }
});

// @route   POST /api/auth/admin/reset/request-otp
// @desc    Send an OTP to confirm setting a new superadmin password (no reset link / no new page)
// @access  Public
router.post('/admin/reset/request-otp', async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const normalizedEmail = rawEmail.toLowerCase();

    if (!normalizedEmail) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+security.adminResetOtpCodeHash +security.adminResetOtpExpiresAt'
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'No user found with this email address' });
    }
    if (user.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Access denied. Superadmin privileges required.' });
    }
    if (user.status !== 'active') {
      return res.status(401).json({ success: false, message: 'Account is not active' });
    }

    const otpCode = generateOtp();
    if (!user.security) user.security = {};
    user.security.adminResetOtpCodeHash = hashOtp(otpCode);
    user.security.adminResetOtpExpiresAt = new Date(Date.now() + ADMIN_RESET_OTP_EXPIRES_MINUTES * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const recipient = (process.env.ADMIN_RESET_TO || process.env.ADMIN_OTP_TO || user.email || '').trim();
    if (!recipient) {
      return res.status(500).json({ success: false, message: 'Reset recipient email is not configured' });
    }

    try {
      await sendPasswordResetOtpEmail({
        to: recipient,
        firstName: user.firstName,
        otpCode,
        expiresMinutes: ADMIN_RESET_OTP_EXPIRES_MINUTES
      });
    } catch (emailError) {
      console.error('Reset OTP email send error:', emailError.message);
      return res.status(500).json({
        success: false,
        message: `Reset OTP email delivery failed: ${emailError.message}`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Reset OTP sent to admin email'
    });
  } catch (error) {
    console.error('Admin reset request OTP error:', error);
    return res.status(500).json({ success: false, message: 'Server error during reset OTP request' });
  }
});

// @route   POST /api/auth/admin/reset/confirm
// @desc    Verify reset OTP and set a new superadmin password
// @access  Public
router.post('/admin/reset/confirm', async (req, res) => {
  try {
    const rawEmail = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const normalizedEmail = rawEmail.toLowerCase();
    const otp = String(req.body?.otp || '').trim();
    const newPassword = String(req.body?.newPassword || '').trim();

    if (!normalizedEmail || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and newPassword are required' });
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+security.adminResetOtpCodeHash +security.adminResetOtpExpiresAt'
    );

    if (!user || user.role !== 'superadmin') {
      return res.status(401).json({ success: false, message: 'Invalid reset session' });
    }

    const expiresAt = user.security?.adminResetOtpExpiresAt
      ? new Date(user.security.adminResetOtpExpiresAt).getTime()
      : 0;
    if (!expiresAt || Date.now() > expiresAt) {
      return res.status(401).json({ success: false, message: 'OTP expired. Request a new code.' });
    }

    const expectedHash = user.security?.adminResetOtpCodeHash || '';
    if (!expectedHash || hashOtp(otp) !== expectedHash) {
      return res.status(401).json({ success: false, message: 'Invalid OTP' });
    }

    user.password = newPassword;
    user.security.adminResetOtpCodeHash = undefined;
    user.security.adminResetOtpExpiresAt = undefined;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Admin reset confirm error:', error);
    return res.status(500).json({ success: false, message: 'Server error during password reset' });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Send password reset email
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: String(email || '').toLowerCase().trim() }).select('+security.passwordResetToken +security.passwordResetExpires');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user found with this email address'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expiresMinutes = 15;

    if (!user.security) user.security = {};
    user.security.passwordResetToken = resetTokenHash;
    user.security.passwordResetExpires = new Date(Date.now() + expiresMinutes * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const baseUrl = (process.env.ADMIN_PORTAL_URL || process.env.FRONTEND_URL || 'http://localhost:3000').trim();
    const resetUrl = `${baseUrl.replace(/\/$/, '')}/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`;

    const recipient = (process.env.ADMIN_RESET_TO || process.env.ADMIN_OTP_TO || user.email || '').trim();
    if (!recipient) {
      return res.status(500).json({ success: false, message: 'Reset recipient email is not configured' });
    }

    try {
      await sendPasswordResetEmail({
        to: recipient,
        firstName: user.firstName,
        resetUrl,
        expiresMinutes
      });
    } catch (emailError) {
      console.error('Reset email send error:', emailError.message);
      return res.status(500).json({
        success: false,
        message: `Reset email delivery failed: ${emailError.message}`
      });
    }

    res.status(200).json({
      success: true,
      message: 'Password reset instructions sent to your email'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during password reset request'
    });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password
// @access  Public
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword, email } = req.body;
    const normalizedEmail = String(email || '').toLowerCase().trim();
    if (!token || !newPassword || !normalizedEmail) {
      return res.status(400).json({ success: false, message: 'Token, email, and newPassword are required' });
    }

    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
    const user = await User.findOne({
      email: normalizedEmail,
      'security.passwordResetToken': tokenHash,
      'security.passwordResetExpires': { $gt: new Date() }
    }).select('+security.passwordResetToken +security.passwordResetExpires');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token'
      });
    }

    // Update password
    user.password = newPassword;
    user.security.passwordResetToken = undefined;
    user.security.passwordResetExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(400).json({
      success: false,
      message: 'Invalid or expired reset token'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        location: user.location,
        avatar: user.avatar,
        fullName: user.fullName,
        customerInfo: user.customerInfo,
        beneficiaryInfo: user.beneficiaryInfo,
        adminInfo: user.adminInfo
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/auth/update-profile
// @desc    Update user profile
// @access  Private
router.put('/update-profile', auth, async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      location,
      avatar
    } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update fields
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (phone) user.phone = phone;
    if (location) user.location = { ...user.location, ...location };
    if (avatar) user.avatar = avatar;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        location: user.location,
        avatar: user.avatar,
        fullName: user.fullName
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during profile update'
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', auth, async (req, res) => {
  try {
    // In a real app, you might want to invalidate the token
    // For now, just return success
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during logout'
    });
  }
});

// @route   POST /api/auth/seed
// @desc    Seed sample users
// @access  Public (for development)
router.post('/seed', auth, authorize('admin'), async (req, res) => {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({
        success: false,
        message: 'Seeding is disabled in production'
      });
    }

    await createSampleUsers();
    res.status(200).json({
      success: true,
      message: 'Sample users created successfully'
    });
  } catch (error) {
    console.error('Seed error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating sample users'
    });
  }
});

module.exports = router;
