require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');
const { Package, Booking, Contact, Subscriber, User, PromoCode } = require('./models');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'globetrix_dev_secret_change_me';

app.use(cors());
app.use(express.json());

// Mailer & PDF E-Ticket Helpers
function createMailTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null;
  }

  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
}

function generateBookingPdfBuffer(booking) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const refCode = booking._id ? booking._id.toString().slice(-8).toUpperCase() : 'GTX-PASS';

    // Header Banner
    doc.rect(48, 48, 499, 76).fill('#16222a');
    doc
      .fillColor('#7be0d8')
      .fontSize(9)
      .text('GLOBETRIX TRAVEL • OFFICIAL E-TICKET', 64, 63, { characterSpacing: 1.5 });
    doc
      .fillColor('#ffffff')
      .fontSize(22)
      .text('Globetrix Boarding & Booking Pass', 64, 80);
    doc
      .fillColor('#7be0d8')
      .fontSize(10)
      .text(`REF #${refCode}`, 420, 86, { width: 112, align: 'right' });

    // Package Section
    doc.moveDown(3.2);
    doc.fillColor('#4ea8a2').fontSize(9).text('RESERVED PACKAGE', 48, 150);
    doc.fillColor('#111827').fontSize(17).text(booking.packageTitle || 'Travel Package', 48, 165);
    doc
      .fillColor('#6b7280')
      .fontSize(10)
      .text(`Status: ${booking.status || 'Confirmed'}`, 48, 188);

    // Details Grid
    const rows = [
      ['Lead Traveler', booking.customerName || 'Traveler'],
      ['Email', booking.email || ''],
      ['Phone', booking.phone || 'N/A'],
      ['Departure Date', booking.travelDate || 'TBD'],
      ['Guests', `${booking.guests || 1} Guest(s)`],
      ['Promo Code', booking.promoCode || 'None'],
      ['Savings Applied', booking.discountAmount ? `-$${booking.discountAmount}` : '$0'],
      ['Total Paid', `$${booking.totalPrice || 0}`],
    ];

    let y = 225;
    rows.forEach(([label, value]) => {
      doc
        .moveTo(48, y - 6)
        .lineTo(547, y - 6)
        .strokeColor('#e5e7eb')
        .lineWidth(0.8)
        .stroke();

      doc.fillColor('#6b7280').fontSize(10).text(label, 48, y);
      doc.fillColor('#111827').fontSize(10).text(String(value), 220, y, {
        width: 327,
        align: 'right',
      });
      y += 28;
    });

    // Footer Note
    doc
      .fillColor('#6b7280')
      .fontSize(9)
      .text(
        'Please present this PDF e-ticket along with a valid photo ID at check-in. Thank you for traveling with Globetrix.',
        48,
        y + 18,
        { width: 499 }
      );

    doc.end();
  });
}

async function sendBookingConfirmationEmail(booking) {
  const transporter = createMailTransporter();
  if (!transporter) {
    return { emailSent: false, emailError: 'Email credentials not configured in .env' };
  }

  const refCode = booking._id ? booking._id.toString().slice(-8).toUpperCase() : 'GTX-PASS';
  const pdfBuffer = await generateBookingPdfBuffer(booking);

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: booking.email,
    subject: `Globetrix E-Ticket & Booking Confirmation (#${refCode}) — ${booking.packageTitle}`,
    text: [
      `Hello ${booking.customerName},`,
      '',
      `Your Globetrix booking is confirmed!`,
      `Reference ID: #${refCode}`,
      `Package: ${booking.packageTitle}`,
      `Departure Date: ${booking.travelDate}`,
      `Guests: ${booking.guests}`,
      `Total Paid: $${booking.totalPrice}`,
      '',
      `Your PDF e-ticket is attached to this email.`,
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2933;">
        <div style="background: #16222a; color: #ffffff; padding: 20px 24px; border-radius: 8px 8px 0 0;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 2px; color: #7be0d8; text-transform: uppercase;">Globetrix Travel</p>
          <h2 style="margin: 6px 0 0; font-size: 22px;">Booking Confirmed (#${refCode})</h2>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hi <strong>${booking.customerName}</strong>,</p>
          <p>Thank you for booking with Globetrix. Your PDF e-ticket is attached below.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #6b7280;">Package</td><td style="padding: 6px 0; text-align: right;"><strong>${booking.packageTitle}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Departure Date</td><td style="padding: 6px 0; text-align: right;">${booking.travelDate}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Guests</td><td style="padding: 6px 0; text-align: right;">${booking.guests}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Total Paid</td><td style="padding: 6px 0; text-align: right; color: #0f766e;"><strong>$${booking.totalPrice}</strong></td></tr>
          </table>
        </div>
      </div>
    `,
    attachments: [
      {
        filename: `Globetrix-ETicket-${refCode}.pdf`,
        content: pdfBuffer,
        contentType: 'application/pdf',
      },
    ],
  });

  return { emailSent: true, emailError: null };
}

async function sendBookingCancellationEmail(booking) {
  const transporter = createMailTransporter();
  if (!transporter) {
    return {
      cancellationEmailSent: false,
      cancellationEmailError: 'Email credentials not configured in .env',
    };
  }

  const refCode = booking._id ? booking._id.toString().slice(-8).toUpperCase() : 'GTX-PASS';

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: booking.email,
    subject: `Globetrix Booking Cancelled (#${refCode}) — ${booking.packageTitle}`,
    text: [
      `Hello ${booking.customerName},`,
      '',
      `Your Globetrix booking has been cancelled.`,
      `Reference ID: #${refCode}`,
      `Package: ${booking.packageTitle}`,
      `Departure Date: ${booking.travelDate}`,
      `Guests: ${booking.guests}`,
      `Status: Cancelled`,
      '',
      `If you did not request this cancellation or need help rebooking, reply to this email or contact Globetrix support.`,
    ].join('\n'),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #1f2933;">
        <div style="background: #16222a; color: #ffffff; padding: 20px 24px; border-radius: 8px 8px 0 0;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 2px; color: #7be0d8; text-transform: uppercase;">Globetrix Travel</p>
          <h2 style="margin: 6px 0 0; font-size: 22px;">Booking Cancelled (#${refCode})</h2>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px;">
          <p>Hi <strong>${booking.customerName}</strong>,</p>
          <p>This confirms that your reservation below has been marked as <strong>Cancelled</strong>.</p>
          <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #6b7280;">Package</td><td style="padding: 6px 0; text-align: right;"><strong>${booking.packageTitle}</strong></td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Departure Date</td><td style="padding: 6px 0; text-align: right;">${booking.travelDate}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Guests</td><td style="padding: 6px 0; text-align: right;">${booking.guests}</td></tr>
            <tr><td style="padding: 6px 0; color: #6b7280;">Total Amount</td><td style="padding: 6px 0; text-align: right;">$${booking.totalPrice}</td></tr>
          </table>
          <p style="font-size: 13px; color: #6b7280;">Need assistance or want to plan another trip? Globetrix is here to help.</p>
        </div>
      </div>
    `,
  });

  return { cancellationEmailSent: true, cancellationEmailError: null };
}

// Auth & RBAC Middleware
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied: insufficient permissions.' });
    }
    next();
  };
}

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(400).json({ error: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'user',
    });

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { id: user._id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

// Package Routes
app.get('/api/packages', async (req, res) => {
  try {
    const packages = await Package.find().sort({ createdAt: -1 });
    res.json(packages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/packages', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const pkg = await Package.create(req.body);
    res.status(201).json(pkg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/packages/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await Package.findByIdAndDelete(req.params.id);
    res.json({ message: 'Package deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/packages/:id/reviews', requireAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const pkg = await Package.findById(req.params.id);
    if (!pkg) return res.status(404).json({ error: 'Package not found' });

    const numericRating = Number(rating);
    const currentTotalScore = (pkg.rating || 4.5) * (pkg.reviews || 0);
    const nextReviewsCount = (pkg.reviews || 0) + 1;
    const nextAverageRating = Number(
      ((currentTotalScore + numericRating) / nextReviewsCount).toFixed(1)
    );

    pkg.reviews = nextReviewsCount;
    pkg.rating = nextAverageRating;
    pkg.reviewsList.unshift({
      reviewerName: req.user.name,
      rating: numericRating,
      comment,
    });

    await pkg.save();
    res.status(201).json(pkg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Saved / Wishlisted Packages Routes
app.get('/api/users/saved', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('savedPackages');
    res.json({ savedPackages: user ? user.savedPackages : [] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/saved/:packageId', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const pkgId = req.params.packageId;
    const exists = user.savedPackages.some((id) => id.toString() === pkgId);

    if (exists) {
      user.savedPackages = user.savedPackages.filter((id) => id.toString() !== pkgId);
    } else {
      user.savedPackages.push(pkgId);
    }

    await user.save();
    await user.populate('savedPackages');
    res.json({ savedPackages: user.savedPackages });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Promo Code Validation & Admin Management Routes
app.post('/api/promos/validate', async (req, res) => {
  try {
    const code = (req.body.code || '').trim().toUpperCase();
    const subtotal = Number(req.body.subtotal) || 0;
    const guests = Math.max(1, Number(req.body.guests) || 1);

    if (!code) {
      return res.status(400).json({ error: 'Please enter a promo code.' });
    }

    const promo = await PromoCode.findOne({ code, active: true });
    if (!promo) {
      return res.status(404).json({ error: 'Invalid or inactive promo code.' });
    }
    if (promo.usedCount >= promo.maxUses) {
      return res.status(400).json({ error: 'This promo code has reached its usage limit.' });
    }
    if (guests < promo.minGuests) {
      return res.status(400).json({ error: `Requires at least ${promo.minGuests} guests.` });
    }

    const discountAmount =
      promo.discountType === 'percent'
        ? Math.round((subtotal * promo.value) / 100)
        : Math.min(subtotal, promo.value);

    return res.json({
      code: promo.code,
      discountType: promo.discountType,
      value: promo.value,
      discountAmount,
      finalPrice: Math.max(0, subtotal - discountAmount),
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.get('/api/promos', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const promos = await PromoCode.find().sort({ createdAt: -1 });
    return res.json(promos);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.post('/api/promos', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const promo = await PromoCode.create({
      code: (req.body.code || '').trim().toUpperCase(),
      discountType: req.body.discountType === 'fixed' ? 'fixed' : 'percent',
      value: Number(req.body.value),
      minGuests: Math.max(1, Number(req.body.minGuests) || 1),
      maxUses: Math.max(1, Number(req.body.maxUses) || 50),
      active: true,
    });
    return res.status(201).json(promo);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.patch('/api/promos/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) return res.status(404).json({ error: 'Promo not found' });
    promo.active = typeof req.body.active === 'boolean' ? req.body.active : !promo.active;
    await promo.save();
    return res.json(promo);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

app.delete('/api/promos/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await PromoCode.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Promo deleted' });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// Admin Analytics Route
app.get('/api/admin/analytics', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find();
    const packages = await Package.find();

    const confirmedBookings = bookings.filter((b) => (b.status || 'Confirmed') === 'Confirmed');
    const pendingBookings = bookings.filter((b) => b.status === 'Pending');
    const cancelledBookings = bookings.filter((b) => b.status === 'Cancelled');

    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const pendingRevenue = pendingBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const totalGuests = confirmedBookings.reduce((sum, b) => sum + (b.guests || 0), 0);

    const packageCounts = {};
    confirmedBookings.forEach((b) => {
      packageCounts[b.packageTitle] = (packageCounts[b.packageTitle] || 0) + (b.totalPrice || 0);
    });

    const topPackages = Object.entries(packageCounts)
      .map(([title, revenue]) => ({ title, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    res.json({
      totalRevenue,
      pendingRevenue,
      totalBookings: bookings.length,
      confirmedCount: confirmedBookings.length,
      cancelledCount: cancelledBookings.length,
      totalGuests,
      averageOrderValue: confirmedBookings.length
        ? Math.round(totalRevenue / confirmedBookings.length)
        : 0,
      packageCount: packages.length,
      topPackages,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Booking Routes
app.get('/api/bookings', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings/my', requireAuth, async (req, res) => {
  try {
    const bookings = await Booking.find({
      $or: [
        { userId: req.user.id },
        { email: new RegExp(`^${req.user.email}$`, 'i') },
      ],
    }).sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/bookings', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.create({
      ...req.body,
      userId: req.user.id,
      customerName: req.body.customerName || req.user.name,
      email: req.user.email,
    });

    if (req.body.promoCode) {
      await PromoCode.findOneAndUpdate(
        { code: String(req.body.promoCode).trim().toUpperCase() },
        { $inc: { usedCount: 1 } }
      );
    }

    let emailStatus = { emailSent: false, emailError: null };
    try {
      emailStatus = await sendBookingConfirmationEmail(booking);
    } catch (mailErr) {
      console.error('Booking confirmation email failed:', mailErr);
      emailStatus = { emailSent: false, emailError: mailErr.message };
    }

    res.status(201).json({
      ...booking.toObject(),
      ...emailStatus,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/bookings/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Booking not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/bookings/:id/cancel', requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isOwner =
      booking.userId?.toString() === req.user.id ||
      booking.email.toLowerCase() === req.user.email.toLowerCase();

    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to cancel this booking.' });
    }

    booking.status = 'Cancelled';
    await booking.save();

    let emailStatus = { cancellationEmailSent: false, cancellationEmailError: null };
    try {
      emailStatus = await sendBookingCancellationEmail(booking);
    } catch (mailErr) {
      console.error('Booking cancellation email failed:', mailErr);
      emailStatus = { cancellationEmailSent: false, cancellationEmailError: mailErr.message };
    }

    res.json({
      ...booking.toObject(),
      ...emailStatus,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/bookings/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ message: 'Booking deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Contact & Subscriber Routes
app.get('/api/contact', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/contact', requireAuth, async (req, res) => {
  try {
    const msg = await Contact.create({
      name: req.body.name || req.user.name,
      email: req.user.email,
      phone: req.body.phone || '',
      message: req.body.message,
    });
    res.status(201).json(msg);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch('/api/contact/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { resolved: Boolean(req.body.resolved) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ error: 'Inquiry not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/contact/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await Contact.findByIdAndDelete(req.params.id);
    res.json({ message: 'Inquiry deleted' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/subscribers', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const subs = await Subscriber.find().sort({ createdAt: -1 });
    res.json(subs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/subscribe', async (req, res) => {
  try {
    const existing = await Subscriber.findOne({ email: req.body.email });
    if (existing) {
      return res.status(200).json({ message: 'Already subscribed' });
    }
    const sub = await Subscriber.create({ email: req.body.email });
    res.status(201).json(sub);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Connect to MongoDB, seed default admin, and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB Connected Successfully');

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@globetrix.com').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      await User.create({
        name: 'Globetrix Admin',
        email: adminEmail,
        passwordHash,
        role: 'admin',
      });
      console.log(`Default admin created: ${adminEmail}`);
    }

    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });