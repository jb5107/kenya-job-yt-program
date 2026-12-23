// KenyaJobs — Employer Dashboard Script

document.addEventListener("DOMContentLoaded", () => {
  // 1. Enforce Employer Authentication
  if (!window.requireAuth || !window.requireAuth(["employer"])) return;

  const currentUser = window.Store.getCurrentUser();
  
  // 2. Fetch company and verify setup
  const company = window.Store.getCompanyByOwner(currentUser.id);
  
  // Update welcome header name
  document.getElementById("welcome-employer-title").textContent = `Welcome, ${currentUser.fullName}`;

  if (!company) {
    window.showToast("Please complete your company profile to activate your dashboard.", "info");
    setTimeout(() => {
      window.location.href = "employer-company.html";
    }, 1500);
    return;
  }

  // 3. Populate Stats
  const employerJobs = window.Store.getJobs({ companyId: company.id, allStatuses: true });
  document.getElementById("count-employer-jobs").textContent = employerJobs.length;

  const verifyBadge = document.getElementById("employer-verify-badge");
  if (company.isVerified) {
    verifyBadge.innerHTML = `<span class="badge badge-success"><i data-lucide="check-circle" style="width:12px; height:12px; margin-right:4px; display:inline-block; vertical-align:middle"></i>Verified Employer</span>`;
  } else {
    verifyBadge.innerHTML = `<span class="badge badge-secondary">Pending Verification</span>`;
  }

  // 4. Render Applicants Table
  const tableEl = document.getElementById("applicants-table");
  const tableBody = document.getElementById("applicants-table-body");
  const emptyLog = document.getElementById("applicants-empty-log");
  const countAppsEl = document.getElementById("count-employer-apps");

  // Modal elements
  const modalOverlay = document.getElementById("app-modal-overlay");
  const modalCloseBtn = document.getElementById("close-modal-btn");
  const modalCloseBtn2 = document.getElementById("close-modal-btn-2");
  const modalCandidateName = document.getElementById("modal-candidate-name");
  const modalJobTitle = document.getElementById("modal-job-title");
  
  const modalCandidateEmail = document.getElementById("modal-candidate-email");
  const modalCandidateSkills = document.getElementById("modal-candidate-skills");
  const modalCandidateEdu = document.getElementById("modal-candidate-edu");
  const modalCandidateExp = document.getElementById("modal-candidate-exp");
  
  const modalCoverText = document.getElementById("modal-cover-letter-text");

  function renderApplicants() {
    const apps = window.Store.getApplications({ employerOwnerId: currentUser.id });
    countAppsEl.textContent = apps.length;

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

      // Candidate Profile info stubs for modal pass-in
      const prof = app.seekerProfile || {};
      const skills = prof.skills || "None listed";
      const edu = prof.educationLevel || "Undisclosed";
      const exp = prof.experienceYears || 0;

      // Action buttons depending on state
      let actionsHtml = "";
      if (app.status === "pending") {
        actionsHtml = `
          <div style="display: flex; gap: 8px;">
            <button class="btn btn-primary btn-sm shortlist-btn" data-id="${app.id}">Shortlist</button>
            <button class="btn btn-danger btn-sm reject-btn" data-id="${app.id}">Reject</button>
          </div>
        `;
      } else {
        actionsHtml = `<span style="font-size: 0.85rem; color: var(--text-muted); font-style: italic;">Reviewed</span>`;
      }

      return `
        <tr>
          <td>
            <div style="font-weight: 600;">${app.seekerName}</div>
            <div style="font-size: 0.8rem; color: var(--text-muted);">${app.seekerEmail}</div>
          </td>
          <td>${app.jobTitle}</td>
          <td>${app.appliedAt}</td>
          <td><span class="badge ${badgeClass}">${app.status}</span></td>
          <td>
            <button class="btn btn-outline btn-sm view-candidate-btn" 
              data-name="${encodeURIComponent(app.seekerName)}" 
              data-title="${encodeURIComponent(app.jobTitle)}" 
              data-letter="${encodeURIComponent(app.coverLetter)}"
              data-email="${encodeURIComponent(app.seekerEmail)}"
              data-skills="${encodeURIComponent(skills)}"
              data-edu="${encodeURIComponent(edu)}"
              data-exp="${exp}">
              Read Letter
            </button>
          </td>
          <td>${actionsHtml}</td>
        </tr>
      `;
    }).join("");

    // Bind Read Letter clicks
    document.querySelectorAll(".view-candidate-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        modalCandidateName.textContent = decodeURIComponent(btn.getAttribute("data-name"));
        modalJobTitle.textContent = decodeURIComponent(btn.getAttribute("data-title"));
        
        modalCandidateEmail.textContent = decodeURIComponent(btn.getAttribute("data-email"));
        modalCandidateSkills.textContent = decodeURIComponent(btn.getAttribute("data-skills"));
        modalCandidateEdu.textContent = decodeURIComponent(btn.getAttribute("data-edu"));
        modalCandidateExp.textContent = btn.getAttribute("data-exp");
        
        modalCoverText.textContent = decodeURIComponent(btn.getAttribute("data-letter"));
        modalOverlay.classList.add("active");
      });
    });

    // Bind Shortlist clicks
    document.querySelectorAll(".shortlist-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const res = window.Store.updateApplicationStatus(id, "shortlisted");
        if (res.success) {
          window.showToast("Candidate shortlisted successfully!", "success");
          renderApplicants();
        }
      });
    });

    // Bind Reject clicks
    document.querySelectorAll(".reject-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const res = window.Store.updateApplicationStatus(id, "rejected");
        if (res.success) {
          window.showToast("Candidate application rejected.", "info");
          renderApplicants();
        }
      });
    });

    if (typeof lucide !== "undefined") {
      lucide.createIcons();
    }
  }

  // Cover Letter Modal closes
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

  // Draw dashboard
  renderApplicants();
});
