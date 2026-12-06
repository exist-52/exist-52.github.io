const GITHUB_USERNAME = 'exist-52';
const EMAIL_ADDRESS = 'Galo_dev_art@proton.me';

// Copy email to clipboard with visual feedback
const copyEmailBtn = document.getElementById('copy-email-btn');
const emailLabel = document.getElementById('email-label');

if (copyEmailBtn && emailLabel) {
  copyEmailBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      const originalText = emailLabel.textContent;
      emailLabel.textContent = 'Copied!';
      copyEmailBtn.classList.add('border-emerald-500/50', 'text-emerald-400');
      setTimeout(() => {
        emailLabel.textContent = originalText;
        copyEmailBtn.classList.remove('border-emerald-500/50', 'text-emerald-400');
      }, 2000);
    } catch {
      window.location.href = `mailto:${EMAIL_ADDRESS}`;
    }
  });
}

// Escape HTML helper to prevent XSS from repo descriptions
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// Render repository cards
function renderProjects(repos) {
  const grid = document.getElementById('projects-grid');
  if (!grid) return;

  if (!repos.length) {
    grid.innerHTML = `
      <div class="col-span-full p-6 rounded-lg bg-card border border-border text-center text-sm text-zinc-400">
        No public Rust repositories found right now. Check out 
        <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" class="text-rust underline">GitHub</a> directly.
      </div>
    `;
    return;
  }

  grid.innerHTML = repos.map(repo => `
    <a href="${repo.html_url}" target="_blank" rel="noopener noreferrer"
       class="group flex flex-col justify-between p-5 rounded-lg bg-card hover:bg-[#1c2128] border border-border hover:border-rust/60 transition duration-200">
      <div>
        <div class="flex items-start justify-between gap-2">
          <h3 class="font-mono font-semibold text-white group-hover:text-rust transition truncate">
            ${escapeHtml(repo.name)}
          </h3>
          <svg class="w-4 h-4 text-zinc-500 group-hover:text-rust shrink-0 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 17L17 7M7 7h10v10"/>
          </svg>
        </div>
        <p class="text-xs sm:text-sm text-zinc-400 mt-2.5 line-clamp-3 leading-relaxed">
          ${escapeHtml(repo.description) || 'A Rust project built by exist-52.'}
        </p>
      </div>

      <div class="mt-5 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-mono text-zinc-500">
        <span class="inline-flex items-center gap-1.5 text-zinc-300">
          <span class="w-2.5 h-2.5 rounded-full bg-rust inline-block"></span>
          Rust
        </span>
        <div class="flex items-center gap-3">
          ${repo.stargazers_count > 0 ? `<span>★ ${repo.stargazers_count}</span>` : ''}
          <span>Updated ${new Date(repo.updated_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
        </div>
      </div>
    </a>
  `).join('');
}

// Fetch user repositories from GitHub API and keep ONLY Rust projects (ignoring PHP)
async function loadRustProjects() {
  const statusEl = document.getElementById('repo-status');
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`);
    if (!response.ok) throw new Error('GitHub API rate limit or network error');

    const repos = await response.json();

    // Filter strictly for Rust projects (and exclude forks/PHP)
    const rustRepos = repos
      .filter(repo => {
        const lang = (repo.language || '').toLowerCase();
        return lang === 'rust' && !repo.fork;
      })
      .slice(0, 2); // Show the two Rust projects

    if (statusEl) statusEl.textContent = `${rustRepos.length} rust repo${rustRepos.length === 1 ? '' : 's'}`;
    renderProjects(rustRepos);
  } catch (err) {
    console.error(err);
    if (statusEl) statusEl.textContent = 'offline fallback';
    // Graceful fallback if GitHub API rate-limits
    renderProjects([
      {
        name: 'rust-project-1',
        html_url: `https://github.com/${GITHUB_USERNAME}`,
        description: 'Systems / backend Rust project. View source code on GitHub.',
        stargazers_count: 0,
        updated_at: new Date().toISOString()
      },
      {
        name: 'rust-project-2',
        html_url: `https://github.com/${GITHUB_USERNAME}`,
        description: 'Rust application & backend engineering. View source code on GitHub.',
        stargazers_count: 0,
        updated_at: new Date().toISOString()
      }
    ]);
  }
}

document.addEventListener('DOMContentLoaded', loadRustProjects);
