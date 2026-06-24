document.addEventListener('DOMContentLoaded', () => {
  const membersList = document.getElementById('admin-members-list');
  const memberForm = document.getElementById('member-form');
  const memberIdInput = document.getElementById('member-id');
  const nameInput = document.getElementById('member-name');
  const roleInput = document.getElementById('member-role');
  const emailInput = document.getElementById('member-email');
  const phoneInput = document.getElementById('member-phone');
  const imageInput = document.getElementById('member-image');
  const bioInput = document.getElementById('member-bio');
  const formTitle = document.getElementById('form-title');
  const submitBtnText = document.getElementById('btn-submit-text');
  const cancelEditBtn = document.getElementById('btn-cancel-edit');
  const resetDbBtn = document.getElementById('btn-reset-db');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const toast = document.getElementById('toast');

  let teamMembers = [];

  // Default team data for reset
  const defaultTeam = [
    {
      "id": "1",
      "name": "רוני לוי",
      "role": "מנכ\"לית ומייסדת שותפה",
      "bio": "מובילה את החזון האסטרטגי והחדשנות ב-Sample-Proj. בעלת ניסיון של מעל עשור בהובלת סטארטאפים טכנולוגיים וניהול מוצר. חובבת קפה מושבעת ורכיבה על אופניים בסופי שבוע.",
      "email": "roni@sample-proj.co.il",
      "phone": "054-1234567",
      "color": "yellow",
      "image": "assets/roni.png"
    },
    {
      "id": "2",
      "name": "דניאל כהן",
      "role": "מפתח תוכנה ראשי",
      "bio": "ארכיטקט מערכת ומפתח Full-Stack שמדבר קוד בשלוש שפות שונות (ולא רק תכנות). אחראי על בניית התשתיות העמידות והמהירות של המוצרים שלנו. מנגן בגיטרה בס בזמנו הפנוי.",
      "email": "daniel@sample-proj.co.il",
      "phone": "052-7654321",
      "color": "cyan",
      "image": "assets/daniel.png"
    },
    {
      "id": "3",
      "name": "מיכל אברהם",
      "role": "מעצבת מוצר ראשית",
      "bio": "יוצרת חוויות משתמש מרהיבות ואינטואיטיביות. מתמחה בעיצוב ממשקים (UI/UX), בניית מיתוג ואינטגרציות של מערכות עיצוב מורכבות. מאמינה שאין דבר כזה \"יותר מדי צבע\".",
      "email": "michal@sample-proj.co.il",
      "phone": "050-9876543",
      "color": "green",
      "image": "assets/michal.png"
    },
    {
      "id": "4",
      "name": "איתי מזרחי",
      "role": "מנהל שיווק וקהילה",
      "bio": "אחראי על הקשר החי של החברה עם הלקוחות ועל הפצת הבשורה. מומחה בקמפיינים יצירתיים ברשתות, כתיבת תוכן מרתק וניהול קהילות טכנולוגיות תוססות. תמיד מעודכן בטרנדים הכי חמים ברשת.",
      "email": "itai@sample-proj.co.il",
      "phone": "053-1112223",
      "color": "pink",
      "image": "assets/itai.png"
    }
  ];

  // --- 1. Load Data ---
  const loadMembers = async () => {
    try {
      const response = await fetch('api.php');
      if (!response.ok) throw new Error('שגיאה בקריאת הנתונים מהשרת');
      teamMembers = await response.json();
      renderAdminList();
    } catch (error) {
      console.error(error);
      showToast('⚠️ שגיאה בטעינת הנתונים!');
    }
  };

  // --- 2. Save Data ---
  const saveMembers = async () => {
    try {
      const response = await fetch('api.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(teamMembers)
      });
      if (!response.ok) throw new Error('שגיאה בשמירת הנתונים בשרת');
      showToast('💾 השינויים נשמרו בהצלחה!');
      renderAdminList();
    } catch (error) {
      console.error(error);
      showToast('⚠️ שגיאה בשמירת הנתונים!');
    }
  };

  // --- 3. Render Admin List ---
  const renderAdminList = () => {
    membersList.innerHTML = '';
    
    if (teamMembers.length === 0) {
      membersList.innerHTML = '<div style="padding: 2rem; text-align: center; font-weight: 700;">אין חברי צוות להצגה. הוסף חבר צוות חדש! ⚡</div>';
      return;
    }

    teamMembers.forEach((member, index) => {
      const row = document.createElement('div');
      row.className = 'admin-member-item';
      
      const defaultImgUrl = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE600'/><text x='50%' y='55%' font-family='sans-serif' font-weight='bold' font-size='12' fill='%23000' text-anchor='middle'>${member.name[0] || '?'}</text></svg>`;

      row.innerHTML = `
        <img class="admin-member-thumb" src="${member.image || 'assets/default.png'}" alt="" onerror="this.src='${defaultImgUrl}'">
        <div class="admin-member-details">
          <div class="admin-member-name">${member.name}</div>
          <div class="admin-member-role">${member.role}</div>
        </div>
        <div class="admin-member-controls">
          <button class="btn-ctrl btn-up" data-index="${index}" title="הזז למעלה" ${index === 0 ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>▲</button>
          <button class="btn-ctrl btn-down" data-index="${index}" title="הזז למטה" ${index === teamMembers.length - 1 ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>▼</button>
          <button class="btn-ctrl btn-edit" data-id="${member.id}" title="ערוך">✏️</button>
          <button class="btn-ctrl btn-delete" data-id="${member.id}" title="מחק">🗑️</button>
        </div>
      `;
      membersList.appendChild(row);
    });

    // Add event listeners to buttons
    document.querySelectorAll('.btn-up').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'));
        swapMembers(idx, idx - 1);
      });
    });

    document.querySelectorAll('.btn-down').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.target.getAttribute('data-index'));
        swapMembers(idx, idx + 1);
      });
    });

    document.querySelectorAll('.btn-edit').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        startEdit(id);
      });
    });

    document.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.getAttribute('data-id');
        deleteMember(id);
      });
    });
  };

  // --- 4. Swap Logic (Reordering) ---
  const swapMembers = (idx1, idx2) => {
    if (idx1 < 0 || idx1 >= teamMembers.length || idx2 < 0 || idx2 >= teamMembers.length) return;
    const temp = teamMembers[idx1];
    teamMembers[idx1] = teamMembers[idx2];
    teamMembers[idx2] = temp;
    saveMembers();
  };

  // --- 5. Delete Logic ---
  const deleteMember = (id) => {
    const member = teamMembers.find(m => m.id === id);
    if (!member) return;

    if (confirm(`האם אתה בטוח שברצונך למחוק את ${member.name} מהצוות?`)) {
      teamMembers = teamMembers.filter(m => m.id !== id);
      saveMembers();
      
      // If we deleted the member currently being edited, reset form
      if (memberIdInput.value === id) {
        resetForm();
      }
    }
  };

  // --- 6. Edit Logic ---
  const startEdit = (id) => {
    const member = teamMembers.find(m => m.id === id);
    if (!member) return;

    memberIdInput.value = member.id;
    nameInput.value = member.name;
    roleInput.value = member.role;
    emailInput.value = member.email;
    phoneInput.value = member.phone || '';
    imageInput.value = member.image || '';
    bioInput.value = member.bio;

    // Check color radio
    const colorRadio = document.querySelector(`input[name="member-color"][value="${member.color || 'yellow'}"]`);
    if (colorRadio) colorRadio.checked = true;

    formTitle.textContent = `עריכת חבר צוות: ${member.name}`;
    submitBtnText.textContent = 'שמור שינויים 💾';
    cancelEditBtn.style.display = 'block';

    // Scroll form into view
    memberForm.scrollIntoView({ behavior: 'smooth' });
  };

  const resetForm = () => {
    memberIdInput.value = '';
    memberForm.reset();
    formTitle.textContent = 'הוספת חבר צוות חדש';
    submitBtnText.textContent = 'הוסף צוות 💾';
    cancelEditBtn.style.display = 'none';
  };

  cancelEditBtn.addEventListener('click', resetForm);

  // --- 7. Form Submit (Save / Create) ---
  memberForm.addEventListener('submit', (e) => {
    e.preventDefault();

    // Simple validation check
    if (!nameInput.value.trim() || !roleInput.value.trim() || !emailInput.value.trim() || !bioInput.value.trim()) {
      showToast('⚠️ נא למלא את כל שדות החובה (*)');
      return;
    }

    const id = memberIdInput.value;
    const selectedColor = document.querySelector('input[name="member-color"]:checked').value;

    const memberData = {
      id: id || Date.now().toString(),
      name: nameInput.value.trim(),
      role: roleInput.value.trim(),
      email: emailInput.value.trim(),
      phone: phoneInput.value.trim(),
      image: imageInput.value.trim() || 'assets/default.png',
      bio: bioInput.value.trim(),
      color: selectedColor
    };

    if (id) {
      // Edit mode
      const idx = teamMembers.findIndex(m => m.id === id);
      if (idx !== -1) {
        teamMembers[idx] = memberData;
      }
    } else {
      // Create mode
      teamMembers.push(memberData);
    }

    saveMembers();
    resetForm();
  });

  // --- 8. Reset to Defaults ---
  resetDbBtn.addEventListener('click', () => {
    if (confirm('האם ברצונך לאפס את בסיס הנתונים להגדרות ברירת המחדל? פעולה זו תמחוק את כל חברי הצוות והשינויים שהוספת.')) {
      teamMembers = JSON.parse(JSON.stringify(defaultTeam));
      saveMembers();
      resetForm();
    }
  });

  // --- 9. Toast Alert Utility ---
  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  };

  // --- 10. Dark Mode Support ---
  if (localStorage.getItem('dark-mode') === 'enabled') {
    document.body.classList.add('dark-mode');
    updateThemeButtonUI(true);
  }

  themeToggleBtn.addEventListener('click', () => {
    const isDarkModeActive = document.body.classList.toggle('dark-mode');
    localStorage.setItem('dark-mode', isDarkModeActive ? 'enabled' : 'disabled');
    updateThemeButtonUI(isDarkModeActive);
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

  // Run initial load
  loadMembers();
});
