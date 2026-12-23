// KenyaJobs — Seeker Profile Edit Page Script

document.addEventListener("DOMContentLoaded", () => {
  // 1. Enforce Role
  if (!window.requireAuth || !window.requireAuth(["seeker"])) return;

  const currentUser = window.Store.getCurrentUser();
  const form = document.getElementById("profile-edit-form");
  const countySelect = document.getElementById("prof-county");

  // Populate counties
  const counties = window.Store.getCounties();
  counties.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    countySelect.appendChild(opt);
  });

  // 2. Fetch and prefill Profile data
  const profile = window.Store.getSeekerProfile(currentUser.id);
  
  document.getElementById("prof-fullName").value = currentUser.fullName;
  
  if (profile) {
    document.getElementById("prof-headline").value = profile.headline || "";
    document.getElementById("prof-summary").value = profile.summary || "";
    document.getElementById("prof-county").value = profile.county || "";
    document.getElementById("prof-location").value = profile.location || "";
    document.getElementById("prof-experience").value = profile.experienceYears || 0;
    document.getElementById("prof-education").value = profile.educationLevel || "";
    document.getElementById("prof-skills").value = profile.skills || "";
  }

  // 3. Handle Submit
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const fullName = document.getElementById("prof-fullName").value.trim();
    const headline = document.getElementById("prof-headline").value.trim();
    const summary = document.getElementById("prof-summary").value.trim();
    const county = document.getElementById("prof-county").value;
    const location = document.getElementById("prof-location").value.trim();
    const experienceYears = Number(document.getElementById("prof-experience").value);
    const educationLevel = document.getElementById("prof-education").value;
    const skills = document.getElementById("prof-skills").value.trim();

    const profileData = {
      fullName,
      headline,
      summary,
      county,
      location,
      experienceYears,
      educationLevel,
      skills
    };

    const res = window.Store.updateSeekerProfile(currentUser.id, profileData);
    if (res.success) {
      window.showToast("Profile details saved successfully!", "success");
      
      // Update header welcome dynamic rendering (trigger navbar redraw)
      if (window.renderNavbar) {
        window.renderNavbar();
      }
    } else {
      window.showToast("Failed to save profile. Try again.", "error");
    }
  });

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
});
