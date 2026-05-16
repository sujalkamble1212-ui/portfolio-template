// LOAD SAVED THEME

document.getElementById("linkedinLink").href = CONFIG.linkedin;

document.getElementById("githubLink").href = CONFIG.github;

document.getElementById("xLink").href = CONFIG.x;
window.addEventListener("DOMContentLoaded", () => {

  const savedTheme = localStorage.getItem("theme");
  const btn = document.getElementById("themeBtn");

  if (savedTheme === "dark") {

    document.body.classList.add("dark");

    btn.innerHTML = '<i class="fa-solid fa-sun"></i>';

  } else {

    btn.innerHTML = '<i class="fa-solid fa-moon"></i>';

  }

});

// TOGGLE THEME
function toggleTheme() {

  const btn = document.getElementById("themeBtn");

  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {

    btn.innerHTML = '<i class="fa-solid fa-sun"></i>';

    localStorage.setItem("theme", "dark");

  } else {

    btn.innerHTML = '<i class="fa-solid fa-moon"></i>';

    localStorage.setItem("theme", "light");

  }
}

function scrollToSection(id) {
  const section = document.getElementById(id);
  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}



// =========================
// BACK TO TOP BUTTON
// =========================

const topBtn = document.getElementById("topBtn");

window.addEventListener("scroll", () => {
  if (window.scrollY > 400) {
    topBtn.style.display = "block";
  } else {
    topBtn.style.display = "none";
  }
});

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// =========================
// SCROLL ANIMATION
// =========================

const hiddenElements = document.querySelectorAll(
  ".section, .project-card, .cert-card, .timeline-item, .hobby-card, .stat-card, .contact-form",".map-container"
);

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
    }
  });
});

hiddenElements.forEach((el) => {
  el.classList.add("hidden");
  observer.observe(el);
});

// =========================
// MOBILE MENU
// =========================

function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("active");
}

// =========================
// AUTO LOAD PROJECTS
// =========================

document.addEventListener("DOMContentLoaded", function () {
  loadProjects();
});

// =========================
// GITHUB PROJECTS (AJAX)
// =========================


function loadProjects() {

  const grid = document.getElementById("projectGrid");

  grid.innerHTML = "<p>Loading projects...</p>";

  fetch(`https://api.github.com/users/${CONFIG.githubUser}/repos`, {

    headers: {

      Authorization: `Bearer ${CONFIG.githubToken}`

    }

  })

  .then(res => res.json())

  .then(async data => {

    // API ERROR CHECK
    if (!Array.isArray(data)) {

      console.log("GitHub API Error:", data);

      grid.innerHTML = "<p>Failed to load projects</p>";

      return;
    }

    let output = "";

    // LIMIT PROJECTS
    const repos = data.slice(0, 4);

    for (let repo of repos) {

      let langData = {};

      // FETCH LANGUAGES
      if (repo.languages_url) {

        let langResponse = await fetch(repo.languages_url, {

          headers: {

            Authorization: `Bearer ${CONFIG.githubToken}`

          }

        });

        langData = await langResponse.json();
      }

      // TOTAL LANGUAGE BYTES
      let total = Object.values(langData)
        .reduce((a, b) => a + b, 0);

      // LANGUAGE TAGS
      let langTags = Object.entries(langData)

        .map(([lang, value]) => {

          let percent = total
            ? ((value / total) * 100).toFixed(1)
            : 0;

          return `<span>${lang} ${percent}%</span>`;

        })

        .join("");

      // PROJECT CARD
      output += `

        <div class="project-card">

          <div class="project-top grad-1"><i class="fa-solid fa-diagram-project"></i></div>

          <div class="project-body">

            <div class="project-head">

              <h3>${repo.name}</h3>

              <span>↗</span>

            </div>

            <p>
              ${repo.description
                ? repo.description
                : "No description available"}
            </p>

            <div class="project-tags">

              ${langTags || `<span>Code</span>`}

            </div>

            <a href="${repo.html_url}" target="_blank">

              View Project →

            </a>

          </div>

        </div>

      `;
    }

    
grid.innerHTML = output;

// RE-APPLY ANIMATION
const newProjects = document.querySelectorAll(".project-card");

newProjects.forEach((el) => {

  el.classList.add("hidden");

  observer.observe(el);

});


  })

  .catch(err => {

    console.log(err);

    grid.innerHTML = "<p>Failed to load projects</p>";

  });

}

$(document).ready(function () {

  // back to top smooth scroll
  $("#topBtn").click(function () {
    $("html, body").animate({ scrollTop: 0 }, 600);
  });

  // hover effect
  $(document).on("mouseenter", ".project-card", function () {
    $(this).css("transform", "translateY(-5px)");
  });

  $(document).on("mouseleave", ".project-card", function () {
    $(this).css("transform", "translateY(0px)");
  });

  // =========================
  // CONTACT FORM VALIDATION + AJAX
  // =========================

  let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // ✅ LIVE VALIDATION (NEW ADDED PART)
  $("[name='name']").on("input", function () {
    if ($(this).val().trim().length >= 3) {
      $("#nameError").text("");
    }
  });

  $("[name='email']").on("input", function () {
    if (emailPattern.test($(this).val().trim())) {
      $("#emailError").text("");
    }
  });

  $("[name='subject']").on("input", function () {
    if ($(this).val().trim().length >= 3) {
      $("#subjectError").text("");
    }
  });

  $("[name='message']").on("input", function () {
    if ($(this).val().trim().length >= 10) {
      $("#messageError").text("");
    }
  });

  $(".contact-form").on("submit", function (e) {

    // 🔥 ALWAYS STOP DEFAULT FORM SUBMIT
    e.preventDefault();
    e.stopPropagation();

    let name = $("[name='name']").val().trim();
    let email = $("[name='email']").val().trim();
    let subject = $("[name='subject']").val().trim();
    let message = $("[name='message']").val().trim();

    $(".error").text("");

    let valid = true;

    // NAME
    if (name.length < 3) {
      $("#nameError").text("Name required (min 3 chars)");
      valid = false;
    }

    // EMAIL
    if (!emailPattern.test(email)) {
      $("#emailError").text("Valid email required");
      valid = false;
    }

    // SUBJECT
    if (subject.length < 3) {
      $("#subjectError").text("Subject required (min 3 chars)");
      valid = false;
    }

    // MESSAGE
    if (message.length < 10) {
      $("#messageError").text("Message required (min 10 chars)");
      valid = false;
    }

    // ❌ STOP HERE IF INVALID
    if (!valid) {
      return false;
    }

    // ✅ SEND ONLY IF VALID
    fetch(CONFIG.formspreeUrl, {
      method: "POST",
      body: new FormData(this),
      headers: {
        Accept: "application/json"
      }
    })

    .then(res => {
      if (res.ok) {

        $("#toast").addClass("show");

        setTimeout(() => {
          $("#toast").removeClass("show");
        }, 3000);

        this.reset();
      }
    })
    .catch(() => {
      alert("Network error");
    });

    return false;
  });

});