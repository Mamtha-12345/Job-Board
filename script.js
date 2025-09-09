document.addEventListener('DOMContentLoaded', () => {
  const jobForm = document.getElementById('job-form');
  const jobsContainer = document.getElementById('jobs-container');
  const searchInput = document.getElementById('search');

  // Fetch and display jobs
  async function fetchJobs() {
    try {
      const response = await fetch('http://localhost:3001/api/jobs');
      const jobs = await response.json();
      displayJobs(jobs);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      jobsContainer.innerHTML = '<p>Error loading jobs.</p>';
    }
  }

  // Display jobs in the container
  function displayJobs(jobs) {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredJobs = jobs.filter(job =>
      job.title.toLowerCase().includes(searchTerm) ||
      job.company.toLowerCase().includes(searchTerm) ||
      job.location.toLowerCase().includes(searchTerm) ||
      job.type.toLowerCase().includes(searchTerm)
    );

    if (filteredJobs.length === 0) {
      jobsContainer.innerHTML = '<p>No jobs found.</p>';
      return;
    }

    jobsContainer.innerHTML = '';
    filteredJobs.forEach(job => {
      const jobCard = document.createElement('div');
      jobCard.className = 'job-card';

      jobCard.innerHTML = `
        <h3>${job.title}</h3>
        <div class="company">${job.company}</div>
        <div>
          <span class="location">${job.location}</span>
          <span class="type">${job.type}</span>
          <span class="date-posted">${new Date(job.datePosted).toLocaleDateString()}</span>
        </div>
        <p class="description">${job.description}</p>
        <button class="delete-btn" data-id="${job.id}">Delete</button>
      `;

      jobsContainer.appendChild(jobCard);
    });

    // Attach delete event listeners
    const deleteButtons = document.querySelectorAll('.delete-btn');
    deleteButtons.forEach(button => {
      button.addEventListener('click', async (e) => {
        const id = e.target.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this job?')) {
          await deleteJob(id);
          fetchJobs();
        }
      });
    });
  }

  // Delete job by id
  async function deleteJob(id) {
    try {
      await fetch(`http://localhost:3001/api/jobs/${id}`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error deleting job:', error);
    }
  }

  // Handle form submission
  jobForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = new FormData(jobForm);
    const jobData = {
      title: formData.get('title').trim(),
      company: formData.get('company').trim(),
      location: formData.get('location').trim(),
      type: formData.get('type'),
      description: formData.get('description').trim()
    };

    // Basic validation
    if (!jobData.title || !jobData.company || !jobData.location || !jobData.type || !jobData.description) {
      alert('Please fill in all fields.');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobData)
      });

      if (response.ok) {
        jobForm.reset();
        fetchJobs();
      } else {
        const errorData = await response.json();
        alert('Error posting job: ' + errorData.error);
      }
    } catch (error) {
      console.error('Error posting job:', error);
      alert('Failed to post job.');
    }
  });

  // Search input event
  searchInput.addEventListener('input', () => {
    fetchJobs();
  });

  // Initial fetch
  fetchJobs();
});
