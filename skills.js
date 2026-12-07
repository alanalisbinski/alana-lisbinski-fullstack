async function loadGitHubSkills() {
  const container = document.querySelector("#github-skills");
  if (!container) return;

  try {
    const response = await fetch(
      "https://api.github.com/users/alanalisbinski/repos?per_page=100&type=owner"
    );

    if (!response.ok) throw new Error("GitHub API error");

    const repos = await response.json();
    const totals = {};

    await Promise.all(
      repos
        .filter(repo => !repo.fork)
        .map(async repo => {
          const languages = await fetch(repo.languages_url).then(r => r.json());

          for (const [language, bytes] of Object.entries(languages)) {
            totals[language] = (totals[language] || 0) + bytes;
          }
        })
    );

    const totalBytes = Object.values(totals).reduce((a, b) => a + b, 0);

    const skills = Object.entries(totals)
      .map(([language, bytes]) => ({
        language,
        percentage: Math.round((bytes / totalBytes) * 100)
      }))
      .sort((a, b) => b.percentage - a.percentage)
      .slice(0, 6);

    const RADIUS = 52;
    const CIRC = 2 * Math.PI * RADIUS;

    container.innerHTML = "";

    skills.forEach(skill => {
      const offset = CIRC - (skill.percentage / 100) * CIRC;

      const el = document.createElement("div");
      el.className = "skill-item";
      el.innerHTML = `
        <div class="skill-ring">
          <svg viewBox="0 0 120 120">
            <circle class="track" cx="60" cy="60" r="${RADIUS}"></circle>
            <circle class="progress" cx="60" cy="60" r="${RADIUS}"
              stroke-dasharray="${CIRC}"
              stroke-dashoffset="${CIRC}"></circle>
          </svg>
          <div class="skill-percent">${skill.percentage}%</div>
        </div>
        <div class="skill-label">${skill.language}</div>
      `;

      container.appendChild(el);

      requestAnimationFrame(() => {
        setTimeout(() => {
          el.querySelector(".progress").style.strokeDashoffset = offset;
        }, 100);
      });
    });
  } catch (error) {
    console.error(error);
  }
}

loadGitHubSkills();