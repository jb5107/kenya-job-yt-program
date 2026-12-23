// KenyaJobs — Landing Page Script

document.addEventListener("DOMContentLoaded", () => {
  if (!window.Store) return;

  // 1. Populate Counties Selector
  const countySelect = document.getElementById("search-county");
  if (countySelect) {
    const counties = window.Store.getCounties();
    counties.forEach(county => {
      const opt = document.createElement("option");
      opt.value = county;
      opt.textContent = county;
      countySelect.appendChild(opt);
    });
  }

  // 2. Set Up Stats Counter
  const stats = window.Store.getAnalytics();
  const jobs = window.Store.getJobs({ allStatuses: true });
  
  const statJobsEl = document.getElementById("stat-jobs");
  const statCompaniesEl = document.getElementById("stat-companies");
  const statSeekersEl = document.getElementById("stat-seekers");
  const browseBtnEl = document.getElementById("browse-btn");

  if (statJobsEl) statJobsEl.textContent = `${stats.totalJobs}+`;
  if (statCompaniesEl) statCompaniesEl.textContent = stats.totalCompanies;
  if (statSeekersEl) statSeekersEl.textContent = stats.totalSeekers;
  if (browseBtnEl && stats.totalJobs > 0) {
    browseBtnEl.textContent = `Browse All ${stats.totalJobs} Jobs`;
  }

  // 3. Render Categories
  const categoriesGrid = document.getElementById("categories-grid");
  if (categoriesGrid) {
    const categories = window.Store.getCategories();
    categoriesGrid.innerHTML = categories.map(cat => {
      // Find count of jobs in this category
      const count = jobs.filter(j => j.category === cat.slug && j.status === "published").length;
      return `
        <a href="jobs.html?category=${cat.slug}" class="card card-interactive">
          <div class="cat-card-content">
            <div class="cat-icon-container">
              <i data-lucide="${cat.iconName || 'briefcase'}"></i>
            </div>
            <h3 class="card-title" style="font-size: 0.95rem; font-weight: 600;">${cat.name}</h3>
            <span class="badge badge-secondary" style="font-size: 0.7rem">${count} Openings</span>
          </div>
        </a>
      `;
    }).join("");
  }

  // 4. Render Featured Jobs (limit 3)
  const featuredGrid = document.getElementById("featured-jobs-grid");
  if (featuredGrid) {
    const featuredJobs = jobs.filter(j => j.isFeatured && j.status === "published").slice(0, 3);
    
    if (featuredJobs.length === 0) {
      featuredGrid.innerHTML = `<p style="grid-column: span 3; text-align: center; color: var(--text-muted);">No featured jobs currently available.</p>`;
    } else {
      featuredGrid.innerHTML = featuredJobs.map(job => {
        const salaryText = job.salaryMin && job.salaryMax 
          ? `KES ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()} / mo` 
          : "Salary Undisclosed";
        const companyName = job.company ? job.company.name : "Company Name";
        const companyLetter = companyName.charAt(0);

        return `
          <div class="card card-interactive" style="display: flex; flex-direction: column; justify-content: space-between;">
            <div>
              <div class="job-card-header">
                <div class="company-logo-stub">${companyLetter}</div>
                <span class="badge badge-accent">Featured</span>
              </div>
              <h3 class="card-title" style="font-size: 1.1rem; margin-top: 10px;">
                <a href="job-detail.html?id=${job.id}">${job.title}</a>
              </h3>
              <p class="card-subtitle" style="margin-bottom: 15px">${companyName}</p>
              
              <div class="job-tags">
                <span class="badge badge-primary">${job.jobType.replace("-", " ")}</span>
                <span class="badge badge-secondary">${job.experienceLevel}</span>
              </div>

              <div class="job-meta-list">
                <div class="job-meta-item">
                  <i data-lucide="map-pin" style="width: 14px; height: 14px"></i>
                  <span>${job.county} County</span>
                </div>
                <div class="job-meta-item">
                  <i data-lucide="calendar" style="width: 14px; height: 14px"></i>
                  <span>Deadline: ${job.applicationDeadline}</span>
                </div>
              </div>
            </div>

            <div class="job-card-footer">
              <span class="job-salary" style="font-size: 0.95rem">${salaryText}</span>
              <a href="job-detail.html?id=${job.id}" class="btn btn-outline btn-sm">Details</a>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  // Refresh Lucide Icons since we generated items dynamically
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // 5. Handle Search Submit
  const searchForm = document.getElementById("landing-search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const keyword = document.getElementById("search-keyword").value.trim();
      const county = document.getElementById("search-county").value;

      const params = new URLSearchParams();
      if (keyword) params.append("search", keyword);
      if (county && county !== "all") params.append("county", county);

      window.location.href = `jobs.html?${params.toString()}`;
    });
  }
});
