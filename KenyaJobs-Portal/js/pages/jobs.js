// KenyaJobs — Jobs Browse Page Script

document.addEventListener("DOMContentLoaded", () => {
  if (!window.Store) return;

  // 1. Initial State from URL params
  const urlParams = new URLSearchParams(window.location.search);
  const state = {
    search: urlParams.get("search") || "",
    county: urlParams.get("county") || "all",
    category: urlParams.get("category") || "all",
    jobType: "all",
    experienceLevel: "all",
    page: 1,
    limit: 8
  };

  // 2. DOM Elements
  const searchInput = document.getElementById("jobs-search-input");
  const searchBtn = document.getElementById("jobs-search-btn");
  const countyFilter = document.getElementById("filter-county");
  const categoryFilter = document.getElementById("filter-category");
  const typeFilter = document.getElementById("filter-type");
  const levelFilter = document.getElementById("filter-level");
  
  const resultsCount = document.getElementById("results-count");
  const totalJobsCount = document.getElementById("total-jobs-count");
  const jobsListContainer = document.getElementById("jobs-list-container");
  const emptyState = document.getElementById("jobs-empty-state");
  
  const prevBtn = document.getElementById("prev-page-btn");
  const nextBtn = document.getElementById("next-page-btn");
  const pageIndicator = document.getElementById("page-indicator");
  const clearBtn = document.getElementById("clear-filters-btn");

  // Set initial search input
  if (searchInput) searchInput.value = state.search;

  // 3. Populate Selects & set values
  if (countyFilter) {
    const counties = window.Store.getCounties();
    counties.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      countyFilter.appendChild(opt);
    });
    countyFilter.value = state.county;
  }

  if (categoryFilter) {
    const categories = window.Store.getCategories();
    categories.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat.slug;
      opt.textContent = cat.name;
      categoryFilter.appendChild(opt);
    });
    categoryFilter.value = state.category;
  }

  // Set total job counts header
  const allPublishedJobs = window.Store.getJobs();
  if (totalJobsCount) {
    totalJobsCount.textContent = `${allPublishedJobs.length} opportunities across all 47 counties`;
  }

  // 4. Render Listings
  function renderJobs() {
    // Retrieve jobs matching current filter settings
    const filteredJobs = window.Store.getJobs({
      search: state.search,
      county: state.county,
      category: state.category,
      jobType: state.jobType,
      experienceLevel: state.experienceLevel
    });

    const total = filteredJobs.length;
    resultsCount.textContent = `${total} job${total !== 1 ? 's' : ''} found`;

    if (total === 0) {
      jobsListContainer.innerHTML = "";
      emptyState.style.display = "block";
      document.getElementById("pagination-controls").style.display = "none";
      return;
    }

    emptyState.style.display = "none";
    document.getElementById("pagination-controls").style.display = "flex";

    // Paginate client-side
    const totalPages = Math.ceil(total / state.limit);
    if (state.page > totalPages) state.page = totalPages || 1;

    const startIndex = (state.page - 1) * state.limit;
    const endIndex = startIndex + state.limit;
    const pageJobs = filteredJobs.slice(startIndex, endIndex);

    // Update pagination buttons
    pageIndicator.textContent = `Page ${state.page} of ${totalPages}`;
    prevBtn.disabled = state.page === 1;
    nextBtn.disabled = state.page === totalPages;

    // Build Cards
    jobsListContainer.innerHTML = pageJobs.map(job => {
      const salaryText = job.salaryMin && job.salaryMax 
        ? `KES ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()} / mo` 
        : "Salary Undisclosed";
      const companyName = job.company ? job.company.name : "Company Name";
      const companyLetter = companyName.charAt(0);
      const featuredBadge = job.isFeatured ? `<span class="badge badge-accent">Featured</span>` : "";

      return `
        <div class="card card-interactive" style="display: flex; flex-direction: column; justify-content: space-between; min-height: 220px;">
          <div>
            <div class="job-card-header">
              <div class="company-logo-stub">${companyLetter}</div>
              ${featuredBadge}
            </div>
            <h3 class="card-title" style="font-size: 1.1rem; margin-top: 10px;">
              <a href="job-detail.html?id=${job.id}">${job.title}</a>
            </h3>
            <p class="card-subtitle" style="margin-bottom: 12px">${companyName}</p>
            
            <div class="job-tags">
              <span class="badge badge-primary">${job.jobType.replace("-", " ")}</span>
              <span class="badge badge-secondary">${job.experienceLevel}</span>
            </div>

            <div class="job-meta-list">
              <div class="job-meta-item">
                <i data-lucide="map-pin" style="width: 14px; height: 14px"></i>
                <span>${job.county} County</span>
              </div>
            </div>
          </div>

          <div class="job-card-footer">
            <span class="job-salary" style="font-size: 0.9rem">${salaryText}</span>
            <a href="job-detail.html?id=${job.id}" class="btn btn-outline btn-sm">Details</a>
          </div>
        </div>
      `;
    }).join("");

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // 5. Add Input Listeners
  if (searchInput) {
    searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        state.search = searchInput.value.trim();
        state.page = 1;
        renderJobs();
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener("click", () => {
      state.search = searchInput ? searchInput.value.trim() : "";
      state.page = 1;
      renderJobs();
    });
  }

  if (countyFilter) {
    countyFilter.addEventListener("change", () => {
      state.county = countyFilter.value;
      state.page = 1;
      renderJobs();
    });
  }

  if (categoryFilter) {
    categoryFilter.addEventListener("change", () => {
      state.category = categoryFilter.value;
      state.page = 1;
      renderJobs();
    });
  }

  if (typeFilter) {
    typeFilter.addEventListener("change", () => {
      state.jobType = typeFilter.value;
      state.page = 1;
      renderJobs();
    });
  }

  if (levelFilter) {
    levelFilter.addEventListener("change", () => {
      state.experienceLevel = levelFilter.value;
      state.page = 1;
      renderJobs();
    });
  }

  // Pagination Listeners
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (state.page > 1) {
        state.page--;
        renderJobs();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      state.page++;
      renderJobs();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Clear Filters Listener
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      state.search = "";
      state.county = "all";
      state.category = "all";
      state.jobType = "all";
      state.experienceLevel = "all";
      state.page = 1;

      if (searchInput) searchInput.value = "";
      if (countyFilter) countyFilter.value = "all";
      if (categoryFilter) categoryFilter.value = "all";
      if (typeFilter) typeFilter.value = "all";
      if (levelFilter) levelFilter.value = "all";

      renderJobs();
    });
  }

  // Initial Draw
  renderJobs();
});
