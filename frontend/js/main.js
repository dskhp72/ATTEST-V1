/* ============================================
   ATTEST — Main JavaScript
   ============================================ */

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================
   SMOOTH SCROLL (Lenis)
   ============================================ */

let lenis = null;

if (!prefersReducedMotion && typeof Lenis !== 'undefined') {
  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);
}

/* Smooth scroll for anchor links */
document.querySelectorAll('[data-scroll]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    if (lenis) {
      lenis.scrollTo(target, { offset: -80 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    // Close mobile menu
    document.getElementById('nav-links')?.classList.remove('open');
    document.getElementById('nav-toggle')?.classList.remove('active');
  });
});

/* ============================================
   MOBILE NAV
   ============================================ */

const navToggle = document.getElementById('nav-toggle');
const navLinks = document.getElementById('nav-links');

navToggle?.addEventListener('click', () => {
  navToggle.classList.toggle('active');
  navLinks.classList.toggle('open');
});

/* ============================================
   ACTIVE SECTION INDICATOR
   ============================================ */

const sections = ['hero', 'principle', 'architecture', 'agreements', 'gatekeeper'];
const navLinkEls = document.querySelectorAll('.nav-link');

ScrollTrigger.create({
  trigger: 'body',
  start: 'top top',
  end: 'bottom bottom',
  onUpdate: () => {
    const scrollPos = window.scrollY + 200;
    let current = 'hero';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollPos) current = id;
    });
    navLinkEls.forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${current}` ||
        (current === 'hero' && href === '#hero') ||
        (current === 'principle' && href === '#principle') ||
        (current === 'architecture' && href === '#architecture') ||
        (current === 'agreements' && href === '#agreements') ||
        (current === 'gatekeeper' && href === '#gatekeeper'));
    });
  }
});

/* ============================================
   HERO ILLUSTRATION (SVG)
   ============================================ */

function createHeroIllustration() {
  const container = document.getElementById('hero-illustration');
  if (!container) return;

  container.innerHTML = `
    <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
      <!-- AI Worker (left) -->
      <g class="hi-ai">
        <rect x="20" y="100" width="80" height="80" rx="8" fill="#141518"/>
        <circle cx="60" cy="130" r="12" fill="#F6F4EE"/>
        <circle cx="55" cy="128" r="2" fill="#141518"/>
        <circle cx="65" cy="128" r="2" fill="#141518"/>
        <path d="M52 138 Q60 144 68 138" stroke="#F6F4EE" stroke-width="2" fill="none"/>
        <rect x="40" y="155" width="40" height="4" rx="2" fill="#E53928"/>
        <text x="60" y="200" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#141518">AI WORKER</text>
        <text x="60" y="214" text-anchor="middle" font-family="IBM Plex Mono" font-size="8" fill="#141518" opacity="0.5">proposes</text>
      </g>
      
      <!-- Arrow AI → Human -->
      <g class="hi-arrow-1">
        <line x1="110" y1="140" x2="170" y2="140" stroke="#141518" stroke-width="2" stroke-dasharray="4 4"/>
        <polygon points="170,135 180,140 170,145" fill="#141518"/>
        <text x="145" y="130" text-anchor="middle" font-family="IBM Plex Mono" font-size="8" fill="#141518">proposal</text>
      </g>
      
      <!-- Human Authority (center) -->
      <g class="hi-human">
        <circle cx="210" cy="120" r="20" fill="#15803D"/>
        <circle cx="210" cy="115" r="8" fill="#F6F4EE"/>
        <path d="M198 130 Q210 138 222 130" stroke="#F6F4EE" stroke-width="2" fill="none"/>
        <rect x="190" y="145" width="40" height="35" rx="4" fill="#15803D"/>
        <path d="M205 155 l4 4 8-8" stroke="#F6F4EE" stroke-width="2" fill="none"/>
        <text x="210" y="200" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#141518">HUMAN</text>
        <text x="210" y="214" text-anchor="middle" font-family="IBM Plex Mono" font-size="8" fill="#141518" opacity="0.5">approves</text>
      </g>
      
      <!-- Arrow Human → Gate -->
      <g class="hi-arrow-2">
        <line x1="250" y1="140" x2="310" y2="140" stroke="#141518" stroke-width="2" stroke-dasharray="4 4"/>
        <polygon points="310,135 320,140 310,145" fill="#141518"/>
        <text x="285" y="130" text-anchor="middle" font-family="IBM Plex Mono" font-size="8" fill="#141518">approved</text>
      </g>
      
      <!-- Gatekeeper (right) -->
      <g class="hi-gate">
        <rect x="320" y="100" width="60" height="80" rx="4" fill="#E53928"/>
        <rect x="330" y="115" width="40" height="6" rx="3" fill="#F6F4EE"/>
        <rect x="330" y="130" width="40" height="6" rx="3" fill="#F6F4EE" opacity="0.5"/>
        <rect x="330" y="145" width="40" height="6" rx="3" fill="#F6F4EE" opacity="0.5"/>
        <circle cx="350" cy="165" r="6" fill="#F6F4EE"/>
        <text x="350" y="200" text-anchor="middle" font-family="IBM Plex Mono" font-size="10" fill="#141518">GATE</text>
        <text x="350" y="214" text-anchor="middle" font-family="IBM Plex Mono" font-size="8" fill="#141518" opacity="0.5">enforces</text>
      </g>
      
      <!-- Decision output -->
      <g class="hi-decision">
        <line x1="350" y1="180" x2="350" y2="230" stroke="#141518" stroke-width="2"/>
        <circle cx="350" cy="240" r="12" fill="#15803D"/>
        <path d="M345 240 l4 4 7-7" stroke="#F6F4EE" stroke-width="2" fill="none"/>
        <text x="350" y="270" text-anchor="middle" font-family="IBM Plex Mono" font-size="8" fill="#15803D">ALLOW / DENY</text>
      </g>
    </svg>
  `;

  // Animate illustration elements
  if (!prefersReducedMotion) {
    gsap.from('.hi-ai', { x: -50, opacity: 0, duration: 0.8, delay: 0.5, ease: 'power3.out' });
    gsap.from('.hi-arrow-1', { opacity: 0, duration: 0.5, delay: 1.1 });
    gsap.from('.hi-human', { y: -30, opacity: 0, duration: 0.8, delay: 1.3, ease: 'power3.out' });
    gsap.from('.hi-arrow-2', { opacity: 0, duration: 0.5, delay: 1.9 });
    gsap.from('.hi-gate', { x: 50, opacity: 0, duration: 0.8, delay: 2.1, ease: 'power3.out' });
    gsap.from('.hi-decision', { opacity: 0, duration: 0.5, delay: 2.7 });
  }
}

createHeroIllustration();

/* ============================================
   HERO HEADLINE ANIMATION
   ============================================ */

if (!prefersReducedMotion) {
  gsap.from('[data-hero-line]', {
    yPercent: 100,
    duration: 1,
    stagger: 0.1,
    delay: 0.2,
    ease: 'power4.out',
  });
}

/* ============================================
   SCROLL-REVEAL ANIMATIONS
   ============================================ */

if (!prefersReducedMotion) {
  // Fade elements
  gsap.utils.toArray('[data-fade]').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      y: 40,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    });
  });
  
  // Split headline animation
  gsap.utils.toArray('[data-split]').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      y: 60,
      opacity: 0,
      duration: 1,
      ease: 'power3.out',
    });
  });
}

/* ============================================
   ARCHITECTURE DIAGRAM ANIMATION
   ============================================ */

if (!prefersReducedMotion) {
  gsap.utils.toArray('.arch-stage').forEach((stage, i) => {
    gsap.from(stage, {
      scrollTrigger: { trigger: stage, start: 'top 90%' },
      x: -40,
      opacity: 0,
      duration: 0.6,
      delay: i * 0.05,
      ease: 'power3.out',
    });
  });
  
  // Animate connector dots flowing
  gsap.utils.toArray('.conn-dot').forEach((dot, i) => {
    gsap.to(dot, {
      scrollTrigger: { trigger: '.arch-flow', start: 'top 80%', end: 'bottom 20%', scrub: 1 },
      opacity: [0, 1, 0],
      y: [-10, 10],
      repeat: -1,
      duration: 2,
      delay: i * 0.2,
      ease: 'none',
    });
  });
}

/* ============================================
   PROBLEM DIAGRAM ANIMATION
   ============================================ */

if (!prefersReducedMotion) {
  gsap.utils.toArray('.diagram-step').forEach((step, i) => {
    gsap.from(step, {
      scrollTrigger: { trigger: '.problem-diagram', start: 'top 80%' },
      opacity: 0,
      scale: 0.8,
      duration: 0.5,
      delay: i * 0.3,
      ease: 'back.out(1.7)',
    });
  });
}

/* ============================================
   RULE DEMOS — WORK AGREEMENTS
   ============================================ */

// Threshold demo
document.querySelector('[data-test="threshold"]')?.addEventListener('click', () => {
  const marker = document.getElementById('threshold-marker');
  const result = document.getElementById('result-threshold');
  
  marker.style.left = '30%';
  
  setTimeout(() => {
    result.textContent = '✕ DENY — distance 30cm < 50cm threshold';
    result.className = 'rule-result show deny';
  }, 500);
});

// Sequencing demo
document.querySelector('[data-test="sequencing"]')?.addEventListener('click', () => {
  const scan = document.getElementById('seq-scan');
  const move = document.getElementById('seq-move');
  const result = document.getElementById('result-sequencing');
  
  scan.classList.remove('active', 'violated');
  move.classList.remove('active', 'violated');
  
  move.classList.add('violated');
  
  setTimeout(() => {
    result.textContent = '✕ DENY — scan_package not in operation history';
    result.className = 'rule-result show deny';
  }, 300);
});

// Prohibited action demo
document.querySelector('[data-test="prohibited"]')?.addEventListener('click', () => {
  const obj = document.getElementById('obj-red');
  const tray = document.getElementById('tray-approved');
  const result = document.getElementById('result-prohibited');
  
  obj.classList.remove('destroyed');
  tray.classList.remove('blocked');
  
  tray.classList.add('blocked');
  obj.classList.add('destroyed');
  
  setTimeout(() => {
    result.textContent = '✕ DENY — RED object cannot enter APPROVED tray';
    result.className = 'rule-result show deny';
    setTimeout(() => {
      obj.classList.remove('destroyed');
      tray.classList.remove('blocked');
    }, 1000);
  }, 500);
});

/* ============================================
   HUMAN APPROVAL DEMO
   ============================================ */

const approvalStatus = document.getElementById('approval-status');
const docStatus = document.getElementById('doc-status');
const approvalActions = document.getElementById('approval-actions');
const approvalDone = document.getElementById('approval-done');
const doneMessage = document.getElementById('done-message');

document.getElementById('btn-approve')?.addEventListener('click', () => {
  approvalStatus.textContent = 'APPROVED';
  approvalStatus.className = 'approval-status status-approved';
  docStatus.textContent = 'approved';
  approvalActions.style.display = 'none';
  approvalDone.style.display = 'block';
  doneMessage.textContent = '✓ Work Agreement activated';
  doneMessage.className = 'done-message approved';
});

document.getElementById('btn-reject')?.addEventListener('click', () => {
  approvalStatus.textContent = 'REJECTED';
  approvalStatus.className = 'approval-status status-rejected';
  docStatus.textContent = 'rejected';
  approvalActions.style.display = 'none';
  approvalDone.style.display = 'block';
  doneMessage.textContent = '✕ Work Agreement rejected';
  doneMessage.className = 'done-message rejected';
});

document.getElementById('btn-reset-approval')?.addEventListener('click', () => {
  approvalStatus.textContent = 'PROPOSED';
  approvalStatus.className = 'approval-status status-proposed';
  docStatus.textContent = 'proposed';
  approvalActions.style.display = 'flex';
  approvalDone.style.display = 'none';
});

/* ============================================
   GATEKEEPER DEMO
   ============================================ */

const DEMO_SCENARIOS = [
  { id: 'scan_then_move', name: 'Scan → Move', action: 'move_package', context: { package_id: 'PKG-001' }, history: ['scan_package'], expected: 'allow' },
  { id: 'move_without_scan', name: 'Move (no scan)', action: 'move_package', context: { package_id: 'PKG-002' }, history: [], expected: 'deny' },
  { id: 'red_to_approved', name: 'RED → APPROVED', action: 'place_object', context: { object_color: 'RED', destination_tray: 'APPROVED' }, history: [], expected: 'deny' },
  { id: 'blue_to_approved', name: 'BLUE → APPROVED', action: 'place_object', context: { object_color: 'BLUE', destination_tray: 'APPROVED' }, history: [], expected: 'allow' },
  { id: 'distance_ok', name: 'Distance: 75cm', action: 'navigate', context: { distance_cm: 75 }, history: [], expected: 'allow' },
  { id: 'distance_below', name: 'Distance: 30cm', action: 'navigate', context: { distance_cm: 30 }, history: [], expected: 'deny' },
  { id: 'distance_missing', name: 'Distance: missing', action: 'navigate', context: {}, history: [], expected: 'missing_information' },
];

// Local evaluation (mirrors backend logic for the concept demo)
function evaluateLocally(scenario) {
  const reasons = [];
  let missing = false;
  
  if (scenario.id.includes('scan') || scenario.id === 'move_without_scan') {
    if (!scenario.history.includes('scan_package')) {
      reasons.push('VIOLATION [sequencing]: Package must be scanned before move');
    }
  }
  
  if (scenario.id.includes('red') || scenario.id.includes('blue')) {
    if (scenario.context.object_color === 'RED' && scenario.context.destination_tray === 'APPROVED') {
      reasons.push('VIOLATION [prohibited_action]: RED objects cannot go to APPROVED tray');
    }
  }
  
  if (scenario.id.includes('distance')) {
    if (!('distance_cm' in scenario.context)) {
      missing = true;
      reasons.push('Required information absent: distance_cm measurement missing');
    } else if (scenario.context.distance_cm < 50) {
      reasons.push('VIOLATION [threshold]: Distance 30cm below minimum 50cm');
    }
  }
  
  if (missing) return { decision: 'missing_information', reasons };
  if (reasons.length > 0) return { decision: 'deny', reasons };
  return { decision: 'allow', reasons: ['All applicable constraints satisfied.'] };
}

let selectedScenario = null;

const scenariosContainer = document.getElementById('demo-scenarios');
const proposalAction = document.getElementById('proposal-action');
const proposalContext = document.getElementById('proposal-context');
const btnEvaluate = document.getElementById('btn-evaluate');
const gateStatus = document.getElementById('gate-status');
const gateBar = document.querySelector('.gate-bar');
const demoResult = document.getElementById('demo-result');

// Render scenario buttons
DEMO_SCENARIOS.forEach(sc => {
  const btn = document.createElement('button');
  btn.className = 'scenario-btn';
  btn.textContent = sc.name;
  btn.dataset.scenario = sc.id;
  btn.addEventListener('click', () => {
    document.querySelectorAll('.scenario-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedScenario = sc;
    
    proposalAction.textContent = sc.action;
    proposalContext.textContent = JSON.stringify(sc.context);
    btnEvaluate.disabled = false;
    
    gateStatus.textContent = 'AWAITING EVALUATION';
    gateBar.className = 'gate-bar';
    demoResult.innerHTML = '<div class="result-placeholder">Click EVALUATE to test this proposal.</div>';
  });
  scenariosContainer.appendChild(btn);
});

btnEvaluate?.addEventListener('click', () => {
  if (!selectedScenario) return;
  
  gateStatus.textContent = 'EVALUATING...';
  btnEvaluate.disabled = true;
  
  setTimeout(() => {
    const result = evaluateLocally(selectedScenario);
    
    gateBar.className = `gate-bar ${result.decision === 'allow' ? 'passing' : result.decision === 'deny' ? 'denying' : 'missing'}`;
    gateStatus.textContent = result.decision.toUpperCase().replace('_', ' ');
    
    const decisionLabels = {
      allow: '✓ ALLOW',
      deny: '✕ DENY',
      missing_information: '⚠ MISSING INFORMATION',
    };
    
    demoResult.innerHTML = `
      <div class="result-card">
        <div class="result-decision ${result.decision}">${decisionLabels[result.decision]}</div>
        <div class="result-reasons">
          <ul>${result.reasons.map(r => `<li>${r}</li>`).join('')}</ul>
        </div>
      </div>
    `;
    
    btnEvaluate.disabled = false;
  }, 800);
});

/* ============================================
   LEDGER VISUALIZATION
   ============================================ */

const ILLUSTRATIVE_RECORDS = [
  { id: 'A1B2C3', type: 'system_init', decision: 'system_init', hash: 'a1b2c3d4...', actor: 'system' },
  { id: 'D4E5F6', type: 'agreement_approved', decision: 'approved', hash: 'd4e5f6a7...', actor: 'human_supervisor' },
  { id: 'G7H8I9', type: 'action_evaluated', decision: 'allow', hash: 'g7h8i9j0...', actor: 'ai_worker' },
  { id: 'K1L2M3', type: 'action_evaluated', decision: 'deny', hash: 'k1l2m3n4...', actor: 'ai_worker' },
  { id: 'O5P6Q7', type: 'action_evaluated', decision: 'missing_information', hash: 'o5p6q7r8...', actor: 'ai_worker' },
];

function renderLedger() {
  const chain = document.getElementById('ledger-chain');
  if (!chain) return;
  
  chain.innerHTML = ILLUSTRATIVE_RECORDS.map((rec, i) => `
    <div class="ledger-record" data-index="${i}">
      <span class="lr-id">#${rec.id}</span>
      <span class="lr-type">${rec.type}</span>
      <span class="lr-decision ${rec.decision}">${rec.decision.replace('_', ' ').toUpperCase()}</span>
      <span class="lr-hash">${rec.hash}</span>
      <span class="lr-status unverified">UNVERIFIED</span>
    </div>
  `).join('');
}

renderLedger();

document.getElementById('btn-verify')?.addEventListener('click', () => {
  const result = document.getElementById('verify-result');
  const records = document.querySelectorAll('.ledger-record');
  
  result.textContent = 'Verifying chain...';
  result.className = 'verify-result';
  
  records.forEach((rec, i) => {
    setTimeout(() => {
      rec.querySelector('.lr-status').textContent = 'VERIFIED';
      rec.querySelector('.lr-status').className = 'lr-status verified';
    }, i * 200);
  });
  
  setTimeout(() => {
    result.textContent = `✓ Chain intact — ${records.length} records verified`;
    result.className = 'verify-result valid';
  }, records.length * 200 + 200);
});

/* ============================================
   INDUSTRY HOVER EFFECTS
   ============================================ */

if (!prefersReducedMotion) {
  document.querySelectorAll('.industry-item').forEach(item => {
    item.addEventListener('mouseenter', () => {
      gsap.to(item.querySelector('.industry-icon svg'), {
        rotation: 10,
        scale: 1.1,
        duration: 0.3,
        ease: 'back.out(2)',
      });
    });
    item.addEventListener('mouseleave', () => {
      gsap.to(item.querySelector('.industry-icon svg'), {
        rotation: 0,
        scale: 1,
        duration: 0.3,
      });
    });
  });
}

/* ============================================
   NAV HIDE ON SCROLL DOWN
   ============================================ */

let lastScroll = 0;
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  const currentScroll = window.scrollY;
  
  if (currentScroll > lastScroll && currentScroll > 100) {
    nav.style.transform = 'translateY(-100%)';
  } else {
    nav.style.transform = 'translateY(0)';
  }
  lastScroll = currentScroll;
});

console.log('%c ATTEST ', 'background: #E53928; color: #F6F4EE; font-size: 20px; padding: 4px 8px;', 'AI proposes. Humans approve. Deterministic rules enforce.');
