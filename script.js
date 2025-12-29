// Hamburger Menu Toggle
function toggleMenu() {
    const menu = document.querySelector(".menu-links");
    const icon = document.querySelector(".hamburger-icon");
    menu.classList.toggle("open");
    icon.classList.toggle("open");
}

// Dark Mode Setup
document.addEventListener('DOMContentLoaded', function() {
    // Enable dark mode by default
    document.body.classList.add('dark-mode');
    document.getElementById('dark-mode-toggle').textContent = '☀️';
    if (document.getElementById('dark-mode-toggle-mobile')) {
        document.getElementById('dark-mode-toggle-mobile').textContent = '☀️';
    }

    // Toggle dark mode and icon
    document.getElementById('dark-mode-toggle').onclick = function() {
        document.body.classList.toggle('dark-mode');
        this.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
        if (document.getElementById('dark-mode-toggle-mobile')) {
            document.getElementById('dark-mode-toggle-mobile').textContent = this.textContent;
        }
    };

    const mobileToggle = document.getElementById('dark-mode-toggle-mobile');
    if (mobileToggle) {
        mobileToggle.onclick = function() {
            document.body.classList.toggle('dark-mode');
            this.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
            document.getElementById('dark-mode-toggle').textContent = this.textContent;
        };
    }
});

// Project Card Toggle
function toggleProject(card) {
    // Close all other cards
    const allCards = document.querySelectorAll('.project-card');
    allCards.forEach(c => {
        if (c !== card && c.classList.contains('expanded')) {
            c.classList.remove('expanded');
        }
    });

    // Toggle clicked card
    card.classList.toggle('expanded');
}

// Certificate Tabs
function showCertificates(category) {
    // Hide all certificate contents
    const contents = document.querySelectorAll('.cert-content');
    contents.forEach(content => content.classList.remove('active'));

    // Remove active class from all tabs
    const tabs = document.querySelectorAll('.cert-tab');
    tabs.forEach(tab => tab.classList.remove('active'));

    // Show selected content and activate tab
    document.getElementById(category).classList.add('active');
    event.target.classList.add('active');
}

// Certificate Modal
function openCertModal(imageSrc) {
    event.stopPropagation();
    const modal = document.getElementById('certModal');
    const modalImg = document.getElementById('certModalImage');
    modal.classList.add('active');
    modalImg.src = imageSrc;
}

function closeCertModal() {
    const modal = document.getElementById('certModal');
    modal.classList.remove('active');
}

// Project Modal
function openProjectModal(imageSrc) {
    event.stopPropagation();
    const modal = document.getElementById('projectModal');
    const modalImg = document.getElementById('projectModalImage');
    modal.classList.add('active');
    modalImg.src = imageSrc;
}

function closeProjectModal() {
    const modal = document.getElementById('projectModal');
    modal.classList.remove('active');
}