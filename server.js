const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

// Temporary storage: array to hold submitted data
let submittedData = [];

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Serve the HTML file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Handle form submission
app.post('/submit', (req, res) => {
  const { name, email, password, confirmPassword, age, gender, interests } = req.body;

  // Server-side validation
  let errors = [];

  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    errors.push('Please enter a valid email address.');
  }

  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long.');
  }

  if (password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  if (!age || isNaN(age) || age < 18 || age > 120) {
    errors.push('Please enter a valid age between 18 and 120.');
  }

  if (!gender) {
    errors.push('Please select a gender.');
  }

  if (!interests || interests.length === 0) {
    errors.push('Please select at least one interest.');
  }

  // Check if email is already used (simple uniqueness check)
  const existingUser = submittedData.find(user => user.email === email);
  if (existingUser) {
    errors.push('This email is already registered.');
  }

  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  // Store validated data
  const userData = {
    id: submittedData.length + 1,
    name: name.trim(),
    email: email.trim(),
    age: parseInt(age),
    gender,
    interests: Array.isArray(interests) ? interests : [interests]
  };
  submittedData.push(userData);

  res.json({ message: 'Form submitted successfully!', data: userData });
});

// Endpoint to view stored data (for demonstration)
app.get('/data', (req, res) => {
  res.json(submittedData);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});