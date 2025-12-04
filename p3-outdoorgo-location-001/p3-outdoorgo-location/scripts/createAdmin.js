const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/outdoorgo';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@test.com';
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin';
const ADMIN_FIRSTNAME = process.env.ADMIN_FIRSTNAME || 'Admin';
const ADMIN_LASTNAME = process.env.ADMIN_LASTNAME || 'Strateur';

(async function() {
  try {
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    let admin = await User.findOne({ email: ADMIN_EMAIL });
    if (admin) {
      console.log('Admin already exists:', ADMIN_EMAIL);
      process.exit(0);
    }

    admin = new User({
      firstName: ADMIN_FIRSTNAME,
      lastName: ADMIN_LASTNAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASS, // sera hashé par le pre-save du modèle
      role: 'admin'
    });

    await admin.save();
    console.log('Admin user created:', ADMIN_EMAIL);
    console.log('FirstName:', ADMIN_FIRSTNAME, '| LastName:', ADMIN_LASTNAME);
    console.log('Password:', ADMIN_PASS);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
