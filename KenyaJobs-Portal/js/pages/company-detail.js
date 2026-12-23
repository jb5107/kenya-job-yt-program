// KenyaJobs — Company Detail Page Script

document.addEventListener("DOMContentLoaded", () => {
  if (!window.Store) return;

  const urlParams = new URLSearchParams(window.location.search);
  const companyId = urlParams.get("id");

  const loadingEl = document.getElementById("company-detail-loading");
  const contentEl = document.getElementById("company-detail-content");
  const notFoundEl = document.getElementById("company-detail-notfound");

  if (!companyId) {
    if (loadingEl) loadingEl.style.display = "none";
    if (notFoundEl) notFoundEl.style.display = "block";
    return;
  }

  // 1. Fetch Company details
  const company = window.Store.getCompany(Number(companyId));
  if (!company) {
    if (loadingEl) loadingEl.style.display = "none";
    if (notFoundEl) notFoundEl.style.display = "block";
    return;
  }

  // Display details
  if (loadingEl) loadingEl.style.display = "none";
  if (contentEl) contentEl.style.display = "flex";

  document.getElementById("company-name").textContent = company.name;
  document.getElementById("company-logo-badge").textContent = company.name.charAt(0);
  document.getElementById("company-industry").textContent = company.industry || "General Industry";
  document.getElementById("company-county").textContent = `${company.county || 'Nairobi'} County`;
  document.getElementById("company-size").textContent = `${company.employeeCount || '50+'} Employees`;
  document.getElementById("company-desc").textContent = company.description || "No description provided.";

  // Verified Status
  const verifiedBadge = document.getElementById("company-verified-badge");
  if (company.isVerified) {
    verifiedBadge.style.display = "inline-flex";
  } else {
    verifiedBadge.style.display = "none";
  }

  // Website link
  const websiteLink = document.getElementById("company-website");
  const websiteContainer = document.getElementById("company-web-container");
  if (company.websiteUrl) {
    websiteLink.href = company.websiteUrl;
    websiteLink.textContent = company.websiteUrl.replace("https://", "").replace("http://", "");
    websiteContainer.style.display = "flex";
  } else {
    websiteContainer.style.display = "none";
  }

  // 2. Fetch Company Jobs
  const companyJobs = window.Store.getJobs({ companyId: company.id });
  const jobsGrid = document.getElementById("company-jobs-grid");
  const jobsEmpty = document.getElementById("company-jobs-empty");
  const jobsHeader = document.getElementById("company-jobs-header");

  if (jobsHeader) {
    jobsHeader.textContent = `Open Vacancies at ${company.name} (${companyJobs.length})`;
  }

  if (companyJobs.length === 0) {
    if (jobsGrid) jobsGrid.innerHTML = "";
    if (jobsEmpty) jobsEmpty.style.display = "block";
  } else {
    if (jobsEmpty) jobsEmpty.style.display = "none";
    if (jobsGrid) {
      jobsGrid.innerHTML = companyJobs.map(job => {
        const salaryText = job.salaryMin && job.salaryMax 
          ? `KES ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()} / mo` 
          : "Salary Undisclosed";

        return `
          <div class="card card-interactive" style="display: flex; flex-direction: column; justify-content: space-between; min-height: 180px;">
            <div>
              <h3 class="card-title" style="font-size: 1.05rem;">
                <a href="job-detail.html?id=${job.id}">${job.title}</a>
              </h3>
              
              <div class="job-tags" style="margin-top: 8px; margin-bottom: 12px">
                <span class="badge badge-primary">${job.jobType.replace("-", " ")}</span>
                <span class="badge badge-secondary">${job.experienceLevel}</span>
              </div>

              <div class="job-meta-list" style="margin-bottom: 12px">
                <div class="job-meta-item">
                  <i data-lucide="map-pin" style="width: 14px; height: 14px"></i>
                  <span>${job.county} County</span>
                </div>
              </div>
            </div>

            <div class="job-card-footer" style="padding-top: 12px; margin-top: 8px">
              <span class="job-salary" style="font-size: 0.85rem">${salaryText}</span>
              <a href="job-detail.html?id=${job.id}" class="btn btn-outline btn-sm">Details</a>
            </div>
          </div>
        `;
      }).join("");
    }
  }

  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
});
