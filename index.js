const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Middleware
const corsOptions = {
  origin: process.env.FRONTEND_URL || (NODE_ENV === 'production' ? false : 'http://localhost:3000'),
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
const contentFilePath = path.join(dataDir, 'websiteContent.json');
const visitorsFilePath = path.join(dataDir, 'visitors.json');

// Initialize data directory and file if they don't exist
(async () => {
  try {
    await fs.mkdir(dataDir, { recursive: true });
    try {
      await fs.access(contentFilePath);
    } catch {
      // File doesn't exist, create it with default content
      const defaultContent = {
        hero: {
          badge: "🚀 Full-Stack Bot & Automation Developer",
          title: "I Build Smart Bots & Automated Systems",
          titleHighlight: "That Make Businesses Money",
          subtitle: "Telegram Bots • AI Chatbots • Trading Systems • Web Apps",
          stats: [
            { number: "50+", label: "Telegram Bots" },
            { number: "30+", label: "AI Chatbots" },
            { number: "20+", label: "Trading Systems" },
            { number: "3+", label: "Years Experience" }
          ]
        },
        about: {
          name: "Md Moshfiqur Rahaman",
          role: "Telegram Bot Developer | AI Chatbot Engineer | Trading System Architect | Web App Developer",
          description1: "With over 3 years of experience in bot development and automation, I specialize in creating intelligent systems that drive business growth. My expertise spans across Telegram bots, AI-powered chatbots, automated trading systems, and full-stack web applications.",
          description2: "I've helped numerous businesses automate their operations, reduce costs, and increase revenue through custom-built solutions. From crypto startups to e-commerce brands, I deliver production-ready code that scales with your business.",
          highlights: [
            { number: "3+", label: "Years Experience" },
            { number: "100+", label: "Projects Delivered" },
            { number: "50+", label: "Happy Clients" }
          ],
          features: [
            {
              title: "Automation Expert",
              description: "Specialized in building scalable automation systems that reduce manual work and increase efficiency."
            },
            {
              title: "Real Results",
              description: "Focus on delivering solutions that generate measurable business value and ROI for clients."
            },
            {
              title: "Production Ready",
              description: "Every project is built with security, scalability, and long-term maintenance in mind."
            }
          ]
        },
        contact: {
          email: "moonbd01717@gmail.com",
          phone: "+8801701259687",
          telegram: "@mushfiq.moon"
        },
        hireMePlatforms: [
          {
            id: 1,
            name: "Upwork",
            url: "https://www.upwork.com/freelancers/your-profile",
            icon: "briefcase",
            color: "#6fda44"
          },
          {
            id: 2,
            name: "Fiverr",
            url: "https://www.fiverr.com/your-profile",
            icon: "handshake",
            color: "#1dbf73"
          }
        ],
        admin: {
          username: "admin",
          password: "admin123"
        }
      };
      await fs.writeFile(contentFilePath, JSON.stringify(defaultContent, null, 2), 'utf8');
    }
  } catch (error) {
    console.error('Error initializing data directory:', error);
  }
})();

// Helper function to read content
const readContent = async () => {
  try {
    const data = await fs.readFile(contentFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading content:', error);
    return null;
  }
};

// Helper function to write content
const writeContent = async (content) => {
  try {
    await fs.writeFile(contentFilePath, JSON.stringify(content, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing content:', error);
    return false;
  }
};

// Simple authentication middleware
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token === 'admin-token') {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Email transporter configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'moonbd01717@gmail.com',
    pass: process.env.EMAIL_PASS || ''
  }
});

// Verify email configuration (only in development)
if (NODE_ENV === 'development' && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
  transporter.verify((error, success) => {
    if (error) {
      console.warn('Email configuration warning:', error.message);
    } else {
      console.log('Email server is ready to send messages');
    }
  });
}

// Helper function to get client IP
const getClientIP = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0] || 
         req.headers['x-real-ip'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         'Unknown';
};

// Helper function to detect device
const detectDevice = (userAgent) => {
  if (!userAgent) return 'Unknown';
  const ua = userAgent.toLowerCase();
  if (/mobile|android|iphone|ipad|phone/i.test(ua)) {
    if (/iphone|ipad/i.test(ua)) return 'iOS';
    if (/android/i.test(ua)) return 'Android';
    return 'Mobile';
  }
  if (/tablet|ipad/i.test(ua)) return 'Tablet';
  if (/windows/i.test(ua)) return 'Windows';
  if (/mac/i.test(ua)) return 'Mac';
  if (/linux/i.test(ua)) return 'Linux';
  return 'Desktop';
};

// Helper function to read visitors
const readVisitors = async () => {
  try {
    const data = await fs.readFile(visitorsFilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { visitors: [], stats: { total: 0, unique: 0, today: 0 } };
  }
};

// Helper function to write visitors
const writeVisitors = async (data) => {
  try {
    await fs.writeFile(visitorsFilePath, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error writing visitors:', error);
    return false;
  }
};

// Initialize visitors file
(async () => {
  try {
    const visitorsData = await readVisitors();
    if (!visitorsData.visitors) {
      await writeVisitors({ visitors: [], stats: { total: 0, unique: 0, today: 0 } });
    }
  } catch (error) {
    // File will be created on first write
  }
})();

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Track visitor
app.post('/api/track-visitor', async (req, res) => {
  try {
    const ip = getClientIP(req);
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const device = detectDevice(userAgent);
    const timestamp = new Date().toISOString();
    const referer = req.headers.referer || 'Direct';
    
    // Get country from IP (simplified - in production, use a geolocation service)
    const country = 'Unknown'; // Can be enhanced with IP geolocation API
    
    const visitorsData = await readVisitors();
    const visitors = visitorsData.visitors || [];
    
    // Check if visitor already exists (by IP)
    const existingVisitorIPs = [...new Set(visitors.map(v => v.ip))];
    const isNewVisitor = !existingVisitorIPs.includes(ip);
    
    const visitData = {
      id: Date.now(),
      ip,
      device,
      country,
      userAgent,
      timestamp,
      referer,
      isNew: isNewVisitor
    };
    
    visitors.push(visitData);
    
    // Update stats
    const today = new Date().toDateString();
    const todayVisits = visitors.filter(v => new Date(v.timestamp).toDateString() === today);
    const uniqueIPs = [...new Set(visitors.map(v => v.ip))];
    
    const updatedData = {
      visitors: visitors.slice(-1000), // Keep last 1000 visits
      stats: {
        total: visitors.length,
        unique: uniqueIPs.length,
        today: todayVisits.length
      }
    };
    
    await writeVisitors(updatedData);
    
    res.json({ success: true, isNew: isNewVisitor });
  } catch (error) {
    console.error('Error tracking visitor:', error);
    res.json({ success: false });
  }
});

// Get visitors (Admin only)
app.get('/api/admin/visitors', authenticate, async (req, res) => {
  try {
    const visitorsData = await readVisitors();
    res.json(visitorsData);
  } catch (error) {
    console.error('Error loading visitors:', error);
    res.status(500).json({ error: 'Failed to load visitors' });
  }
});

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, message, subject } = req.body;

    // Validation
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    // Sanitize inputs (basic)
    const sanitize = (str) => (str || '').trim().substring(0, 1000);
    const sanitizedName = sanitize(name);
    const sanitizedEmail = sanitize(email);
    const sanitizedSubject = subject ? sanitize(subject) : 'No subject';
    const sanitizedMessage = (message || '').trim().substring(0, 5000);

    const mailOptions = {
      from: process.env.EMAIL_USER || 'moonbd01717@gmail.com',
      to: 'moonbd01717@gmail.com',
      subject: `Portfolio Contact: ${sanitizedSubject}`,
      html: `
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> ${sanitizedName}</p>
        <p><strong>Email:</strong> ${sanitizedEmail}</p>
        <p><strong>Subject:</strong> ${sanitizedSubject}</p>
        <p><strong>Message:</strong></p>
        <p>${sanitizedMessage.replace(/\n/g, '<br>')}</p>
      `
    };

    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Email sent successfully' });
  } catch (error) {
    console.error('Error sending email:', error);
    res.status(500).json({ error: 'Failed to send email' });
  }
});

// Admin Authentication
app.post('/api/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const content = await readContent();
    
    if (content && content.admin && 
        content.admin.username === username && 
        content.admin.password === password) {
      res.json({ 
        success: true, 
        token: 'admin-token',
        message: 'Login successful' 
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Get all website content
app.get('/api/content', async (req, res) => {
  try {
    const content = await readContent();
    if (content) {
      // Remove admin credentials from response
      const { admin, ...publicContent } = content;
      res.json(publicContent);
    } else {
      res.status(500).json({ error: 'Failed to load content' });
    }
  } catch (error) {
    console.error('Error loading content:', error);
    res.status(500).json({ error: 'Failed to load content' });
  }
});

// Update website content (Admin only)
app.put('/api/admin/content', authenticate, async (req, res) => {
  try {
    const newContent = req.body;
    const currentContent = await readContent();
    
    if (!currentContent) {
      return res.status(500).json({ error: 'Failed to read current content' });
    }

    // Merge new content with existing (preserve admin credentials)
    const updatedContent = {
      ...currentContent,
      ...newContent,
      admin: currentContent.admin // Preserve admin credentials
    };

    const success = await writeContent(updatedContent);
    if (success) {
      res.json({ success: true, message: 'Content updated successfully' });
    } else {
      res.status(500).json({ error: 'Failed to update content' });
    }
  } catch (error) {
    console.error('Error updating content:', error);
    res.status(500).json({ error: 'Failed to update content' });
  }
});

// Get admin content (includes admin credentials for dashboard)
app.get('/api/admin/content', authenticate, async (req, res) => {
  try {
    const content = await readContent();
    if (content) {
      res.json(content);
    } else {
      res.status(500).json({ error: 'Failed to load content' });
    }
  } catch (error) {
    console.error('Error loading admin content:', error);
    res.status(500).json({ error: 'Failed to load content' });
  }
});

// Serve static files from React build in production
if (NODE_ENV === 'production') {
  const buildPath = path.join(__dirname, '../client/build');
  app.use(express.static(buildPath));
  
  // Serve React app for all non-API routes
  app.get('*', (req, res) => {
    // Don't serve React app for API routes
    if (req.path.startsWith('/api')) {
      return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: NODE_ENV === 'production' ? 'Internal server error' : err.message
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${NODE_ENV}`);
  if (NODE_ENV === 'production') {
    console.log('Serving static files from client/build');
  }
});

