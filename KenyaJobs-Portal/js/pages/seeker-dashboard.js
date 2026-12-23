// KenyaJobs — Seeker Dashboard Script

document.addEventListener("DOMContentLoaded", () => {
  // 1. Enforce Seeker Role Authenticated
  if (!window.requireAuth || !window.requireAuth(["seeker"])) return;

  const currentUser = window.Store.getCurrentUser();
  
  // Update Header Welcome text
  document.getElementById("welcome-seeker-title").textContent = `Hello, ${currentUser.fullName}`;

  // 2. Fetch and render Applications
  const tableBody = document.getElementById("apps-table-body");
  const tableEl = document.getElementById("apps-table");
  const emptyLog = document.getElementById("apps-empty-log");
  const countAppsEl = document.getElementById("count-apps");
  const countShortlistedEl = document.getElementById("count-shortlisted");
  const countSavedEl = document.getElementById("count-saved");

  // Modal elements
  const modalOverlay = document.getElementById("app-modal-overlay");
  const modalCloseBtn = document.getElementById("close-modal-btn");
  const modalCloseBtn2 = document.getElementById("close-modal-btn-2");
  const modalJobTitle = document.getElementById("modal-job-title");
  const modalCompanyName = document.getElementById("modal-company-name");
  const modalCoverText = document.getElementById("modal-cover-letter-text");

  function renderApplications() {
    const apps = window.Store.getApplications({ seekerId: currentUser.id });
    
    // Update stats counters
    countAppsEl.textContent = apps.length;
    const shortlistedApps = apps.filter(a => a.status === "shortlisted");
    countShortlistedEl.textContent = shortlistedApps.length;

    if (apps.length === 0) {
      if (tableEl) tableEl.style.display = "none";
      if (emptyLog) emptyLog.style.display = "block";
      return;
    }

    if (tableEl) tableEl.style.display = "table";
    if (emptyLog) emptyLog.style.display = "none";

    tableBody.innerHTML = apps.map(app => {
      let badgeClass = "badge-secondary"; // Pending
      if (app.status === "shortlisted") badgeClass = "badge-success";
      if (app.status === "rejected") badgeClass = "badge-danger";

      return `
        <tr>
          <td><a href="job-detail.html?id=${app.jobId}" style="font-weight: 600; color: var(--foreground);">${app.jobTitle}</a></td>
          <td>${app.companyName}</td>
          <td>${app.appliedAt}</td>
          <td><span class="badge ${badgeClass}">${app.status}</span></td>
          <td>
            <button class="btn btn-outline btn-sm view-letter-btn" data-letter="${encodeURIComponent(app.coverLetter)}" data-title="${encodeURIComponent(app.jobTitle)}" data-company="${encodeURIComponent(app.companyName)}">
              View Cover Letter
            </button>
          </td>
        </tr>
      `;
    }).join("");

    // Bind modal triggers
    document.querySelectorAll(".view-letter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        modalJobTitle.textContent = decodeURIComponent(btn.getAttribute("data-title"));
        modalCompanyName.textContent = decodeURIComponent(btn.getAttribute("data-company"));
        modalCoverText.textContent = decodeURIComponent(btn.getAttribute("data-letter"));
        modalOverlay.classList.add("active");
      });
    });
  }

  // Cover Letter Modal Closes
  function closeModal() {
    modalOverlay.classList.remove("active");
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalCloseBtn2) modalCloseBtn2.addEventListener("click", closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  // 3. Fetch and Render Bookmarked Jobs
  const savedGrid = document.getElementById("saved-jobs-grid");
  const savedEmpty = document.getElementById("saved-jobs-empty");

  function renderSavedJobs() {
    const savedJobs = window.Store.getSavedJobs(currentUser.id);
    countSavedEl.textContent = savedJobs.length;

    if (savedJobs.length === 0) {
      if (savedGrid) savedGrid.innerHTML = "";
      if (savedEmpty) savedEmpty.style.display = "block";
      return;
    }

    if (savedEmpty) savedEmpty.style.display = "none";

    savedGrid.innerHTML = savedJobs.map(job => {
      const companyName = job.company ? job.company.name : "Company Name";
      const companyLetter = companyName.charAt(0);
      const salaryText = job.salaryMin && job.salaryMax 
        ? `KES ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()}` 
        : "Salary Undisclosed";

      return `
        <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; min-height: 180px;">
          <div>
            <div style="display: flex; justify-content: space-between; align-items: center">
              <div class="company-logo-stub" style="width: 36px; height: 36px; font-size: 0.9rem">${companyLetter}</div>
              <button class="btn btn-outline btn-sm unsave-btn" style="padding: 4px; border: none; color: var(--destructive);" data-id="${job.id}" title="Remove Bookmark">
                <i data-lucide="heart-off" style="width: 16px; height: 16px;"></i>
              </button>
            </div>
            <h3 class="card-title" style="font-size: 1.05rem; margin-top: 10px;">
              <a href="job-detail.html?id=${job.id}">${job.title}</a>
            </h3>
            <p class="card-subtitle" style="margin-bottom: 8px">${companyName}</p>
            <p style="font-size: 0.85rem; color: var(--text-muted)"><i data-lucide="map-pin" style="width:12px; height:12px; display:inline-block; vertical-align:middle; margin-right:4px"></i>${job.county} County</p>
          </div>
          <div class="job-card-footer" style="padding-top: 10px; margin-top: 8px">
            <span style="font-size: 0.85rem; font-weight:600; color:var(--foreground)">${salaryText}</span>
            <a href="job-detail.html?id=${job.id}" class="btn btn-outline btn-sm">Apply</a>
          </div>
        </div>
      `;
    }).join("");

    // Bind Unsave buttons
    document.querySelectorAll(".unsave-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const res = window.Store.toggleSaveJob(currentUser.id, id);
        if (res.success) {
          window.showToast("Bookmark removed successfully.", "info");
          renderSavedJobs();
        }
      });
    });

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // Sidebar logout override
  const sidebarLogout = document.getElementById("sidebar-logout-btn");
  if (sidebarLogout) {
    sidebarLogout.addEventListener("click", (e) => {
      e.preventDefault();
      window.Store.logout();
      window.showToast("Logged out successfully!", "success");
      setTimeout(() => { window.location.href = "index.html"; }, 800);
    });
  }

  // Draw Dashboard contents
  renderApplications();
  renderSavedJobs();
});
