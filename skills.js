const username = "alanalisbinski";

const repos = await fetch(
  `https://api.github.com/users/${username}/repos?per_page=100&type=owner`
).then(r => r.json());

const totals = {};

await Promise.all(
  repos.filter(repo => !repo.fork).map(async repo => {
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
  .sort((a, b) => b.percentage - a.percentage);

  async function loadGitHubSkills() {
  const container = document.querySelector("#github-skills");
  if (!container) return;

  container.textContent = "Loading skills...";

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

    container.innerHTML = skills
      .map(skill => `
        <div class="skill-row">
          <div class="skill-label">
            <span>${skill.language}</span>
            <span>${skill.percentage}%</span>
          </div>
          <div class="skill-bar">
            <div style="width: ${skill.percentage}%"></div>
          </div>
        </div>
      `)
      .join("");
  } catch (error) {
    container.textContent = "Unable to load GitHub skills.";
    console.error(error);
  }
}

loadGitHubSkills();