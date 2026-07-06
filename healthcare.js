// ==================== STATE MANAGEMENT ====================
let appState = {
  activeSection: 'dashboard',
  theme: 'dark',
  waterIntake: 750, // ml
  waterGoal: 2500, // ml
  appointments: JSON.parse(localStorage.getItem('cp_appointments')) || [
    {
      id: 1,
      docName: 'Dr. Sarah Jenkins',
      docSpec: 'Cardiologist',
      date: '2026-07-15',
      time: '10:00 AM',
      type: 'Telehealth Call',
      status: 'Confirmed'
    }
  ],
  medicationAlarms: JSON.parse(localStorage.getItem('cp_med_alarms')) || [
    {
      id: 1,
      name: 'Lipitor',
      dose: '1 Tablet (20mg)',
      time: '08:00',
      active: true
    },
    {
      id: 2,
      name: 'Metformin',
      dose: '500mg (with meal)',
      time: '20:30',
      active: true
    }
  ],
  cart: [],
  activeCall: null,
  vitalsData: [
    { day: 'Mon', steps: 4200 },
    { day: 'Tue', steps: 7100 },
    { day: 'Wed', steps: 5800 },
    { day: 'Thu', steps: 9400 },
    { day: 'Fri', steps: 8492 },
    { day: 'Sat', steps: 6000 },
    { day: 'Sun', steps: 6500 }
  ]
};

// Doctors Database
const doctorsDb = [
  {
    id: 1,
    name: 'Dr. Sarah Jenkins',
    spec: 'Cardiologist',
    rating: 4.9,
    reviews: 142,
    fee: '$150',
    avail: 'Today',
    bio: 'Specializing in cardiovascular health, preventative cardiology, and blood pressure control operations.',
    avatar: 'SJ'
  },
  {
    id: 2,
    name: 'Dr. Marcus Vance',
    spec: 'Neurologist',
    rating: 4.8,
    reviews: 98,
    fee: '$180',
    avail: 'Tomorrow',
    bio: 'Expert in migraine treatment, sleep disorders, EEG diagnostics, and chronic neural pain care.',
    avatar: 'MV'
  },
  {
    id: 3,
    name: 'Dr. Emily Rose',
    spec: 'Pediatrician',
    rating: 4.9,
    reviews: 210,
    fee: '$120',
    avail: 'Today',
    bio: 'Dedicated to childhood growth tracking, vaccine schedules, adolescent care, and nutritional guide.',
    avatar: 'ER'
  },
  {
    id: 4,
    name: 'Dr. Alan Mercer',
    spec: 'General Physician',
    rating: 4.7,
    reviews: 320,
    fee: '$90',
    avail: 'Today',
    bio: 'Comprehensive checkups, common flu diagnosis, prescription management, and primary diagnostics.',
    avatar: 'AM'
  },
  {
    id: 5,
    name: 'Dr. Chloe Peterson',
    spec: 'Orthopedic',
    rating: 4.8,
    reviews: 115,
    fee: '$160',
    avail: 'Wed, Jul 8',
    bio: 'Expert in sports injuries, joint rehabilitation, bone fracture repair, and osteoarthritis clinical care.',
    avatar: 'CP'
  },
  {
    id: 6,
    name: 'Dr. Dev Raj',
    spec: 'Endocrinologist',
    rating: 4.9,
    reviews: 84,
    fee: '$170',
    avail: 'Thu, Jul 9',
    bio: 'Specialized diagnostic management of Type-1/2 diabetes, thyroid conditions, and hormonal imbalances.',
    avatar: 'DR'
  }
];

// Pharmacy Products
const pharmacyDb = [
  { id: 1, name: 'Aspirin (81mg Low Dose)', type: 'Prescription Refill', price: 9.99, desc: 'Safety coated tablets for cardio preventative care.' },
  { id: 2, name: 'Lipitor (Atorvastatin 20mg)', type: 'Prescription Refill', price: 24.50, desc: 'Cholesterol regulating therapeutic medication.' },
  { id: 3, name: 'Metformin (Glucophage 500mg)', type: 'Prescription Refill', price: 18.90, desc: 'Blood sugar management helper for Type-2 Diabetes.' },
  { id: 4, name: 'Albuterol HFA Inhaler', type: 'Prescription Refill', price: 35.00, desc: 'Bronchodilator for rapid relief of asthma symptoms.' },
  { id: 5, name: 'Amoxicillin (500mg Capsule)', type: 'Antibiotic Refill', price: 12.00, desc: 'Bacterial infection care prescription antibiotic.' },
  { id: 6, name: 'Vitamin D3 (5000 IU Gummy)', type: 'Over the Counter', price: 14.95, desc: 'Bone density support & immune wellness supplement.' }
];

// Hospital Map Pins info
const mapPinLocations = {
  'City General Trauma Hospital': { dist: '1.2 miles', beds: '14 available', phone: '+1 (555) 911-0112' },
  'Valley Wellness Medical Center': { dist: '2.8 miles', beds: '6 available', phone: '+1 (555) 911-0115' }
};

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  initLogin();
  initRouting();
  initTheme();
  renderWeeklyChart();
  updateWaterUI();
  renderAppointments();
  renderDoctorsGrid();
  renderPharmacyProducts();
  initSymptomChecker();
  initMedAlarms();
  initEmergencySOS();
  initTelehealth();
  initFitnessBand();
  
  // Set default theme attribute
  document.body.setAttribute('data-theme', appState.theme);

  // Auto-run alarm validation interval (every 10 seconds)
  setInterval(checkMedicationAlarms, 10000);
});

// ==================== TOAST ALERT SYSTEM ====================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-alerts-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = '';
  if (type === 'success') icon = '✓';
  else if (type === 'danger') icon = '⚠';
  else if (type === 'warning') icon = '⚡';
  else icon = 'ℹ';
  
  toast.innerHTML = `
    <span style="font-weight: 800; font-size: 1.1rem; color: #fff;">${icon}</span>
    <div>${message}</div>
  `;
  container.appendChild(toast);
  
  // Slide out and remove after 4 seconds
  setTimeout(() => {
    toast.style.animation = 'fadeIn 0.3s reverse forwards';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ==================== PERSISTENT CHAT HISTORY ====================
function saveChatHistory() {
  const sidebarNameEl = document.querySelector('.sidebar-user h4');
  let userKey = "guest";
  if (sidebarNameEl) {
    const t = sidebarNameEl.textContent.trim();
    if (t) userKey = t.replace(/\s+/g, '_').toLowerCase();
  }
  const chatMessages = document.getElementById('bot-chat-logs');
  if (chatMessages) {
    localStorage.setItem(`cp_chat_history_${userKey}`, chatMessages.innerHTML);
  }
}

function loadChatHistory() {
  const sidebarNameEl = document.querySelector('.sidebar-user h4');
  let userKey = "guest";
  if (sidebarNameEl) {
    const t = sidebarNameEl.textContent.trim();
    if (t) userKey = t.replace(/\s+/g, '_').toLowerCase();
  }
  const chatMessages = document.getElementById('bot-chat-logs');
  if (chatMessages) {
    const saved = localStorage.getItem(`cp_chat_history_${userKey}`);
    if (saved) {
      chatMessages.innerHTML = saved;
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  }
}

// Helper to hash password using SHA-256 for secure storage
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// ==================== LOGIN SYSTEM ====================
function initLogin() {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const guestBtn = document.getElementById('login-guest-btn');
  const loginPortal = document.getElementById('login-portal');
  const sidebar = document.getElementById('app-sidebar');
  const mainContent = document.getElementById('app-main');
  
  // Views toggle elements
  const toRegisterBtn = document.getElementById('to-register-btn');
  const toSigninBtn = document.getElementById('to-signin-btn');
  const signinView = document.getElementById('signin-view-container');
  const signupView = document.getElementById('signup-view-container');

  if (!loginForm || !registerForm) return;

  // Initialize persistent users database with hashed default password "password"
  let usersDbLocal = JSON.parse(localStorage.getItem('cp_registered_users')) || [
    { email: 'john.doe@carepulse.com', username: 'john.doe', passwordHash: '5e883727f7101f7f06f41071150609049a489886b93117765396d07193128211' }
  ];
  if (!localStorage.getItem('cp_registered_users')) {
    localStorage.setItem('cp_registered_users', JSON.stringify(usersDbLocal));
  }

  // Backwards compatibility migration check: convert any plain text passwords to hashes
  (async () => {
    try {
      let users = JSON.parse(localStorage.getItem('cp_registered_users')) || [];
      let migrated = false;
      for (let u of users) {
        if (u.password && !u.passwordHash) {
          u.passwordHash = await hashPassword(u.password);
          delete u.password;
          migrated = true;
        }
      }
      if (migrated) {
        localStorage.setItem('cp_registered_users', JSON.stringify(users));
      }
    } catch (e) {
      console.error("Migration failed:", e);
    }
  })();

  // Toggle View Event Listeners
  toRegisterBtn.addEventListener('click', (e) => {
    e.preventDefault();
    signinView.style.display = 'none';
    signupView.style.display = 'block';
    playBeep(600, 0.08);
  });

  toSigninBtn.addEventListener('click', (e) => {
    e.preventDefault();
    signupView.style.display = 'none';
    signinView.style.display = 'block';
    playBeep(600, 0.08);
  });

  const handleLoginSuccess = (username) => {
    const submitBtn = document.getElementById('login-submit-btn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="video-wave-animation" style="width: 24px; height: 12px; margin-right: 8px;" viewBox="0 0 100 20">
        <circle cx="10" cy="10" r="8" fill="#fff" opacity="0.3"></circle>
        <circle cx="50" cy="10" r="8" fill="#fff" opacity="0.6"></circle>
        <circle cx="90" cy="10" r="8" fill="#fff"></circle>
      </svg>
      <span>Authenticating...</span>
    `;
    
    playBeep(523.25, 0.1); // C5 note
    setTimeout(() => playBeep(659.25, 0.1), 100); // E5 note
    setTimeout(() => playBeep(783.99, 0.25), 200); // G5 note - chime chord!

    setTimeout(() => {
      loginPortal.classList.add('hidden');
      sidebar.style.display = 'flex';
      mainContent.style.display = 'flex';
      
      // Update sidebar username displays
      if (username) {
        const userTitle = document.getElementById('page-title-heading');
        const sidebarName = document.querySelector('.sidebar-user h4');
        const cleanName = username.split('@')[0].split('.').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        
        sidebarName.textContent = cleanName;
        userTitle.textContent = `Welcome Back, ${cleanName.split(' ')[0]}`;
      }
      
      // Load user-specific chat history
      loadChatHistory();
      
      // Refresh weekly chart animations
      renderWeeklyChart();
      
      // Remove portal from DOM after transition
      setTimeout(() => loginPortal.remove(), 600);
      showToast("Access Authorized. Clinical database online.", "success");
    }, 1200);
  };

  // Sign In Form Submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    
    // Hash the input password to compare securely
    const inputHash = await hashPassword(password);
    
    // Refresh user list from storage
    usersDbLocal = JSON.parse(localStorage.getItem('cp_registered_users')) || [];
    
    const matchedUser = usersDbLocal.find(u => 
      u.email.toLowerCase() === email.toLowerCase() && 
      (u.passwordHash === inputHash || u.password === password)
    );
    
    if (matchedUser) {
      handleLoginSuccess(matchedUser.username);
    } else {
      playBeep(220, 0.35, 'sawtooth'); // Error buzz
      showToast("Invalid credentials. Please verify your Email & Password.", "danger");
    }
  });

  // Sign Up Form Submission (Register Account)
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('register-email').value.trim();
    const username = document.getElementById('register-username').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;

    if (password !== confirmPassword) {
      playBeep(220, 0.2, 'square');
      showToast("Passwords do not match. Please verify.", "warning");
      return;
    }

    // Refresh user list from storage
    usersDbLocal = JSON.parse(localStorage.getItem('cp_registered_users')) || [];

    // CRITICAL: Username duplicate checking
    const usernameTaken = usersDbLocal.some(u => u.username.toLowerCase() === username.toLowerCase());
    if (usernameTaken) {
      playBeep(220, 0.25, 'sawtooth');
      showToast(`Username "${username}" is already taken! Please pick another one.`, "danger");
      return;
    }

    // Email duplicate checking
    const emailTaken = usersDbLocal.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (emailTaken) {
      playBeep(220, 0.25, 'sawtooth');
      showToast("Email address already registered! Please sign in.", "warning");
      return;
    }

    // Hash the password cryptographically before saving
    const passwordHash = await hashPassword(password);

    // Register user details securely
    const newUser = { email, username, passwordHash };
    usersDbLocal.push(newUser);
    localStorage.setItem('cp_registered_users', JSON.stringify(usersDbLocal));

    playBeep(880, 0.2); // High positive beep
    showToast("Credentials registered successfully! Please sign in.", "success");
    
    // Clear forms and switch back to sign-in screen
    document.getElementById('login-email').value = email;
    document.getElementById('login-password').value = '';
    registerForm.reset();
    
    signupView.style.display = 'none';
    signinView.style.display = 'block';
  });

  guestBtn.addEventListener('click', (e) => {
    e.preventDefault();
    handleLoginSuccess("guest.patient@carepulse.com");
  });
}

// ==================== NAVIGATION ROUTER ====================
function initRouting() {
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const sectionId = item.getAttribute('data-section');
      navigateToSection(sectionId);
    });
  });
}

function navigateToSection(sectionId) {
  // Update nav UI active class
  document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
  const activeNav = document.querySelector(`.nav-item[data-section="${sectionId}"]`);
  if (activeNav) activeNav.classList.add('active');

  // Update Section Visibility
  document.querySelectorAll('.content-section').forEach(el => el.classList.remove('active'));
  document.getElementById(`sec-${sectionId}`).classList.add('active');

  // Update Header Title
  const heading = document.getElementById('page-title-heading');
  const subheading = document.getElementById('page-subtitle-heading');
  
  appState.activeSection = sectionId;

  if (sectionId === 'dashboard') {
    heading.textContent = 'Welcome Back, John';
    subheading.textContent = "Here's your health summary for today.";
    renderWeeklyChart(); // Redraw chart animations when coming back
  } else if (sectionId === 'symptom-checker') {
    heading.textContent = 'AI Clinical Screening';
    subheading.textContent = 'Input symptoms to map matching treatments.';
  } else if (sectionId === 'doctor-finder') {
    heading.textContent = 'Medical Specialists Directory';
    subheading.textContent = 'Book clinic consultations or schedule telehealth calls.';
  } else if (sectionId === 'telehealth') {
    heading.textContent = 'Virtual Telehealth Consulting';
    subheading.textContent = 'Interactive video call interface with medical practitioners.';
  } else if (sectionId === 'pharmacy') {
    heading.textContent = 'E-Pharmacy & Prescriptions';
    subheading.textContent = 'Order refill shipping and schedule medication alert alarms.';
  } else if (sectionId === 'emergency') {
    heading.textContent = 'Emergency Assistance Center';
    subheading.textContent = 'Real-time SOS ambulance dispatches and mapping guides.';
  }
}

// ==================== THEME SYSTEM ====================
function initTheme() {
  const themes = ['dark', 'light', 'teal'];
  themes.forEach(t => {
    const btn = document.getElementById(`theme-${t}`);
    if (btn) {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.theme-btn').forEach(el => el.classList.remove('active'));
        btn.classList.add('active');
        document.body.setAttribute('data-theme', t);
        appState.theme = t;
        showToast(`Theme switched to ${t.toUpperCase()} mode.`, 'info');
      });
    }
  });
}

// ==================== AUDIO SYNTHESIZER ====================
// Uses Web Audio API to create synthesized sounds (medical sirens, alarm clock, call connect beeps)
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playBeep(frequency, duration, type = 'sine') {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);
    osc.type = type;
    
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.log("Audio synthesis blocked or not supported on this browser.");
  }
}

function playMedicalAlarmSound() {
  // Beep-beep alarm pulse
  let count = 0;
  const interval = setInterval(() => {
    if (!document.getElementById('pill-alarm-modal').classList.contains('active')) {
      clearInterval(interval);
      return;
    }
    playBeep(880, 0.15, 'square');
    setTimeout(() => playBeep(880, 0.15, 'square'), 200);
    count++;
    if (count > 20) clearInterval(interval); // Timeout safety
  }, 1000);
}

function playSosWarningSound() {
  const interval = setInterval(() => {
    if (!document.getElementById('sos-trigger-btn').classList.contains('active-sos')) {
      clearInterval(interval);
      return;
    }
    playBeep(440, 0.25, 'sawtooth');
    setTimeout(() => playBeep(554, 0.25, 'sawtooth'), 300);
  }, 800);
}

// ==================== WEEKLY CHART (SVG) ====================
function renderWeeklyChart() {
  const chartSvg = document.getElementById('vitals-svg-chart');
  const chartNodes = document.getElementById('chart-nodes');
  const linePath = document.getElementById('chart-line-path');
  const fillPath = document.getElementById('chart-fill-path');
  const tooltip = document.getElementById('chart-tooltip');
  
  if (!chartSvg || !chartNodes) return;
  
  // Clear any existing nodes
  chartNodes.innerHTML = '';
  
  const xCoords = [70, 150, 230, 310, 390, 470, 550];
  const maxSteps = 12000;
  const chartHeightMultiplier = 150;
  const chartBaseY = 180;
  
  let pathD = '';
  let fillD = `M ${xCoords[0]} ${chartBaseY} `;
  
  appState.vitalsData.forEach((d, idx) => {
    const x = xCoords[idx];
    // Map steps value to screen Y space (Y decreases as value increases in SVG coordinates)
    const y = chartBaseY - (d.steps / maxSteps) * chartHeightMultiplier;
    
    // Add path connections
    if (idx === 0) {
      pathD += `M ${x} ${y} `;
    } else {
      pathD += `L ${x} ${y} `;
    }
    fillD += `L ${x} ${y} `;
    
    // Create interactive glowing circle node
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', x);
    circle.setAttribute('cy', y);
    circle.setAttribute('class', 'chart-point');
    
    // Node hover event listeners for tooltips
    circle.addEventListener('mouseover', (e) => {
      tooltip.textContent = `${d.day}: ${d.steps.toLocaleString()} steps`;
      tooltip.style.opacity = 1;
      
      const bounds = chartSvg.getBoundingClientRect();
      const relativeX = e.clientX - bounds.left;
      const relativeY = e.clientY - bounds.top;
      
      tooltip.style.left = `${relativeX - 50}px`;
      tooltip.style.top = `${relativeY - 45}px`;
      
      playBeep(600, 0.05);
    });
    
    circle.addEventListener('mouseout', () => {
      tooltip.style.opacity = 0;
    });
    
    chartNodes.appendChild(circle);
  });
  
  // Close the SVG Fill shape anchor
  fillD += `L ${xCoords[xCoords.length - 1]} ${chartBaseY} Z`;
  
  // Draw paths with animation triggering
  linePath.setAttribute('d', pathD);
  fillPath.setAttribute('d', fillD);
  
  // Force animation restart
  linePath.style.animation = 'none';
  linePath.offsetHeight; /* trigger reflow */
  linePath.style.animation = null;
  
  fillPath.style.animation = 'none';
  fillPath.offsetHeight;
  fillPath.style.animation = null;
}

// ==================== WATER INTAKE TRACKER ====================
function updateWaterUI() {
  const percent = Math.min(100, (appState.waterIntake / appState.waterGoal) * 100);
  document.getElementById('water-wave-layer').style.height = `${percent}%`;
  document.getElementById('water-current-val').textContent = appState.waterIntake;
}

document.getElementById('water-add-250').addEventListener('click', () => {
  appState.waterIntake = Math.min(3000, appState.waterIntake + 250);
  updateWaterUI();
  playBeep(480, 0.1);
  showToast('Logged 250ml Water Intake.', 'success');
});

document.getElementById('water-add-500').addEventListener('click', () => {
  appState.waterIntake = Math.min(3000, appState.waterIntake + 500);
  updateWaterUI();
  playBeep(520, 0.1);
  showToast('Logged 500ml Water Intake.', 'success');
});

document.getElementById('water-reset').addEventListener('click', () => {
  appState.waterIntake = 0;
  updateWaterUI();
  playBeep(300, 0.15);
  showToast('Water logs reset for today.', 'warning');
});

// ==================== BOOKED APPOINTMENTS LIST ====================
function renderAppointments() {
  const list = document.getElementById('dashboard-appointments-list');
  if (!list) return;
  
  if (appState.appointments.length === 0) {
    list.innerHTML = `<p style="font-size:0.8rem; color:var(--text-muted); text-align:center; padding: 2rem 0;">No upcoming appointments booked.</p>`;
    return;
  }
  
  list.innerHTML = '';
  appState.appointments.forEach(app => {
    const dt = new Date(app.date);
    const day = dt.getDate() || '15';
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const month = months[dt.getMonth()] || 'Jul';
    
    const item = document.createElement('div');
    item.className = 'appointment-item';
    item.innerHTML = `
      <div class="appointment-date-badge">
        <span>${day}</span>
        <span>${month}</span>
      </div>
      <div class="appointment-details">
        <h5>${app.docName}</h5>
        <p>${app.docSpec} • ${app.time} (${app.type})</p>
      </div>
      <div class="appointment-status">${app.status}</div>
    `;
    list.appendChild(item);
  });
}

// ==================== AI SYMPTOM CHECKER ====================
let chatAttachedFileBase64 = null;
let chatAttachedFileName = '';

function initSymptomChecker() {
  const presets = document.querySelectorAll('.symptom-preset');
  const chatInput = document.getElementById('bot-chat-input');
  const sendBtn = document.getElementById('bot-chat-send');
  
  // File Upload Elements
  const attachBtn = document.getElementById('bot-attach-trigger');
  const fileInput = document.getElementById('bot-report-upload');
  const previewRow = document.getElementById('chat-upload-preview');
  const previewImg = document.getElementById('chat-preview-img');
  const previewName = document.getElementById('chat-preview-filename');
  const removePreviewBtn = document.getElementById('chat-preview-remove');

  // Gemini Settings Panel Elements
  const settingsTrigger = document.getElementById('chatbot-settings-trigger');
  const settingsPanel = document.getElementById('chatbot-settings-panel');
  const keyInput = document.getElementById('gemini-key-input');
  const saveKeyBtn = document.getElementById('save-gemini-key-btn');
  const statusLabel = document.getElementById('gemini-status-label');

  // Load existing key from localStorage on boot
  const storedKey = localStorage.getItem('cp_gemini_api_key');
  const chatLogs = document.getElementById('bot-chat-logs');

  const loadDefaultWelcome = (isGemini) => {
    if (chatLogs) {
      chatLogs.innerHTML = '';
      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble bot';
      bubble.innerHTML = `
        <div class="gemini-sparkle-container">
          <svg class="gemini-sparkle-svg" viewBox="0 0 24 24">
            <path fill="url(#geminiGradient)" d="M12 2a1 1 0 011 .93l.004.07v6.5a2.5 2.5 0 002.32 2.493L15.5 12h6.5a1 1 0 01.993.883L23 13a1 1 0 01-.93 1l-.07.004h-6.5a2.5 2.5 0 00-2.493 2.32L13 16.5V23a1 1 0 01-.883.993L12 24a1 1 0 01-1-.93v-6.5a2.5 2.5 0 00-2.32-2.493L8.5 14H2a1 1 0 01-.993-.883L1 13a1 1 0 01.93-1h6.5a2.5 2.5 0 002.493-2.32L11 8.5V2a1 1 0 01.883-.993L12 2z"/>
          </svg>
        </div>
        <div class="chat-bubble-content">
          ${isGemini 
            ? "Hello! I am your CarePulse clinical screening assistant, powered by Google Gemini AI. How can I assist you with your health query today? Feel free to describe symptoms or upload diagnostic report photos for vision checkups."
            : "Hello! I am your CarePulse clinical screening assistant. Please select one of the common symptom categories on the left, or type your symptoms below to analyze potential care steps."
          }
        </div>
      `;
      chatLogs.appendChild(bubble);
    }
  };

  if (storedKey) {
    keyInput.value = storedKey;
    if (statusLabel) {
      statusLabel.textContent = 'Gemini AI Engine Active';
      statusLabel.style.color = 'var(--primary)';
    }
    loadDefaultWelcome(true);
  } else {
    // Show Gemini Setup Invitation card directly inside the chat window
    if (chatLogs) {
      chatLogs.innerHTML = `
        <div class="gemini-setup-card" style="padding: 1.25rem; border-radius: 12px; background: rgba(var(--primary-rgb), 0.05); border: 1px solid var(--primary); margin: 0.5rem; text-align: center; display: flex; flex-direction: column; gap: 0.6rem; align-items: center; box-sizing: border-box;">
          <h5 style="margin: 0; color: var(--primary); font-size: 0.95rem; font-weight: 600;">Unlock Gemini AI Power</h5>
          <p style="font-size: 0.75rem; color: var(--text-secondary); margin: 0; line-height: 1.4;">
            Experience empathetic clinical conversations and visual diagnostic report scans powered by Google's Gemini LLM.
          </p>
          <input type="password" id="gemini-key-setup-input" placeholder="Paste Gemini API Key (AIzaSy...)" style="width: 100%; max-width: 280px; padding: 0.5rem; border-radius: 8px; border: 1px solid var(--card-border); background: rgba(0,0,0,0.3); color: #fff; font-size: 0.8rem; text-align: center; outline: none; margin-top: 0.25rem; box-sizing: border-box;">
          <div style="display: flex; gap: 0.5rem; justify-content: center; width: 100%;">
            <button id="gemini-key-setup-save" type="button" style="padding: 0.4rem 1rem; font-size: 0.75rem; border-radius: 8px; background: var(--primary); border: none; color: #fff; cursor: pointer; font-weight: 600;">Enable Gemini</button>
            <button id="gemini-key-setup-skip" type="button" style="padding: 0.4rem 1rem; font-size: 0.75rem; border-radius: 8px; background: transparent; border: 1px solid var(--card-border); color: var(--text-secondary); cursor: pointer;">Use Offline Fallback</button>
          </div>
          <p style="font-size: 0.65rem; color: var(--text-muted); margin: 0.25rem 0 0 0;">
            Don't have a key? <a href="https://aistudio.google.com/" target="_blank" style="color: var(--primary); text-decoration: underline; font-weight: 600;">Get a free API Key in 2 clicks</a>
          </p>
        </div>
      `;
      
      // Wire up setup card button events
      setTimeout(() => {
        const setupSaveBtn = document.getElementById('gemini-key-setup-save');
        const setupSkipBtn = document.getElementById('gemini-key-setup-skip');
        const setupInput = document.getElementById('gemini-key-setup-input');
        
        if (setupSaveBtn && setupInput) {
          setupSaveBtn.addEventListener('click', () => {
            const key = setupInput.value.trim();
            if (key) {
              localStorage.setItem('cp_gemini_api_key', key);
              if (keyInput) keyInput.value = key;
              if (statusLabel) {
                statusLabel.textContent = 'Gemini AI Engine Active';
                statusLabel.style.color = 'var(--primary)';
              }
              showToast('Gemini AI Engine configured and ready!', 'success');
              playBeep(880, 0.15);
              loadDefaultWelcome(true);
            } else {
              showToast('Please paste a valid Gemini API Key.', 'warning');
              playBeep(330, 0.1);
            }
          });
        }
        
        if (setupSkipBtn) {
          setupSkipBtn.addEventListener('click', () => {
            if (statusLabel) {
              statusLabel.textContent = 'Local screening engine active';
              statusLabel.style.color = 'var(--text-secondary)';
            }
            playBeep(520, 0.08);
            loadDefaultWelcome(false);
          });
        }
      }, 50);
    }
  }

  // Toggle API Key settings drawer
  if (settingsTrigger && settingsPanel) {
    settingsTrigger.addEventListener('click', () => {
      if (settingsPanel.style.display === 'none') {
        settingsPanel.style.display = 'flex';
        playBeep(600, 0.08);
      } else {
        settingsPanel.style.display = 'none';
        playBeep(500, 0.08);
      }
    });
  }

  // Save API Key
  if (saveKeyBtn && keyInput) {
    saveKeyBtn.addEventListener('click', () => {
      const key = keyInput.value.trim();
      if (key) {
        localStorage.setItem('cp_gemini_api_key', key);
        if (statusLabel) {
          statusLabel.textContent = 'Gemini AI Engine Active';
          statusLabel.style.color = 'var(--primary)';
        }
        showToast('Gemini API key configured successfully!', 'success');
        playBeep(880, 0.15);
        loadDefaultWelcome(true);
      } else {
        localStorage.removeItem('cp_gemini_api_key');
        if (statusLabel) {
          statusLabel.textContent = 'Local screening engine active';
          statusLabel.style.color = 'var(--text-secondary)';
        }
        showToast('Gemini API key removed. Using local fallback.', 'warning');
        playBeep(330, 0.15);
        loadDefaultWelcome(false);
      }
      settingsPanel.style.display = 'none';
    });
  }

  // File Upload Handlers
  if (attachBtn && fileInput) {
    attachBtn.addEventListener('click', () => {
      fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          chatAttachedFileBase64 = event.target.result;
          chatAttachedFileName = file.name;

          // Display the preview row
          previewImg.src = event.target.result;
          previewName.textContent = file.name;
          previewRow.style.display = 'flex';

          playBeep(580, 0.1);
          showToast(`Attached report image: ${file.name}`, 'info');
        };
        reader.readAsDataURL(file);
      }
      fileInput.value = ''; // Reset selection
    });
  }

  if (removePreviewBtn) {
    removePreviewBtn.addEventListener('click', () => {
      chatAttachedFileBase64 = null;
      chatAttachedFileName = '';
      previewRow.style.display = 'none';
      previewImg.src = '';
      playBeep(320, 0.08);
    });
  }

  // Voice dictation speech transcription listener
  const speechBtn = document.getElementById('bot-speech-trigger');
  if (speechBtn && chatInput) {
    let recognition = null;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        speechBtn.classList.add('recording-active');
        showToast("Audio capture active. Speak symptoms...", "info");
        playBeep(650, 0.08);
      };

      recognition.onend = () => {
        speechBtn.classList.remove('recording-active');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        chatInput.value = transcript;
        playBeep(880, 0.08);
        showToast("Voice transcription completed successfully!", "success");
      };

      recognition.onerror = (e) => {
        console.error("Speech transcription error:", e);
        showToast("Voice capture failed or timed out.", "warning");
        speechBtn.classList.remove('recording-active');
      };
    }

    speechBtn.addEventListener('click', () => {
      if (!recognition) {
        showToast("Voice dictation not supported in this browser. Please use Chrome or Safari.", "warning");
        return;
      }
      const langSelect = document.getElementById('bot-lang-select');
      if (langSelect) recognition.lang = langSelect.value;
      try {
        recognition.start();
      } catch (err) {
        recognition.stop();
      }
    });
  }

  presets.forEach(p => {
    p.addEventListener('click', () => {
      chatInput.value = p.getAttribute('data-text');
      triggerSymptomCheck();
    });
  });

  sendBtn.addEventListener('click', () => triggerSymptomCheck());
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') triggerSymptomCheck();
  });
}

function appendChatBubble(text, sender, imageBase64 = null) {
  const logs = document.getElementById('bot-chat-logs');
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${sender}`;
  
  if (imageBase64) {
    const textWrapper = document.createElement('div');
    textWrapper.textContent = text;
    bubble.appendChild(textWrapper);

    const imgEl = document.createElement('img');
    imgEl.src = imageBase64;
    imgEl.style.maxWidth = '100%';
    imgEl.style.maxHeight = '180px';
    imgEl.style.borderRadius = '10px';
    imgEl.style.marginTop = '6px';
    imgEl.style.display = 'block';
    imgEl.style.border = '1px solid rgba(255, 255, 255, 0.1)';
    bubble.appendChild(imgEl);
  } else {
    bubble.textContent = text;
  }

  logs.appendChild(bubble);
  logs.scrollTop = logs.scrollHeight;
}

function formatMarkdownToHTML(text) {
  return text
.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.*?)\*/g, '<i>$1</i>')
    .replace(/### (.*?)(?:\n|$)/g, '<h4 style="color:var(--primary); margin-top:0.6rem; font-weight:600;">$1</h4>')
    .replace(/## (.*?)(?:\n|$)/g, '<h3 style="color:var(--primary); margin-top:0.8rem; font-weight:700;">$1</h3>')
    .replace(/^- (.*?)$/gm, '<li style="margin-left:12px; list-style-type:square; font-size:0.85rem; margin-bottom: 2px;">$1</li>')
    .replace(/\n/g, '<br>');
}

async function triggerSymptomCheck() {
  const input = document.getElementById('bot-chat-input');
  const query = input.value.trim();
  
  if (!query && !chatAttachedFileBase64) return;

  const hasImage = !!chatAttachedFileBase64;
  const currentImageBase64 = chatAttachedFileBase64;
  const currentImageName = chatAttachedFileName;

  // Clear inputs and hide previews
  chatAttachedFileBase64 = null;
  chatAttachedFileName = '';
  const previewRow = document.getElementById('chat-upload-preview');
  if (previewRow) previewRow.style.display = 'none';

  // Send User Bubble
  appendChatBubble(query || "Analyzing attached report photo...", 'user', currentImageBase64);
  input.value = '';
  playBeep(640, 0.08);

  // Send Bot Bouncing Dot Typing Indicator
  const logs = document.getElementById('bot-chat-logs');
  const botBubble = document.createElement('div');
  botBubble.className = 'chat-bubble bot';
  botBubble.innerHTML = `
    <div class="gemini-sparkle-container">
      <svg class="gemini-sparkle-svg" viewBox="0 0 24 24">
        <path fill="url(#geminiGradient)" d="M12 2a1 1 0 011 .93l.004.07v6.5a2.5 2.5 0 002.32 2.493L15.5 12h6.5a1 1 0 01.993.883L23 13a1 1 0 01-.93 1l-.07.004h-6.5a2.5 2.5 0 00-2.493 2.32L13 16.5V23a1 1 0 01-.883.993L12 24a1 1 0 01-1-.93v-6.5a2.5 2.5 0 00-2.32-2.493L8.5 14H2a1 1 0 01-.993-.883L1 13a1 1 0 01.93-1h6.5a2.5 2.5 0 002.493-2.32L11 8.5V2a1 1 0 01.883-.993L12 2z"/>
      </svg>
    </div>
    <div class="chat-bubble-content">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  logs.appendChild(botBubble);
  logs.scrollTop = logs.scrollHeight;

  const apiKey = localStorage.getItem('cp_gemini_api_key');

  // Dynamic user personalization name fetch
  const sidebarNameEl = document.querySelector('.sidebar-user h4');
  let patientName = "John";
  if (sidebarNameEl) {
    const t = sidebarNameEl.textContent.trim();
    if (t && t !== "Guest Patient" && t !== "Patient") {
      patientName = t.split(' ')[0];
    }
  }

  // Preferred Language details
  const langSelect = document.getElementById('bot-lang-select');
  const selectedLang = langSelect ? langSelect.value : 'en-US';
  const langNames = {
    'en-US': 'English',
    'es-ES': 'Spanish (Español)',
    'fr-FR': 'French (Français)',
    'de-DE': 'German (Deutsch)',
    'hi-IN': 'Hindi (हिन्दी)'
  };
  const targetLangName = langNames[selectedLang] || 'English';

  if (apiKey) {
    // ==================== ONLINE GEMINI MODEL HANDLER ====================
    try {
      let payload = {};
      
      if (hasImage) {
        // Strip base64 prefix details
        const splitIndex = currentImageBase64.indexOf(';base64,');
        const mimeType = currentImageBase64.substring(5, splitIndex);
        const base64Data = currentImageBase64.substring(splitIndex + 8);

        payload = {
          contents: [{
            parts: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data
                }
              },
              {
                text: "You are CarePulse, a warm, highly empathetic, and intelligent clinical screening virtual assistant. Communicate supportively and conversationally, like a caring human healthcare practitioner. Analyze this attached medical report image and the query: \"" + (query || "Analyze this report") + "\". You MUST respond directly and clearly in the " + targetLangName + " language. Do NOT sound like an AI assistant. Avoid typical AI opening/closing clichés (such as 'Certainly, I can help with that', 'As an AI...', 'Let me analyze that for you'). Instead, reply directly like an experienced, warm clinical nurse or telehealth doctor. Start with a warm, caring greeting or empathetic validation of the symptoms, addressing the patient as '" + patientName + "'. Provide reassurance, explain complex medical values in simple terms, note anomalies, categorize risk, list medical specialties (Cardiologist, Neurologist, General Physician, Orthopedic, Endocrinologist) to consult, and give guidance. Maintain extremely clean visual HTML structures (tables, bold lists, warn tags). Use theme variables (e.g. color:var(--primary)). Add a professional disclaimer at the end."
              }
            ]
          }]
        };
      } else {
        payload = {
          contents: [{
            parts: [{
              text: "You are CarePulse, a warm, highly empathetic, and intelligent clinical screening virtual assistant. Communicate supportively and conversationally, like a caring human healthcare provider. Analyze these symptoms: \"" + query + "\". You MUST respond directly and clearly in the " + targetLangName + " language. Do NOT sound like an AI assistant. Avoid typical AI opening/closing clichés (such as 'Certainly, I can help with that', 'As an AI...', 'Let me analyze that for you'). Instead, reply directly like an experienced, warm clinical nurse or telehealth doctor. Start with a warm, caring greeting or empathetic validation of the symptoms, checking in on how they are feeling first and addressing the patient as '" + patientName + "'. Classify risk levels (Low, Moderate, High), recommend matching medical specialties to consult (Cardiologist, Neurologist, General Physician, Orthopedic, Endocrinologist), suggest actionable self-care steps, and include a clear clinical disclaimer. Format the response with clean elements for browser rendering. Use theme variables (e.g. color:var(--primary))."
            }]
          }]
        };
      }

      // Call Google Gemini 2.5 Flash API directly client-side
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) throw new Error("API request failed");
      
      const data = await response.json();
      const rawText = data.candidates[0].content.parts[0].text;
      
      const contentEl = botBubble.querySelector('.chat-bubble-content');
      if (contentEl) {
        contentEl.innerHTML = formatMarkdownToHTML(rawText);
      }
      playBeep(720, 0.12);
      
      // Auto-attach action buttons based on Gemini text analysis findings
      attachActionButtons(rawText.toLowerCase());
      
      // Save logs
      saveChatHistory();

    } catch (err) {
      console.error(err);
      playBeep(220, 0.25, 'sawtooth');
      showToast("Gemini API call failed. Reverting to local screening engine.", "warning");
      runLocalScreeningFallback(query, currentImageName, botBubble);
    }
  } else {
    // ==================== OFFLINE MOCK RULES FALLBACK ====================
    setTimeout(() => {
      runLocalScreeningFallback(query, currentImageName, botBubble);
    }, 1200);
  }
}

function runLocalScreeningFallback(query, currentImageName, botBubble) {
  const textLower = query.toLowerCase();
  const nameLower = currentImageName ? currentImageName.toLowerCase() : '';
  let responseText = '';
  let actionBtn = null;

  // Dynamic user personalization name fetch
  const sidebarNameEl = document.querySelector('.sidebar-user h4');
  let patientName = "John";
  if (sidebarNameEl) {
    const t = sidebarNameEl.textContent.trim();
    if (t && t !== "Guest Patient" && t !== "Patient") {
      patientName = t.split(' ')[0];
    }
  }

  if (currentImageName) {
    if (nameLower.includes('blood') || nameLower.includes('cbc') || textLower.includes('blood') || textLower.includes('cbc')) {
      responseText = `
        <h4 style="color:var(--primary); margin-bottom:0.4rem; font-weight:600;">📊 Clinical Vision: Blood Report Findings</h4>
        <table style="width:100%; border-collapse:collapse; font-size:0.8rem; margin:0.5rem 0; border: 1px solid var(--card-border);">
          <tr style="border-bottom: 1px solid var(--card-border); background:rgba(255,255,255,0.02);">
            <th style="padding:6px; text-align:left;">Indicator</th>
            <th style="padding:6px; text-align:center;">Value</th>
            <th style="padding:6px; text-align:right;">Status</th>
          </tr>
          <tr style="border-bottom: 1px solid var(--card-border);">
            <td style="padding:6px;">White Blood Cells</td>
            <td style="padding:6px; text-align:center;">12.4 K/µL</td>
            <td style="padding:6px; text-align:right; color:var(--warning);">Elevated (High)</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--card-border);">
            <td style="padding:6px;">Red Blood Cells</td>
            <td style="padding:6px; text-align:center;">4.8 M/µL</td>
            <td style="padding:6px; text-align:right; color:var(--success);">Normal</td>
          </tr>
          <tr>
            <td style="padding:6px;">Hemoglobin</td>
            <td style="padding:6px; text-align:center;">14.2 g/dL</td>
            <td style="padding:6px; text-align:right; color:var(--success);">Normal</td>
          </tr>
        </table>
        <p style="margin-top:0.4rem; font-size:0.85rem;"><b>Summary:</b> I've scanned the attached blood panel, ${patientName}. I noticed that your White Blood Cell count is slightly elevated at 12.4 K/µL. While this is often just your body's natural way of responding to a minor inflammation or temporary infection, I highly recommend scheduling a consultation with a General Practitioner to review the full details and ensure everything is okay.</p>
      `;
      actionBtn = { label: "Schedule General Practitioner", action: () => openBookingModal(4) };
    }
    else if (nameLower.includes('lipid') || nameLower.includes('cholesterol') || textLower.includes('lipid') || textLower.includes('cholesterol') || textLower.includes('ldl')) {
      responseText = `
        <h4 style="color:var(--primary); margin-bottom:0.4rem; font-weight:600;">📊 Clinical Vision: Lipid Profile Findings</h4>
        <table style="width:100%; border-collapse:collapse; font-size:0.8rem; margin:0.5rem 0; border: 1px solid var(--card-border);">
          <tr style="border-bottom: 1px solid var(--card-border); background:rgba(255,255,255,0.02);">
            <th style="padding:6px; text-align:left;">Indicator</th>
            <th style="padding:6px; text-align:center;">Value</th>
            <th style="padding:6px; text-align:right;">Status</th>
          </tr>
          <tr style="border-bottom: 1px solid var(--card-border);">
            <td style="padding:6px;">LDL Cholesterol</td>
            <td style="padding:6px; text-align:center;">168 mg/dL</td>
            <td style="padding:6px; text-align:right; color:var(--danger); font-weight:600;">High Risk</td>
          </tr>
          <tr style="border-bottom: 1px solid var(--card-border);">
            <td style="padding:6px;">HDL Cholesterol</td>
            <td style="padding:6px; text-align:center;">42 mg/dL</td>
            <td style="padding:6px; text-align:right; color:var(--warning);">Optimal Low</td>
          </tr>
          <tr>
            <td style="padding:6px;">Total Cholesterol</td>
            <td style="padding:6px; text-align:center;">245 mg/dL</td>
            <td style="padding:6px; text-align:right; color:var(--warning);">Elevated</td>
          </tr>
        </table>
        <p style="margin-top:0.4rem; font-size:0.85rem;"><b>Summary:</b> I've reviewed your lipid values, ${patientName}. Your LDL Cholesterol is elevated at 168 mg/dL, which places it in the high-risk category. I want to reassure you that there are many manageable ways to address this, but it is important to consult a Cardiologist who can help you structure a personalized vascular health plan.</p>
      `;
      actionBtn = { label: "Schedule Cardiologist", action: () => openBookingModal(1) };
    }
    else {
      responseText = `
        <h4 style="color:var(--primary); margin-bottom:0.4rem; font-weight:600;">🔍 Diagnostic Report Scan Complete</h4>
        <p style="font-size:0.85rem; margin-top:0.35rem; line-height:1.45;">
          <b>Findings Summary:</b> I have scanned the text strings from the attached report document <i>"${currentImageName}"</i>, ${patientName}. 
          Everything reflects standard clinical baseline values with no immediate critical alerts identified.
        </p>
        <p style="font-size:0.85rem; margin-top:0.35rem; color:var(--text-secondary);">
          To get a verified diagnostic review of these numbers, I highly suggest scheduling a quick consultation session with one of our general care physicians.
        </p>
      `;
      actionBtn = { label: "Search Doctor Directory", action: () => navigateToSection('doctor-finder') };
    }
  }
  else {
    if (textLower.includes('chest pain') || textLower.includes('crushing') || textLower.includes('heart pain') || textLower.includes('arm pain')) {
      responseText = `🚨 <b>I am deeply concerned to hear that you are experiencing crushing chest pain, ${patientName}.</b> This is a critical cardiac symptom that requires immediate attention. Please do not wait—either click the Trigger SOS button below immediately to dispatch our ambulance unit or call emergency services right away. Your safety is our absolute priority.`;
      actionBtn = { label: "Trigger SOS Emergency Now", action: () => navigateToSection('emergency') };
    } 
    else if (textLower.includes('headache') || textLower.includes('throbbing') || textLower.includes('migraine') || textLower.includes('nausea')) {
      responseText = `🤕 <b>I'm really sorry you're dealing with a throbbing migraine right now, ${patientName}.</b> Sensory sensitivity and nausea make it incredibly tough. Based on my symptoms checking, this aligns with classic neurological headache profiles. I recommend dimming the lights, staying hydrated, and booking a consultation with Dr. Marcus Vance to explore preventative care options.`;
      actionBtn = { label: "Schedule Dr. Marcus Vance", action: () => openBookingModal(2) };
    }
    else if (textLower.includes('cough') || textLower.includes('fever') || textLower.includes('congestion') || textLower.includes('throat') || textLower.includes('flu')) {
      responseText = `🤒 <b>I'm sorry to hear you're feeling under the weather, ${patientName}.</b> Viral respiratory bugs can really wear you out. I suggest taking plenty of rest, checking your water intake logs to stay hydrated, and booking a virtual consult with Dr. Mercer for primary care options.`;
      actionBtn = { label: "Consult Dr. Alan Mercer", action: () => openBookingModal(4) };
    }
    else if (textLower.includes('joint') || textLower.includes('swollen') || textLower.includes('knee') || textLower.includes('stiff') || textLower.includes('back pain') || textLower.includes('sprain')) {
      responseText = `🦴 <b>Ouch, joint stiffness and pain can make basic movements very difficult, ${patientName}.</b> Muscle strains or localized arthritis indicators are standard for these symptoms. I recommend resting the joint, avoiding heavy lifting today, and consulting Dr. Peterson for an orthopedic review.`;
      actionBtn = { label: "Consult Dr. Chloe Peterson", action: () => openBookingModal(5) };
    }
    else if (textLower.includes('vision') || textLower.includes('thirst') || textLower.includes('urination') || textLower.includes('sugar') || textLower.includes('diabetes')) {
      responseText = `💧 <b>Frequent urination combined with blurred vision and strong thirst is something we should check closely, ${patientName}.</b> These metabolic signs suggest checking blood sugar limits. I advise booking a panel diagnostic with our endocrinology specialist, Dr. Dev Raj.`;
      actionBtn = { label: "Book Endocrinology Diagnostic", action: () => openBookingModal(6) };
    }
    else if (textLower.includes('baby') || textLower.includes('child') || textLower.includes('kid') || textLower.includes('pediatric') || textLower.includes('vaccine')) {
      responseText = `👶 <b>Childhood healthcare, growth tracking, and vaccine schedules are vital, ${patientName}.</b> For all child welfare checkups, pediatric concerns, and nutrition plans, please schedule a direct consult with our specialized pediatrician, Dr. Emily Rose.`;
      actionBtn = { label: "Book Pediatric Checkup", action: () => openBookingModal(3) };
    }
    else if (textLower.includes('hello') || textLower.includes('hi ') || textLower.includes('hey') || textLower.includes('who are you') || textLower.includes('help')) {
      responseText = `👋 <b>Hello there, ${patientName}! I am CarePulse AI, your empathetic clinical assistant.</b> I am connected directly to Google Gemini AI (when configured) or can assist you using local rule-sets. I can help analyze your symptoms, read lab report screenshots, and recommend medical specialties to consult. How are you feeling today?`;
      actionBtn = { label: "Search Doctor Directory", action: () => navigateToSection('doctor-finder') };
    }
    else {
      // Dynamic Pseudo-NLP extraction: identify symptom words and structure custom paragraphs
      const stopwords = new Set(['i', 'feel', 'have', 'my', 'is', 'a', 'the', 'and', 'to', 'in', 'of', 'for', 'with', 'on', 'at', 'it', 'me', 'am', 'some', 'getting', 'having', 'experiencing']);
      const words = textLower.replace(/[^a-zA-Z ]/g, '').split(/\s+/);
      const symptomWords = words.filter(w => w.length > 2 && !stopwords.has(w));
      
      const topic = symptomWords.length > 0 ? `concerning <b>${symptomWords.join(', ')}</b>` : 'you described';
      responseText = `👋 <b>Hello, ${patientName}! I'm here to listen and help check your health query today.</b> I've noted down the symptoms ${topic}. While these don't flag any immediate emergencies, we want to help you feel better.<br><br><b>Recommended Next Steps:</b><br>- Track your symptoms hourly and note when they worsen.<br>- Maintain adequate hydration logs.<br>- Secure a checkup session with our Lead General Practitioner, Dr. Alan Mercer, to review these symptoms.`;
      actionBtn = { label: "Consult Dr. Alan Mercer", action: () => openBookingModal(4) };
    }
  }

  // Word-by-word streaming effect simulator
  const tokens = responseText.split(/(<[^>]*>|\s+)/);
  let index = 0;
  
  const contentEl = botBubble.querySelector('.chat-bubble-content');
  if (contentEl) contentEl.innerHTML = '';
  playBeep(720, 0.12);

  const timer = setInterval(() => {
    if (index >= tokens.length) {
      clearInterval(timer);
      
      // Append actionable buttons once streaming completes
      if (actionBtn) {
        const logs = document.getElementById('bot-chat-logs');
        const optDiv = document.createElement('div');
        optDiv.className = 'chat-options';

        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.style.borderColor = 'var(--primary)';
        btn.style.color = 'var(--primary)';
        btn.textContent = actionBtn.label;
        btn.addEventListener('click', actionBtn.action);

        optDiv.appendChild(btn);
        logs.appendChild(optDiv);
        logs.scrollTop = logs.scrollHeight;
      }
      saveChatHistory();
      return;
    }

    if (contentEl) contentEl.innerHTML += tokens[index];
    index++;
    
    const logs = document.getElementById('bot-chat-logs');
    if (logs) logs.scrollTop = logs.scrollHeight;
  }, 25);
}

function attachActionButtons(analysedText) {
  const logs = document.getElementById('bot-chat-logs');
  let optionAdded = false;
  
  const optDiv = document.createElement('div');
  optDiv.className = 'chat-options';

  const checkAndAdd = (keyword, label, action) => {
    if (analysedText.includes(keyword)) {
      const btn = document.createElement('button');
      btn.className = 'option-btn';
      btn.style.borderColor = 'var(--primary)';
      btn.style.color = 'var(--primary)';
      btn.textContent = label;
      btn.addEventListener('click', action);
      optDiv.appendChild(btn);
      optionAdded = true;
    }
  };

  checkAndAdd('cardiologist', 'Schedule Cardiologist', () => openBookingModal(1));
  checkAndAdd('cardiology', 'Schedule Cardiologist', () => openBookingModal(1));
  checkAndAdd('neurologist', 'Schedule Neurologist', () => openBookingModal(2));
  checkAndAdd('neurology', 'Schedule Neurologist', () => openBookingModal(2));
  checkAndAdd('pediatrician', 'Schedule Pediatrician', () => openBookingModal(3));
  checkAndAdd('physician', 'Consult General Physician', () => openBookingModal(4));
  checkAndAdd('gp', 'Consult General Physician', () => openBookingModal(4));
  checkAndAdd('orthopedic', 'Consult Orthopedic Doctor', () => openBookingModal(5));
  checkAndAdd('endocrinologist', 'Schedule Endocrinologist', () => openBookingModal(6));

  // Live Triage Nurse Handoff trigger
  if (analysedText.includes('chest pain') || analysedText.includes('critical') || analysedText.includes('emergency') || analysedText.includes('suicide') || analysedText.includes('breathing')) {
    const handoffBtn = document.createElement('button');
    handoffBtn.className = 'option-btn';
    handoffBtn.style.borderColor = 'var(--danger)';
    handoffBtn.style.color = 'var(--danger)';
    handoffBtn.textContent = '🚨 Connect Live Triage Nurse';
    handoffBtn.addEventListener('click', () => {
      showToast("Transferring critical context to telemetry triage nurse...", "danger");
      playBeep(440, 0.1);
      setTimeout(() => {
        showToast("Connected to Nurse Sarah, RN. Triage active.", "success");
        appendChatBubble("<b>[Nurse Sarah, RN joined triage]</b><br>Hello, I've received your screening report containing critical symptom flags. Please remain seated and calm. Can you confirm if you are having any shortness of breath or left arm numbness right now? (Call 911 immediately if symptoms worsen)", "bot");
      }, 1500);
    });
    optDiv.appendChild(handoffBtn);
    optionAdded = true;
  }

  if (optionAdded) {
    logs.appendChild(optDiv);
    logs.scrollTop = logs.scrollHeight;
    saveChatHistory();
  }
}

// ==================== DOCTOR DIRECTORY ====================
function renderDoctorsGrid(filterSpec = 'all', searchQuery = '') {
  const grid = document.getElementById('doctors-listing-grid');
  if (!grid) return;
  
  grid.innerHTML = '';
  
  const query = searchQuery.toLowerCase().trim();
  
  const filtered = doctorsDb.filter(doc => {
    const matchesSpec = (filterSpec === 'all' || doc.spec === filterSpec);
    const matchesQuery = (doc.name.toLowerCase().includes(query) || doc.spec.toLowerCase().includes(query) || doc.bio.toLowerCase().includes(query));
    return matchesSpec && matchesQuery;
  });
  
  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; padding:3rem; color:var(--text-muted);">No doctors matching parameters found.</p>`;
    return;
  }
  
  filtered.forEach(doc => {
    const card = document.createElement('div');
    card.className = 'glass-card doctor-card';
    card.innerHTML = `
      <div class="doctor-header">
        <div class="doctor-card-avatar">${doc.avatar}</div>
        <div class="doctor-info-top">
          <h4>${doc.name}</h4>
          <p>${doc.spec}</p>
          <div class="doctor-rating">
            <svg viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
            ${doc.rating} <span>(${doc.reviews} reviews)</span>
          </div>
        </div>
      </div>
      <div class="doctor-card-body">
        ${doc.bio}
      </div>
      <div class="doctor-card-meta">
        <div class="doctor-fee">
          ${doc.fee} <span>/ session</span>
        </div>
        <button class="book-btn" onclick="openBookingModal(${doc.id})">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 00-2 2z"/></svg>
          Schedule
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

// Doctor filters setup
document.getElementById('doc-filters-chips').addEventListener('click', (e) => {
  if (e.target.classList.contains('filter-chip')) {
    document.querySelectorAll('.filter-chip').forEach(el => el.classList.remove('active'));
    e.target.classList.add('active');
    
    const spec = e.target.getAttribute('data-spec');
    renderDoctorsGrid(spec, document.getElementById('doc-search-input').value);
    playBeep(650, 0.06);
  }
});

document.getElementById('doc-search-input').addEventListener('input', (e) => {
  const activeSpecBtn = document.querySelector('.filter-chip.active');
  const spec = activeSpecBtn ? activeSpecBtn.getAttribute('data-spec') : 'all';
  renderDoctorsGrid(spec, e.target.value);
});

// ==================== BOOKING SCHEDULER MODAL ====================
function openBookingModal(docId) {
  const doc = doctorsDb.find(d => d.id === docId);
  if (!doc) return;
  
  document.getElementById('modal-doc-id').value = doc.id;
  document.getElementById('modal-doc-name').textContent = doc.name;
  document.getElementById('modal-doc-spec').textContent = doc.spec;
  document.getElementById('modal-doc-avatar').textContent = doc.avatar;
  
  // Set min date of form to today
  const todayStr = new Date().toISOString().split('T')[0];
  document.getElementById('booking-date').min = todayStr;
  document.getElementById('booking-date').value = todayStr;

  document.getElementById('scheduler-modal-box').classList.add('active');
  playBeep(500, 0.1);
}

document.getElementById('scheduler-close').addEventListener('click', () => {
  document.getElementById('scheduler-modal-box').classList.remove('active');
  playBeep(400, 0.08);
});

document.getElementById('booking-scheduler-form').addEventListener('submit', (e) => {
  e.preventDefault();
  
  const docId = parseInt(document.getElementById('modal-doc-id').value);
  const doc = doctorsDb.find(d => d.id === docId);
  const dateVal = document.getElementById('booking-date').value;
  const timeVal = document.getElementById('booking-time').value;
  const typeVal = document.getElementById('booking-type').value;
  
  if (!doc || !dateVal || !timeVal || !typeVal) return;
  
  const newApp = {
    id: Date.now(),
    docName: doc.name,
    docSpec: doc.spec,
    date: dateVal,
    time: timeVal,
    type: typeVal,
    status: 'Confirmed'
  };
  
  appState.appointments.unshift(newApp);
  localStorage.setItem('cp_appointments', JSON.stringify(appState.appointments));
  
  // Trigger UI changes
  renderAppointments();
  document.getElementById('scheduler-modal-box').classList.remove('active');
  playBeep(880, 0.25);
  showToast(`Successfully booked consultation with ${doc.name}!`, 'success');
});

// ==================== TELEHEALTH call SIMULATION ====================
let callTimer = null;

function initTelehealth() {
  document.getElementById('telehealth-connect-btn').addEventListener('click', () => startVideoCall());
  document.getElementById('telehealth-disconnect-btn').addEventListener('click', () => endVideoCall());
  document.getElementById('call-chat-send').addEventListener('click', () => sendCallChatMessage());
  document.getElementById('call-chat-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendCallChatMessage();
  });
  
  // Camera toggle effect
  document.getElementById('call-toggle-cam').addEventListener('click', () => {
    const userWin = document.getElementById('telehealth-user-window');
    if (userWin.style.display === 'none') {
      userWin.style.display = 'flex';
      showToast('Webcam enabled.', 'info');
    } else {
      userWin.style.display = 'none';
      showToast('Webcam feed disabled.', 'warning');
    }
    playBeep(600, 0.05);
  });
  
  // Microphone toggle effect
  document.getElementById('call-toggle-mic').addEventListener('click', () => {
    const btn = document.getElementById('call-toggle-mic');
    btn.classList.toggle('muted-mode');
    if (btn.classList.contains('muted-mode')) {
      btn.style.backgroundColor = 'rgba(239, 68, 68, 0.2)';
      showToast('Microphone muted.', 'warning');
    } else {
      btn.style.backgroundColor = 'rgba(255,255,255,0.05)';
      showToast('Microphone unmuted.', 'info');
    }
    playBeep(600, 0.05);
  });
}

function startVideoCall() {
  const label = document.getElementById('video-call-status-label');
  const subLabel = document.getElementById('video-call-sub-label');
  const btn = document.getElementById('telehealth-connect-btn');
  
  label.textContent = 'Connecting Securely...';
  subLabel.textContent = 'Encrypting peer stream portals...';
  btn.disabled = true;
  playBeep(440, 0.2);
  
  setTimeout(() => {
    // Modify call interface
    btn.style.display = 'none';
    document.getElementById('call-active-badge').style.display = 'flex';
    document.getElementById('telehealth-user-window').style.display = 'flex';
    document.getElementById('call-active-controls').style.display = 'flex';
    
    // Enable Chat input
    document.getElementById('call-chat-input').disabled = false;
    document.getElementById('call-chat-send').disabled = false;
    
    // Load Call Viewport Avatar
    const viewPort = document.getElementById('telehealth-video-viewport');
    viewPort.innerHTML = `
      <div class="mock-video-avatar" style="margin-bottom:1rem;">SJ</div>
      <h3 style="font-size:1.3rem;">Dr. Sarah Jenkins</h3>
      <p style="font-size:0.8rem; color:var(--primary); margin-bottom:1.5rem;">Cardiovascular Health Consultation</p>
      <div class="video-wave-animation">
        <div class="video-wave-bar"></div>
        <div class="video-wave-bar"></div>
        <div class="video-wave-bar"></div>
        <div class="video-wave-bar"></div>
        <div class="video-wave-bar"></div>
      </div>
    `;
    
    playBeep(800, 0.35);
    showToast('Video call session established successfully.', 'success');
    
    // Welcome chat messages
    const chatLogs = document.getElementById('call-chat-logs');
    chatLogs.innerHTML = '';
    
    appendCallLog('System', 'Connected securely to consultation channel.', 'var(--text-muted)');
    
    setTimeout(() => {
      appendCallLog('Dr. Sarah Jenkins', 'Hello John, glad you could connect. I am reviewing your blood pressure logs and heart rate trends. How are you feeling today?', 'var(--primary)');
      playBeep(700, 0.1);
    }, 1200);
    
  }, 1500);
}

function appendCallLog(sender, text, color) {
  const logs = document.getElementById('call-chat-logs');
  const msg = document.createElement('div');
  msg.style.marginBottom = '0.5rem';
  
  const label = document.createElement('b');
  label.style.color = color || 'var(--primary)';
  label.textContent = `${sender}: `;
  
  const content = document.createElement('span');
  content.textContent = text;
  
  msg.appendChild(label);
  msg.appendChild(content);
  
  logs.appendChild(msg);
  logs.scrollTop = logs.scrollHeight;
}

function sendCallChatMessage() {
  const input = document.getElementById('call-chat-input');
  const text = input.value.trim();
  if (!text) return;
  
  appendCallLog('You (Patient)', text, 'var(--text-primary)');
  input.value = '';
  playBeep(640, 0.08);
  
  // Mock doctor dynamic responding
  setTimeout(() => {
    let docReply = "I understand. Let's make sure you take your prescription medications regularly, and monitor your vitals graph weekly.";
    const textLower = text.toLowerCase();
    
    if (textLower.includes('pain') || textLower.includes('chest')) {
      docReply = "If you feel chest pressure or breath difficulties, please hang up immediately and trigger the Emergency SOS portal so we can dispatch trauma units.";
    } else if (textLower.includes('headache') || textLower.includes('dizzy')) {
      docReply = "Headaches can relate to blood pressure thresholds. Ensure you take your Lipitor dosage and rest in a dark, quiet room.";
    } else if (textLower.includes('thank') || textLower.includes('thanks')) {
      docReply = "You're welcome, John. Feel free to contact our office if symptoms flare up.";
    }
    
    appendCallLog('Dr. Sarah Jenkins', docReply, 'var(--primary)');
    playBeep(700, 0.1);
  }, 1000);
}

function endVideoCall() {
  playBeep(220, 0.3);
  showToast('Consultation ended. Prescription details finalized.', 'info');
  
  // Reset video screen
  const viewPort = document.getElementById('telehealth-video-viewport');
  viewPort.innerHTML = `
    <div class="mock-video-avatar">DR</div>
    <h3>Doctor Offline</h3>
    <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:1.5rem;">Connect to virtual consulting room</p>
    <button class="book-btn" id="telehealth-connect-btn" style="padding: 10px 20px; font-size:0.9rem;">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:6px;"><path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
      Join Video Call Workspace
    </button>
  `;
  
  // Re-attach listener
  document.getElementById('telehealth-connect-btn').addEventListener('click', () => startVideoCall());
  
  document.getElementById('call-active-badge').style.display = 'none';
  document.getElementById('telehealth-user-window').style.display = 'none';
  document.getElementById('call-active-controls').style.display = 'none';
  
  // Disable Chat
  document.getElementById('call-chat-input').disabled = true;
  document.getElementById('call-chat-send').disabled = true;
}

// ==================== PHARMACY CATALOG & CART ====================
function renderPharmacyProducts() {
  const container = document.getElementById('pharmacy-products-list');
  if (!container) return;
  
  container.innerHTML = '';
  pharmacyDb.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'glass-card pharmacy-item-card';
    card.innerHTML = `
      <div class="product-img-container">
        <svg viewBox="0 0 24 24"><path d="M4.5 9h15M5.25 9l.75 12h12l.75-12m-9.5-3a2.5 2.5 0 015 0v3h-5V6z"/></svg>
      </div>
      <h4>${prod.name}</h4>
      <p>${prod.desc}</p>
      <div class="product-price-row">
        <span class="product-price">$${prod.price.toFixed(2)}</span>
        <button class="add-cart-btn" onclick="addToCart(${prod.id})" title="Add to Basket">+</button>
      </div>
    `;
    container.appendChild(card);
  });
}

function addToCart(productId) {
  const prod = pharmacyDb.find(p => p.id === productId);
  if (!prod) return;
  
  const existing = appState.cart.find(item => item.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    appState.cart.push({ ...prod, qty: 1 });
  }
  
  updateCartUI();
  playBeep(700, 0.08);
  showToast(`Added ${prod.name} to pharmacy basket.`, 'success');
}

function removeCartItem(productId) {
  appState.cart = appState.cart.filter(item => item.id !== productId);
  updateCartUI();
  playBeep(330, 0.08);
  showToast('Removed item from basket.', 'warning');
}

function updateCartUI() {
  const cartList = document.getElementById('checkout-cart-items');
  const countBadge = document.getElementById('cart-item-count');
  
  if (appState.cart.length === 0) {
    cartList.innerHTML = `<p style="font-size:0.8rem; color:var(--text-muted); text-align:center; padding: 2rem 0;">Your basket is empty.</p>`;
    countBadge.textContent = '0 Items';
    document.getElementById('cart-subtotal-val').textContent = '$0.00';
    document.getElementById('cart-shipping-val').textContent = '$0.00';
    document.getElementById('cart-total-val').textContent = '$0.00';
    return;
  }
  
  cartList.innerHTML = '';
  let subtotal = 0;
  let totalQty = 0;
  
  appState.cart.forEach(item => {
    subtotal += item.price * item.qty;
    totalQty += item.qty;
    
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-info">
        <h5>${item.name}</h5>
        <p>$${item.price.toFixed(2)} x ${item.qty}</p>
      </div>
      <button class="remove-cart-item" onclick="removeCartItem(${item.id})">Remove</button>
    `;
    cartList.appendChild(row);
  });
  
  const shipping = subtotal > 30 ? 0 : 5.00;
  const total = subtotal + shipping;
  
  countBadge.textContent = `${totalQty} Item${totalQty > 1 ? 's' : ''}`;
  document.getElementById('cart-subtotal-val').textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById('cart-shipping-val').textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
  document.getElementById('cart-total-val').textContent = `$${total.toFixed(2)}`;
}

document.getElementById('cart-checkout-trigger').addEventListener('click', () => {
  if (appState.cart.length === 0) {
    showToast('Add items to basket before checking out.', 'danger');
    return;
  }
  
  playBeep(880, 0.2);
  showToast('Order received! Shipping prescription refill packages.', 'success');
  appState.cart = [];
  updateCartUI();
});

// ==================== MEDICATION ALARM ORGANIZE ====================
function initMedAlarms() {
  renderMedAlarms();
  
  document.getElementById('add-pill-alarm-form').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('pill-name').value.trim();
    const dose = document.getElementById('pill-dose').value.trim();
    const time = document.getElementById('pill-hour').value;
    
    if (!name || !dose || !time) return;
    
    const newAlarm = {
      id: Date.now(),
      name: name,
      dose: dose,
      time: time,
      active: true
    };
    
    appState.medicationAlarms.push(newAlarm);
    localStorage.setItem('cp_med_alarms', JSON.stringify(appState.medicationAlarms));
    
    renderMedAlarms();
    
    document.getElementById('pill-name').value = '';
    document.getElementById('pill-dose').value = '';
    document.getElementById('pill-hour').value = '';
    
    playBeep(600, 0.15);
    showToast(`Pill Alarm for ${name} created at ${time}.`, 'success');
  });
  
  document.getElementById('pill-alarm-dismiss-btn').addEventListener('click', () => {
    document.getElementById('pill-alarm-modal').classList.remove('active');
    playBeep(600, 0.1);
    showToast('Medication logged as taken.', 'success');
  });
}

function renderMedAlarms() {
  const container = document.getElementById('active-pills-container');
  if (!container) return;
  
  if (appState.medicationAlarms.length === 0) {
    container.innerHTML = `<p style="grid-column:1/-1; text-align:center; padding:2rem 0; color:var(--text-muted); font-size:0.8rem;">No active medication alarms set.</p>`;
    return;
  }
  
  container.innerHTML = '';
  appState.medicationAlarms.forEach(alarm => {
    const card = document.createElement('div');
    card.className = 'pill-card-item';
    card.innerHTML = `
      <h4>${alarm.name}</h4>
      <p>${alarm.dose}</p>
      <span class="pill-time-tag">${alarm.time}</span>
      <button class="delete-pill-btn" onclick="deleteMedAlarm(${alarm.id})" title="Delete Alarm">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
      </button>
    `;
    container.appendChild(card);
  });
}

function deleteMedAlarm(id) {
  appState.medicationAlarms = appState.medicationAlarms.filter(a => a.id !== id);
  localStorage.setItem('cp_med_alarms', JSON.stringify(appState.medicationAlarms));
  renderMedAlarms();
  playBeep(330, 0.1);
  showToast('Medication alarm deleted.', 'warning');
}

// Global alarm interval validation
function checkMedicationAlarms() {
  const now = new Date();
  const currentHourMin = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  
  appState.medicationAlarms.forEach(alarm => {
    if (alarm.active && alarm.time === currentHourMin) {
      // Fire Alarm overlay trigger
      const modal = document.getElementById('pill-alarm-modal');
      if (!modal.classList.contains('active')) {
        document.getElementById('pill-alarm-description').textContent = `Take ${alarm.name} - ${alarm.dose}`;
        modal.classList.add('active');
        
        // Deactivate alarm so it doesn't fire repeatedly in same minute
        alarm.active = false;
        setTimeout(() => alarm.active = true, 60000); // Reactivate after 1 min pass
        
        // Fire visual and synthesized alarms
        playMedicalAlarmSound();
        showToast(`MEDICATION ALARM: ${alarm.name} is due!`, 'danger');
      }
    }
  });
}

// ==================== EMERGENCY SOS ====================
function initEmergencySOS() {
  const btn = document.getElementById('sos-trigger-btn');
  const feed = document.getElementById('emergency-status-log');
  
  btn.addEventListener('click', () => {
    if (btn.classList.contains('active-sos')) {
      // Reset emergency mode
      btn.classList.remove('active-sos');
      btn.style.boxShadow = '0 0 40px rgba(239, 68, 68, 0.5)';
      feed.innerHTML = '<div>[System] SOS Monitoring Active (Idle).</div>';
      showToast('SOS distress status deactivated.', 'info');
      playBeep(300, 0.3);
      return;
    }
    
    btn.classList.add('active-sos');
    btn.style.boxShadow = '0 0 60px #ef4444';
    
    feed.innerHTML = '';
    appendSosLog('DISTRESS SIGNAL TRIGGERED');
    
    // Play sound loop
    playSosWarningSound();
    
    setTimeout(() => appendSosLog('GPS Tracker resolving satellite locks...'), 1000);
    setTimeout(() => appendSosLog('Location Pin: 37.7749° N, -122.4194° W'), 2000);
    setTimeout(() => appendSosLog('Broadcasting medical dossier ID #8493...'), 3500);
    
    setTimeout(() => {
      appendSosLog('Ambulance Dispatch #104 ASSIGNED.');
      showToast('Emergency Services Dispatched. ETA 6 mins.', 'danger');
    }, 5000);
    
    setTimeout(() => appendSosLog('ETA to target: 6 minutes. Status: En Route.'), 6500);
  });
  
  // Hospital map pins hover events
  const pins = document.querySelectorAll('.map-hospital-pin');
  pins.forEach(pin => {
    const showDetails = () => {
      const name = pin.getAttribute('data-name');
      const data = mapPinLocations[name];
      if (!data) return;
      
      const panel = document.getElementById('map-pin-details');
      panel.innerHTML = `
        <h4 style="color:var(--danger); font-weight:600;">${name}</h4>
        <div style="display:flex; justify-content:space-between; margin-top:0.35rem; font-size:0.8rem;">
          <span>Distance: <b>${data.dist}</b></span>
          <span>Beds: <b style="color:var(--success);">${data.beds}</b></span>
        </div>
        <div style="font-size:0.8rem; margin-top:0.25rem;">
          Dispatch Dispatch Contact: <a href="tel:${data.phone}" style="color:var(--primary); text-decoration:none;"><b>${data.phone}</b></a>
        </div>
      `;
      playBeep(650, 0.05);
    };
    
    pin.addEventListener('mouseenter', showDetails);
    pin.addEventListener('click', showDetails);
  });
}

function appendSosLog(text) {
  const feed = document.getElementById('emergency-status-log');
  const now = new Date();
  const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
  
  const div = document.createElement('div');
  div.innerHTML = `<span style="color: var(--text-muted)">[${timeStr}]</span> ${text}`;
  feed.appendChild(div);
  feed.scrollTop = feed.scrollHeight;
}

// ==================== FITNESS BAND SIMULATION ====================
let telemetryInterval = null;
let pairedTracker = null;

function initFitnessBand() {
  const btnPair = document.getElementById('btn-pair-tracker');
  const btnDisconnect = document.getElementById('btn-disconnect-tracker');
  const modalPair = document.getElementById('tracker-pair-modal');
  const btnCloseModal = document.getElementById('close-tracker-modal');
  
  const radarContainer = document.getElementById('pairing-radar');
  const deviceList = document.getElementById('device-list-container');
  const deviceItems = document.querySelectorAll('.device-item');

  // Status controls
  const statusGlow = document.getElementById('tracker-status-glow');
  const statusSvg = document.getElementById('tracker-svg-icon');
  const statusText = document.getElementById('tracker-status-text');
  const pulseRing = document.getElementById('tracker-pulse-ring');
  const heartSvg = document.querySelector('.vital-card.heart .vital-icon-container svg');

  if (btnPair && modalPair) {
    btnPair.addEventListener('click', () => {
      modalPair.style.display = 'flex';
      radarContainer.style.display = 'flex';
      deviceList.style.display = 'none';
      playBeep(520, 0.08);

      // Simulate Bluetooth Scanner scanning for 2.5 seconds
      setTimeout(() => {
        radarContainer.style.display = 'none';
        deviceList.style.display = 'flex';
        playBeep(784, 0.1);
      }, 2500);
    });
  }

  if (btnCloseModal && modalPair) {
    btnCloseModal.addEventListener('click', () => {
      modalPair.style.display = 'none';
      playBeep(330, 0.08);
    });
  }

  deviceItems.forEach(item => {
    item.addEventListener('click', () => {
      const deviceName = item.getAttribute('data-device');
      pairedTracker = deviceName;
      modalPair.style.display = 'none';

      // Update Sync Gateway Panel Status to paired (Green theme)
      if (statusGlow) {
        statusGlow.style.background = 'rgba(16, 185, 129, 0.1)';
        statusGlow.style.borderColor = 'var(--success)';
      }
      if (statusSvg) {
        statusSvg.style.color = 'var(--success)';
      }
      if (statusText) {
        statusText.textContent = `Status: Connected to ${deviceName} • Live telemetry broadcast active`;
      }
      if (pulseRing) {
        pulseRing.style.display = 'block';
      }
      if (btnPair) {
        btnPair.style.display = 'none';
      }
      if (btnDisconnect) {
        btnDisconnect.style.display = 'block';
      }
      if (heartSvg) {
        heartSvg.classList.add('active-beat');
      }

      showToast(`Successfully paired with ${deviceName}!`, 'success');
      playBeep(523.25, 0.1);
      setTimeout(() => playBeep(659.25, 0.1), 100);
      setTimeout(() => playBeep(783.99, 0.25), 200);

      // Start Telemetry Fluctuation Loop
      if (telemetryInterval) clearInterval(telemetryInterval);
      
      let baseSteps = 8492;
      telemetryInterval = setInterval(() => {
        // Heart rate: realistic random walk around 70-85 bpm
        const newHR = Math.floor(72 + Math.sin(Date.now() / 5000) * 8 + Math.random() * 3);
        const hrVal = document.getElementById('vital-heart-val');
        if (hrVal) hrVal.textContent = `${newHR} bpm`;

        // Steps: increment slowly
        baseSteps += Math.floor(Math.random() * 4 + 1);
        const stepsVal = document.getElementById('vital-steps-val');
        if (stepsVal) stepsVal.textContent = baseSteps.toLocaleString();

        // BP: subtle fluctuations around 120/80
        const systolic = Math.floor(118 + Math.sin(Date.now() / 10000) * 3 + Math.random() * 2);
        const diastolic = Math.floor(78 + Math.cos(Date.now() / 10000) * 2 + Math.random() * 2);
        const bpVal = document.getElementById('vital-bp-val');
        if (bpVal) bpVal.textContent = `${systolic}/${diastolic}`;

        // Sleep: slight variance
        const sleepHours = (7.4 + Math.sin(Date.now() / 20000) * 0.1).toFixed(1);
        const sleepVal = document.getElementById('vital-sleep-val');
        if (sleepVal) sleepVal.textContent = `${sleepHours} hrs`;
      }, 2500);
    });
  });

  if (btnDisconnect) {
    btnDisconnect.addEventListener('click', () => {
      pairedTracker = null;
      if (telemetryInterval) {
        clearInterval(telemetryInterval);
        telemetryInterval = null;
      }

      // Reset styles
      if (statusGlow) {
        statusGlow.style.background = 'rgba(239, 68, 68, 0.1)';
        statusGlow.style.borderColor = 'var(--danger)';
      }
      if (statusSvg) {
        statusSvg.style.color = 'var(--danger)';
      }
      if (statusText) {
        statusText.textContent = 'Status: Disconnected • Vitals running on local mock parameters';
      }
      if (pulseRing) {
        pulseRing.style.display = 'none';
      }
      if (btnPair) {
        btnPair.style.display = 'block';
      }
      if (btnDisconnect) {
        btnDisconnect.style.display = 'none';
      }
      if (heartSvg) {
        heartSvg.classList.remove('active-beat');
      }

      // Reset vitals displays to default values
      const hrVal = document.getElementById('vital-heart-val');
      if (hrVal) hrVal.textContent = '72 bpm';
      const stepsVal = document.getElementById('vital-steps-val');
      if (stepsVal) stepsVal.textContent = '8,492';
      const bpVal = document.getElementById('vital-bp-val');
      if (bpVal) bpVal.textContent = '120/80';
      const sleepVal = document.getElementById('vital-sleep-val');
      if (sleepVal) sleepVal.textContent = '7.4 hrs';

      showToast("Fitness tracker disconnected.", "warning");
      playBeep(330, 0.2);
    });
  }
}
