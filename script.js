document.addEventListener('DOMContentLoaded', () => {
  const teamGrid = document.getElementById('team-grid');
  const themeToggleBtn = document.getElementById('theme-toggle');

  // --- Dynamic Team Loading from PHP API ---
  const loadTeamData = async () => {
    try {
      const response = await fetch('api.php');
      if (!response.ok) {
        throw new Error('שגיאה בטעינת הנתונים מהשרת');
      }
      const data = await response.json();
      renderTeam(data);
    } catch (error) {
      console.error(error);
      showErrorState();
    }
  };

  const renderTeam = (members) => {
    // Clear skeletons
    teamGrid.innerHTML = '';

    if (members.length === 0) {
      teamGrid.innerHTML = `
        <div class="error-card" style="grid-column: 1/-1; text-align: center; padding: 3rem; background: var(--accent-yellow); border: var(--brutalist-border-thick); box-shadow: var(--brutalist-shadow-md);">
          <h2 style="font-size: 2rem; font-weight: 900; margin-bottom: 1rem;">רשימת הצוות ריקה ⚡</h2>
          <p style="font-size: 1.2rem; font-weight: 700;">ניתן להוסיף עובדים חדשים דרך ממשק הניהול הנסתר.</p>
        </div>
      `;
      return;
    }

    members.forEach(member => {
      const article = document.createElement('article');
      article.className = 'team-member';
      article.setAttribute('data-color', member.color || 'yellow');
      article.id = `member-${member.id}`;

      // Extract first word of role for the badge tag
      const shortRole = member.role ? member.role.split(' ')[0] : 'צוות';

      article.innerHTML = `
        <div class="member-image-wrapper">
          <div class="member-image-frame">
            <img src="${member.image || 'assets/default.png'}" alt="${member.name} - ${member.role}" class="member-photo" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'300\\' height=\\'300\\' viewBox=\\'0 0 100 100\\'><rect width=\\'100%\\' height=\\'100%\\' fill=\\'%23FFE600\\' stroke=\\'%23000\\' stroke-width=\\'4\\'/><text x=\\'50%\\' y=\\'55%\\' font-family=\\'sans-serif\\' font-weight=\\'bold\\' font-size=\\'12\\' fill=\\'%23000\\' text-anchor=\\'middle\\'>${member.name}</text></svg>'">
            <div class="member-tag">${shortRole} ✦</div>
          </div>
        </div>
        <div class="member-info-wrapper">
          <span class="member-role" aria-hidden="true">${member.role}</span>
          <h2 class="member-name">${member.name}</h2>
          <p class="member-bio">${member.bio}</p>
          <address class="member-contact">
            <a href="mailto:${member.email}" class="contact-link" aria-label="שלח מייל ל${member.name}: ${member.email}">
              <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect width="20" height="16" x="2" y="4" rx="2"/>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
              </svg>
              ${member.email}
            </a>
            ${member.phone ? `
            <a href="tel:${member.phone}" class="contact-link" aria-label="התקשר ל${member.name}: ${member.phone}">
              <svg class="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
              </svg>
              ${member.phone}
            </a>
            ` : ''}
          </address>
        </div>
      `;

      teamGrid.appendChild(article);
    });
  };

  const showErrorState = () => {
    teamGrid.innerHTML = `
      <div class="error-card" style="grid-column: 1/-1; text-align: center; padding: 3rem; background: var(--accent-pink); border: var(--brutalist-border-thick); box-shadow: var(--brutalist-shadow-md); color: #000;">
        <h2 style="font-size: 2rem; font-weight: 900; margin-bottom: 1rem;">אופס! שגיאה בטעינת הצוות ⚡</h2>
        <p style="font-size: 1.2rem; font-weight: 700; margin-bottom: 1.5rem;">לא הצלחנו ליצור קשר עם השרת המקומי.</p>
        <button onclick="window.location.reload()" class="contact-link" style="margin: 0 auto; background: #fff; cursor: pointer;">נסה שוב 🔄</button>
      </div>
    `;
  };

  // Run team loading
  loadTeamData();

  // --- Dark/High-Contrast Mode Toggle ---
  if (localStorage.getItem('dark-mode') === 'enabled') {
    document.body.classList.add('dark-mode');
    updateThemeButtonUI(true);
  }

  themeToggleBtn.addEventListener('click', () => {
    const isDarkModeActive = document.body.classList.toggle('dark-mode');
    
    if (isDarkModeActive) {
      localStorage.setItem('dark-mode', 'enabled');
      updateThemeButtonUI(true);
    } else {
      localStorage.setItem('dark-mode', 'disabled');
      updateThemeButtonUI(false);
    }
  });

  function updateThemeButtonUI(isDark) {
    const btnText = themeToggleBtn.querySelector('span');
    if (isDark) {
      btnText.textContent = 'מצב בהיר / קלאסי';
      themeToggleBtn.setAttribute('aria-label', 'עבור למצב בהיר וקלאסי');
    } else {
      btnText.textContent = 'מצב כהה / ניגודיות';
      themeToggleBtn.setAttribute('aria-label', 'עבור למצב כהה וניגודיות גבוהה');
    }
  }
});
