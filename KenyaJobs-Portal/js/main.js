// KenyaJobs — Shared JS (Navbar, Footer, Theme, Notifications)

document.addEventListener("DOMContentLoaded", () => {
  // 1. Initialise theme
  initTheme();

  // 2. Render navbar and footer
  renderNavbar();
  renderFooter();

  // 3. Setup drawer toggle listeners (must be done after navbar is rendered)
  setupMobileDrawer();

  // 4. Initialise icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
});

// Theme Management
function initTheme() {
  const isDark = localStorage.getItem("kj_theme") === "dark" || 
                 (!("kj_theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches);
  if (isDark) {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

function toggleTheme() {
  const isCurrentlyDark = document.documentElement.classList.contains("dark");
  if (isCurrentlyDark) {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("kj_theme", "light");
  } else {
    document.documentElement.classList.add("dark");
    localStorage.setItem("kj_theme", "dark");
  }
  
  // Refresh icons inside theme button if needed
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }
}

// Dynamic Navbar Generation
function renderNavbar() {
  const navContainer = document.getElementById("navbar");
  if (!navContainer) return;

  const currentUser = window.Store ? window.Store.getCurrentUser() : null;
  const currentPath = window.location.pathname.split("/").pop();

  // Logo stub
  let navHtml = `
    <a href="index.html" class="logo">
      <div class="logo-icon">
        <i data-lucide="briefcase"></i>
      </div>
      <span>KenyaJobs</span>
    </a>
  `;

  // Links based on authentication
  let linksHtml = `<ul class="nav-links">`;
  linksHtml += `<li><a href="jobs.html" class="nav-link ${currentPath === 'jobs.html' ? 'active' : ''}">Find Jobs</a></li>`;

  if (currentUser) {
    if (currentUser.role === "seeker") {
      linksHtml += `<li><a href="seeker-dashboard.html" class="nav-link ${currentPath === 'seeker-dashboard.html' ? 'active' : ''}">My Applications</a></li>`;
      linksHtml += `<li><a href="seeker-profile.html" class="nav-link ${currentPath === 'seeker-profile.html' ? 'active' : ''}">My Profile</a></li>`;
    } else if (currentUser.role === "employer") {
      linksHtml += `<li><a href="employer-dashboard.html" class="nav-link ${currentPath === 'employer-dashboard.html' ? 'active' : ''}">Employer Dashboard</a></li>`;
      linksHtml += `<li><a href="employer-new-job.html" class="nav-link ${currentPath === 'employer-new-job.html' ? 'active' : ''}">Post a Job</a></li>`;
    } else if (currentUser.role === "admin") {
      linksHtml += `<li><a href="admin-dashboard.html" class="nav-link ${currentPath === 'admin-dashboard.html' ? 'active' : ''}">Admin Control</a></li>`;
    }
  }
  linksHtml += `</ul>`;

  // Actions based on authentication
  let actionsHtml = `<div class="nav-actions">`;
  
  // Theme toggle button
  actionsHtml += `
    <button class="theme-toggle-btn" onclick="toggleTheme()" aria-label="Toggle theme">
      <i data-lucide="sun" class="light-only-icon" style="display: var(--light-display, block)"></i>
      <i data-lucide="moon" class="dark-only-icon" style="display: var(--dark-display, none)"></i>
    </button>
  `;

  if (currentUser) {
    // User profile menu and logout
    actionsHtml += `
      <div style="display: flex; align-items: center; gap: 12px;">
        <span style="font-size: 0.9rem; font-weight: 500; color: var(--foreground);" class="desktop-only">
          Hi, ${currentUser.fullName.split(' ')[0]}
        </span>
        <button class="btn btn-outline btn-sm" id="logout-btn">Log Out</button>
      </div>
    `;
  } else {
    // Sign In / Sign Up buttons
    actionsHtml += `
      <a href="login.html" class="btn btn-outline btn-sm">Sign In</a>
      <a href="register.html" class="btn btn-primary btn-sm">Register</a>
    `;
  }

  // Mobile menu button
  actionsHtml += `
    <button class="menu-btn" id="mobile-menu-toggle" aria-label="Toggle menu">
      <i data-lucide="menu"></i>
    </button>
  </div>`;

  navContainer.innerHTML = navHtml + linksHtml + actionsHtml;

  // Add click listener for Logout
  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      if (window.Store) {
        window.Store.logout();
        showToast("Logged out successfully!", "success");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1000);
      }
    });
  }

  // Build Mobile Drawer dynamically
  renderMobileDrawer(currentUser, currentPath);
}

// Render Mobile Drawer
function renderMobileDrawer(currentUser, currentPath) {
  // Remove existing drawer overlay/drawer if present
  const oldDrawer = document.getElementById("mobile-drawer-container");
  if (oldDrawer) oldDrawer.remove();

  const container = document.createElement("div");
  container.id = "mobile-drawer-container";

  let drawerLinksHtml = `<li><a href="jobs.html" class="nav-link ${currentPath === 'jobs.html' ? 'active' : ''}">Find Jobs</a></li>`;

  if (currentUser) {
    if (currentUser.role === "seeker") {
      drawerLinksHtml += `<li><a href="seeker-dashboard.html" class="nav-link ${currentPath === 'seeker-dashboard.html' ? 'active' : ''}">My Applications</a></li>`;
      drawerLinksHtml += `<li><a href="seeker-profile.html" class="nav-link ${currentPath === 'seeker-profile.html' ? 'active' : ''}">My Profile</a></li>`;
    } else if (currentUser.role === "employer") {
      drawerLinksHtml += `<li><a href="employer-dashboard.html" class="nav-link ${currentPath === 'employer-dashboard.html' ? 'active' : ''}">Employer Dashboard</a></li>`;
      drawerLinksHtml += `<li><a href="employer-new-job.html" class="nav-link ${currentPath === 'employer-new-job.html' ? 'active' : ''}">Post a Job</a></li>`;
    } else if (currentUser.role === "admin") {
      drawerLinksHtml += `<li><a href="admin-dashboard.html" class="nav-link ${currentPath === 'admin-dashboard.html' ? 'active' : ''}">Admin Control</a></li>`;
    }
  }

  let drawerAuthHtml = "";
  if (currentUser) {
    drawerAuthHtml += `
      <div style="border-top: 1px solid var(--border-color); padding-top: 20px; margin-top: 10px;">
        <div style="font-weight: 600; font-size: 0.95rem; margin-bottom: 15px; color: var(--foreground)">
          Account: ${currentUser.fullName}
        </div>
        <button class="btn btn-outline" style="width: 100%" id="mobile-logout-btn">Log Out</button>
      </div>
    `;
  } else {
    drawerAuthHtml += `
      <div style="display: flex; flex-direction: column; gap: 12px; border-top: 1px solid var(--border-color); padding-top: 20px; margin-top: 10px;">
        <a href="login.html" class="btn btn-outline" style="width: 100%">Sign In</a>
        <a href="register.html" class="btn btn-primary" style="width: 100%">Register</a>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="drawer-overlay" id="mobile-drawer-overlay"></div>
    <div class="mobile-drawer" id="mobile-drawer">
      <div class="drawer-header">
        <a href="index.html" class="logo">
          <div class="logo-icon"><i data-lucide="briefcase"></i></div>
          <span>KenyaJobs</span>
        </a>
        <button class="mobile-close-btn" id="mobile-drawer-close" style="background:none; border:none; font-size:1.5rem; color:var(--foreground); cursor:pointer">
          <i data-lucide="x"></i>
        </button>
      </div>
      <ul class="drawer-links">
        ${drawerLinksHtml}
      </ul>
      ${drawerAuthHtml}
    </div>
  `;

  document.body.appendChild(container);

  // Mobile drawer logout
  const mobLogoutBtn = document.getElementById("mobile-logout-btn");
  if (mobLogoutBtn) {
    mobLogoutBtn.addEventListener("click", () => {
      if (window.Store) {
        window.Store.logout();
        showToast("Logged out successfully!", "success");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 1000);
      }
    });
  }
}

// Drawer Toggle Logic
function setupMobileDrawer() {
  const toggleBtn = document.getElementById("mobile-menu-toggle");
  const closeBtn = document.getElementById("mobile-drawer-close");
  const overlay = document.getElementById("mobile-drawer-overlay");
  const drawer = document.getElementById("mobile-drawer");

  if (!toggleBtn || !drawer) return;

  function openDrawer() {
    drawer.classList.add("open");
    overlay.classList.add("active");
  }

  function closeDrawer() {
    drawer.classList.remove("open");
    overlay.classList.remove("active");
  }

  toggleBtn.addEventListener("click", openDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);
}

// Footer Generation
function renderFooter() {
  const footerContainer = document.getElementById("footer");
  if (!footerContainer) return;

  footerContainer.className = "footer";
  footerContainer.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="logo footer-logo" style="margin-bottom: 15px">
            <div class="logo-icon"><i data-lucide="briefcase"></i></div>
            <span>KenyaJobs</span>
          </div>
          <p style="font-size: 0.9rem; line-height: 1.6; margin-bottom: 10px;">
            Kenya's premier job opportunity portal connecting talent with top employers across all 47 counties.
          </p>
        </div>
        <div>
          <h4 class="footer-title">Quick Links</h4>
          <ul class="footer-links">
            <li><a href="jobs.html">Browse Jobs</a></li>
            <li><a href="register.html">Create Account</a></li>
            <li><a href="login.html">Sign In</a></li>
          </ul>
        </div>
        <div>
          <h4 class="footer-title">Contact Us</h4>
          <p style="font-size: 0.9rem; margin-bottom: 8px;"><i data-lucide="mail" style="display:inline-block; width:14px; height:14px; vertical-align:middle; margin-right:6px"></i> emj5107@gmail.com</p>
          <p style="font-size: 0.9rem; margin-bottom: 8px;"><i data-lucide="phone" style="display:inline-block; width:14px; height:14px; vertical-align:middle; margin-right:6px"></i> +254716390672</p>
          <p style="font-size: 0.85rem; margin-top: 15px; opacity: 0.7;">&copy; 2026 Emmanuel Mutinda. All rights reserved.</p>
        </div>
      </div>
    </div>
  `;
}

// Shared Toast Notification System
function showToast(message, type = "success") {
  // Check if toast-container exists
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  // Create toast element
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  
  let iconName = "check-circle";
  if (type === "error") iconName = "alert-circle";
  if (type === "info") iconName = "info";

  toast.innerHTML = `
    <i data-lucide="${iconName}"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  
  // Create icons
  if (typeof lucide !== "undefined") {
    lucide.createIcons();
  }

  // Trigger animations
  setTimeout(() => toast.classList.add("show"), 10);

  // Automatically remove toast after 3 seconds
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Helper: Redirect if not logged in
function requireAuth(allowedRoles = null) {
  if (!window.Store) return;
  const user = window.Store.getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return false;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    window.location.href = "index.html";
    return false;
  }
  return true;
}

// Expose shared functions to window
window.showToast = showToast;
window.toggleTheme = toggleTheme;
window.requireAuth = requireAuth;
