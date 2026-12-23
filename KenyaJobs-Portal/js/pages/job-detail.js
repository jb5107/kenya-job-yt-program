// KenyaJobs — Job Detail Page Script

document.addEventListener("DOMContentLoaded", () => {
  if (!window.Store) return;

  const urlParams = new URLSearchParams(window.location.search);
  const jobId = urlParams.get("id");

  const loadingEl = document.getElementById("job-detail-loading");
  const contentEl = document.getElementById("job-detail-content");
  const notFoundEl = document.getElementById("job-detail-notfound");

  if (!jobId) {
    if (loadingEl) loadingEl.style.display = "none";
    if (notFoundEl) notFoundEl.style.display = "block";
    return;
  }

  // 1. Fetch Job data
  const job = window.Store.getJob(jobId);
  if (!job) {
    if (loadingEl) loadingEl.style.display = "none";
    if (notFoundEl) notFoundEl.style.display = "block";
    return;
  }

  // Populate data
  if (loadingEl) loadingEl.style.display = "none";
  if (contentEl) contentEl.style.display = "grid";

  // Text values
  document.getElementById("detail-title").textContent = job.title;
  document.getElementById("detail-company").textContent = job.company.name;
  document.getElementById("detail-company-logo").textContent = job.company.name.charAt(0);
  
  // Category Label
  const cats = window.Store.getCategories();
  const matchedCat = cats.find(c => c.slug === job.category);
  document.getElementById("detail-category-badge").textContent = matchedCat ? matchedCat.name : job.category;

  document.getElementById("detail-type-badge").textContent = job.jobType.replace("-", " ");
  document.getElementById("detail-level-badge").textContent = job.experienceLevel + " level";
  
  // County indicator
  document.getElementById("detail-county-badge").innerHTML = `
    <i data-lucide="map-pin" style="width: 14px; height: 14px; display: inline-block; vertical-align: middle; margin-right: 4px"></i>
    ${job.county} County
  `;

  // Salary Range
  const salaryText = job.salaryMin && job.salaryMax 
    ? `KES ${job.salaryMin.toLocaleString()} - ${job.salaryMax.toLocaleString()} / month` 
    : "Salary Undisclosed";
  document.getElementById("detail-salary").textContent = salaryText;
  document.getElementById("detail-deadline").textContent = job.applicationDeadline || "Open";

  // Desc & Requirements (Preserve breaks)
  document.getElementById("detail-description").textContent = job.description;
  document.getElementById("detail-requirements").textContent = job.requirements;

  // Sidebar Company Bio
  document.getElementById("sidebar-company-name").textContent = job.company.name;
  document.getElementById("sidebar-company-industry").textContent = job.company.industry || "General Industry";
  document.getElementById("sidebar-company-desc").textContent = job.company.description || "No company description provided.";
  document.getElementById("sidebar-company-size").textContent = `${job.company.employeeCount || '50+'} employees`;
  
  const compWeb = document.getElementById("sidebar-company-web");
  if (job.company.websiteUrl) {
    compWeb.href = job.company.websiteUrl;
    compWeb.textContent = job.company.websiteUrl.replace("https://", "").replace("http://", "");
    compWeb.parentElement.style.display = "flex";
  } else {
    compWeb.parentElement.style.display = "none";
  }

  document.getElementById("sidebar-company-profile-link").href = `company-detail.html?id=${job.company.id}`;

  // 2. Authentication & User Actions setup
  const currentUser = window.Store.getCurrentUser();
  const applyBtn = document.getElementById("apply-now-btn");
  const saveBtn = document.getElementById("save-job-btn");
  const saveText = document.getElementById("save-job-text");
  
  // Application Modal Elements
  const modalOverlay = document.getElementById("apply-modal-overlay");
  const applyForm = document.getElementById("apply-job-form");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const cancelApplyBtn = document.getElementById("cancel-apply-btn");

  if (!currentUser) {
    // Guest User
    applyBtn.textContent = "Sign In to Apply";
    applyBtn.addEventListener("click", () => {
      window.location.href = `login.html?redirect=job-detail.html?id=${job.id}`;
    });
    
    saveBtn.addEventListener("click", () => {
      window.location.href = `login.html?redirect=job-detail.html?id=${job.id}`;
    });
  } else if (currentUser.role === "seeker") {
    // Seeker User
    
    // Check if already applied
    const seekerApps = window.Store.getApplications({ seekerId: currentUser.id, jobId: job.id });
    if (seekerApps.length > 0) {
      applyBtn.disabled = true;
      applyBtn.textContent = "Application Submitted";
      applyBtn.className = "btn btn-secondary";
      applyBtn.style.width = "100%";
    } else {
      // Setup application modal opening
      applyBtn.addEventListener("click", () => {
        document.getElementById("apply-modal-job-title").textContent = job.title;
        document.getElementById("apply-modal-comp-name").textContent = job.company.name;
        modalOverlay.classList.add("active");
      });
    }

    // Bookmark Toggle Setup
    updateSaveButtonState();
    saveBtn.addEventListener("click", () => {
      const res = window.Store.toggleSaveJob(currentUser.id, job.id);
      if (res.success) {
        if (res.saved) {
          window.showToast("Job bookmarked successfully!", "success");
        } else {
          window.showToast("Job removed from bookmarks.", "info");
        }
        updateSaveButtonState();
      }
    });

  } else {
    // Employer / Admin User
    applyBtn.disabled = true;
    applyBtn.textContent = "Recruiter View Mode";
    applyBtn.className = "btn btn-outline";
    applyBtn.style.width = "100%";
    
    saveBtn.style.display = "none";
  }

  function updateSaveButtonState() {
    if (!currentUser) return;
    const isSaved = window.Store.isJobSaved(currentUser.id, job.id);
    if (isSaved) {
      saveText.textContent = "Saved";
      saveBtn.className = "btn btn-accent";
      saveBtn.querySelector("i").setAttribute("data-lucide", "heart-off");
      saveBtn.querySelector("i").style.fill = "none";
    } else {
      saveText.textContent = "Save Job";
      saveBtn.className = "btn btn-outline";
      saveBtn.querySelector("i").setAttribute("data-lucide", "heart");
      saveBtn.querySelector("i").style.fill = "none";
    }
    if (typeof lucide !== "undefined") lucide.createIcons();
  }

  // 3. Application Form Submitting
  function closeModal() {
    modalOverlay.classList.remove("active");
    applyForm.reset();
  }

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (cancelApplyBtn) cancelApplyBtn.addEventListener("click", closeModal);
  if (modalOverlay) {
    modalOverlay.addEventListener("click", (e) => {
      if (e.target === modalOverlay) closeModal();
    });
  }

  if (applyForm) {
    applyForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const letter = document.getElementById("cover-letter").value.trim();
      
      const res = window.Store.applyToJob(currentUser.id, job.id, letter);
      if (res.success) {
        window.showToast("Application submitted successfully!", "success");
        closeModal();
        
        applyBtn.disabled = true;
        applyBtn.textContent = "Application Submitted";
        applyBtn.className = "btn btn-secondary";
      } else {
        window.showToast(res.message || "Failed to submit application.", "error");
        closeModal();
      }
    });
  }

  // Reload icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
});
