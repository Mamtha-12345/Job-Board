const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

let jobs = [];

// Get all jobs
app.get('/api/jobs', (req, res) => {
  res.json(jobs);
});

// Add a new job
app.post('/api/jobs', (req, res) => {
  const { title, company, location, description, type } = req.body;
  if (!title || !company || !location || !description || !type) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  const newJob = {
    id: uuidv4(),
    title,
    company,
    location,
    description,
    type,
    datePosted: new Date()
  };
  jobs.push(newJob);
  res.status(201).json(newJob);
});

// Delete a job by id
app.delete('/api/jobs/:id', (req, res) => {
  const { id } = req.params;
  const index = jobs.findIndex(job => job.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Job not found' });
  }
  jobs.splice(index, 1);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`JobBoard API running on http://localhost:${PORT}`);
});
