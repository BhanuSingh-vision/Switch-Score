/* 
   SwitchScore.com - Main Application Script
   Contains calculators, state management, printing, copying, and checklist generators.
*/

document.addEventListener('DOMContentLoaded', () => {
  // Initialize States
  initTheme();
  initNavbar();
  initToolTabs();
  initDeepDiveTabs();
  initAccordions();
  initNoticeCalculator();
  initFFCalculator();
  initEmailGenerator();
  initChecklist();
  
  // Animate hero on initial load
  triggerHeroAnimation(83333, 223077, 223077 - 83333);
});

/* --- Theme Selection (Light / Dark Mode) --- */
function initTheme() {
  const themeToggle = document.getElementById('themeToggle');
  if (!themeToggle) return;
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });
}

/* --- Global Utilities & Indian Currency Formatting --- */
function formatIndianCurrency(amount) {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  const isNegative = amount < 0;
  const absolute = Math.abs(Math.round(amount));
  const numStr = absolute.toString();
  let result = '';
  
  if (numStr.length <= 3) {
    result = numStr;
  } else {
    const lastThree = numStr.substring(numStr.length - 3);
    const otherNumbers = numStr.substring(0, numStr.length - 3);
    const formattedOthers = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
    result = formattedOthers + ',' + lastThree;
  }
  return (isNegative ? '-₹' : '₹') + result;
}

// Track previous values for smooth counting-up animations on updates
let previousOwe = 0;
let previousOwed = 0;
let previousNet = 0;

function animateValue(element, start, end, duration, isCurrency = true) {
  if (!element) return;
  const startTimestamp = performance.now();
  
  const step = (timestamp) => {
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    // Use easeOutQuad for smoother landing
    const easeProgress = progress * (2 - progress);
    const currentValue = Math.floor(easeProgress * (end - start) + start);
    element.innerHTML = isCurrency ? formatIndianCurrency(currentValue) : currentValue;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      element.innerHTML = isCurrency ? formatIndianCurrency(end) : end;
    }
  };
  
  window.requestAnimationFrame(step);
}

function triggerHeroAnimation(targetOwe, targetOwed, targetNet) {
  const oweEl = document.getElementById('hero-owe');
  const owedEl = document.getElementById('hero-owed');
  const netEl = document.getElementById('hero-net');
  
  animateValue(oweEl, previousOwe, targetOwe, 600);
  animateValue(owedEl, previousOwed, targetOwed, 600);
  animateValue(netEl, previousNet, targetNet, 600);
  
  previousOwe = targetOwe;
  previousOwed = targetOwed;
  previousNet = targetNet;
}

function updateHeroSummary() {
  // Pull values from calculators
  const buyoutVal = parseFloat(document.getElementById('buyout-amount-display').getAttribute('data-value')) || 0;
  const ffVal = parseFloat(document.getElementById('ff-amount-display').getAttribute('data-value')) || 0;
  const ffRecovery = parseFloat(document.getElementById('ff-recovery').value) || 0;
  
  // Company owes you = F&F credits (settlement before notice recovery deduction)
  const ffCredits = ffVal + ffRecovery;
  const net = ffCredits - buyoutVal;
  
  triggerHeroAnimation(buyoutVal, ffCredits, net);
}

/* --- Navigation Bar Scroll & Hamburger Logic --- */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const navDropdown = document.querySelector('.nav-dropdown');
  const navDropdownTrigger = document.querySelector('.nav-dropdown-trigger');
  const navDropdownItems = document.querySelectorAll('.nav-dropdown-item');
  
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    // Auto active link highlight on scroll
    const sections = document.querySelectorAll('section');
    const scrollPos = window.scrollY + 100;
    
    sections.forEach(section => {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        const id = section.getAttribute('id');
        const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
        if (activeLink) {
          document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
          activeLink.classList.add('active');
        }
      }
    });
  });
  
  menuToggle.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', !isExpanded);
    menuToggle.classList.toggle('open');
    navLinks.classList.toggle('expanded');
  });
  
  // Close menu on link clicks
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.classList.remove('open');
      navLinks.classList.remove('expanded');
    });
  });

  if (navDropdown) {
    const openToolsMenu = () => {
      document.body.classList.add('tools-menu-open');
      if (navDropdownTrigger) {
        navDropdownTrigger.setAttribute('aria-expanded', 'true');
      }
    };

    const closeToolsMenu = () => {
      document.body.classList.remove('tools-menu-open');
      if (navDropdownTrigger) {
        navDropdownTrigger.setAttribute('aria-expanded', 'false');
      }
    };

    navDropdown.addEventListener('mouseenter', openToolsMenu);
    navDropdown.addEventListener('mouseleave', closeToolsMenu);
    navDropdown.addEventListener('focusin', openToolsMenu);
    navDropdown.addEventListener('focusout', (event) => {
      if (!navDropdown.contains(event.relatedTarget)) {
        closeToolsMenu();
      }
    });
    navDropdownItems.forEach(item => {
      item.addEventListener('click', closeToolsMenu);
    });
  }
}

function scrollToTool(tabId) {
  const tabEl = document.getElementById(tabId);
  if (tabEl) {
    tabEl.click();
    document.body.classList.remove('tools-menu-open');
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.getElementById('navLinks');
    if (menuToggle && navLinks) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.classList.remove('open');
      navLinks.classList.remove('expanded');
    }
    const targetEl = document.getElementById('tools');
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  }
}

/* --- Tab Switchers --- */
function initToolTabs() {
  const tabs = document.querySelectorAll('.tool-tab');
  const panels = document.querySelectorAll('.tool-panel');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('active'));
      
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      
      const panelId = tab.getAttribute('aria-controls');
      const targetPanel = document.getElementById(panelId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
      
      // Update summary when user navigates tabs
      updateHeroSummary();
    });
  });
}

function initDeepDiveTabs() {
  const tabs = document.querySelectorAll('.deep-dive-tab');
  const panels = document.querySelectorAll('.deep-dive-panel');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('active'));
      
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      
      const panelId = tab.getAttribute('aria-controls');
      const targetPanel = document.getElementById(panelId);
      if (targetPanel) {
        targetPanel.classList.add('active');
      }
    });
  });
}

/* --- Accordions (Rights & FAQs) --- */
function initAccordions() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  
  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      const isOpen = item.classList.contains('open');
      
      // Toggle current accordion item
      item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', !isOpen);
      
      const content = item.querySelector('.accordion-content');
      if (item.classList.contains('open')) {
        content.style.maxHeight = content.scrollHeight + 'px';
      } else {
        content.style.maxHeight = '0px';
      }
    });
  });
}

/* --- Notice Period Buyout Calculator Logic --- */
function initNoticeCalculator() {
  const ctcInput = document.getElementById('buyout-ctc');
  const pctSlider = document.getElementById('buyout-basic-pct');
  const pctDisplay = document.getElementById('basic-pct-display');
  const servedInput = document.getElementById('buyout-served');
  const leavesInput = document.getElementById('buyout-leaves');
  const methodBasicBtn = document.getElementById('toggle-method-basic');
  const methodGrossBtn = document.getElementById('toggle-method-gross');
  const customNoticeContainer = document.getElementById('custom-notice-container');
  const customNoticeInput = document.getElementById('buyout-notice-custom');
  
  let currentMethod = 'Basic'; // 'Basic' or 'Gross'
  
  // Slider update display
  pctSlider.addEventListener('input', () => {
    pctDisplay.textContent = pctSlider.value + '%';
    calculateBuyout();
  });
  
  // Custom Notice inputs
  document.querySelectorAll('input[name="buyout-notice"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.value === 'custom') {
        customNoticeContainer.classList.remove('hidden');
      } else {
        customNoticeContainer.classList.add('hidden');
      }
      calculateBuyout();
    });
  });
  
  // Method Toggles
  methodBasicBtn.addEventListener('click', () => {
    methodBasicBtn.classList.add('active');
    methodGrossBtn.classList.remove('active');
    currentMethod = 'Basic';
    calculateBuyout();
  });
  
  methodGrossBtn.addEventListener('click', () => {
    methodGrossBtn.classList.add('active');
    methodBasicBtn.classList.remove('active');
    currentMethod = 'Gross';
    calculateBuyout();
  });
  
  // Hook listeners on input changes
  [ctcInput, servedInput, leavesInput, customNoticeInput].forEach(element => {
    element.addEventListener('input', calculateBuyout);
  });
  
  function calculateBuyout() {
    const ctc = parseFloat(ctcInput.value) || 0;
    const basicPct = parseFloat(pctSlider.value) || 50;
    const servedDays = parseFloat(servedInput.value) || 0;
    const pendingLeaves = parseFloat(leavesInput.value) || 0;
    
    // Determine Notice Period
    let noticePeriod = 90;
    const selectedNoticeOption = document.querySelector('input[name="buyout-notice"]:checked').value;
    if (selectedNoticeOption === 'custom') {
      noticePeriod = parseFloat(customNoticeInput.value) || 0;
    } else {
      noticePeriod = parseFloat(selectedNoticeOption);
    }
    
    // Days remaining calculations
    const rawUnserved = noticePeriod - servedDays;
    const leavesAdjusted = Math.min(pendingLeaves, Math.max(0, rawUnserved));
    const remainingDays = Math.max(0, rawUnserved - leavesAdjusted);
    
    // Salary components
    const monthlyBasic = ctc * (basicPct / 100);
    const monthlyGross = ctc; // gross rate is ctc rate in simplified buyout rules
    
    // Buyout logic
    const baseMonthlySalary = (currentMethod === 'Basic') ? monthlyBasic : monthlyGross;
    const buyoutAmount = (baseMonthlySalary / 30) * remainingDays;
    
    // Min/Max bounds for ranges display
    const minBuyout = (monthlyBasic / 30) * remainingDays;
    const maxBuyout = (monthlyGross / 30) * remainingDays;
    
    // UI Display updates
    const amountDisplay = document.getElementById('buyout-amount-display');
    amountDisplay.setAttribute('data-value', buyoutAmount);
    amountDisplay.textContent = formatIndianCurrency(buyoutAmount);
    
    document.getElementById('buyout-days-remaining').textContent = remainingDays + ' Days';
    document.getElementById('buyout-leaves-adjusted').textContent = leavesAdjusted + ' Days';
    document.getElementById('buyout-range-display').textContent = 
      `${formatIndianCurrency(minBuyout)} (Basic) to ${formatIndianCurrency(maxBuyout)} (Gross)`;
    
    // Formula breakdown display
    const activeSalaryLabel = currentMethod === 'Basic' ? 'Basic' : 'Gross';
    const activeSalaryVal = currentMethod === 'Basic' ? monthlyBasic : monthlyGross;
    document.getElementById('buyout-formula-values').innerHTML = 
      `Buyout = (${formatIndianCurrency(activeSalaryVal)} ${activeSalaryLabel} ÷ 30) × ${remainingDays} unserved days = <strong>${formatIndianCurrency(buyoutAmount)}</strong>`;
      
    // Triggers summary counters
    updateHeroSummary();
  }
  
  // Initial Calculation
  calculateBuyout();
}

/* --- Gratuity & Full & Final Settlement Calculator --- */
function initFFCalculator() {
  const basicInput = document.getElementById('ff-basic');
  const daInput = document.getElementById('ff-da');
  const dojInput = document.getElementById('ff-doj');
  const lwdInput = document.getElementById('ff-lwd');
  const leavesInput = document.getElementById('ff-leaves');
  const bonusInput = document.getElementById('ff-bonus');
  const recoveryInput = document.getElementById('ff-recovery');
  
  // Hook listeners
  [basicInput, daInput, dojInput, lwdInput, leavesInput, bonusInput, recoveryInput].forEach(element => {
    element.addEventListener('input', calculateFF);
  });
  
  function calculateFF() {
    const basic = parseFloat(basicInput.value) || 0;
    const da = parseFloat(daInput.value) || 0;
    const leaves = parseFloat(leavesInput.value) || 0;
    const bonus = parseFloat(bonusInput.value) || 0;
    const recovery = parseFloat(recoveryInput.value) || 0;
    
    const doj = new Date(dojInput.value);
    const lwd = new Date(lwdInput.value);
    
    // Calculate Service Duration
    let yearsOfService = 0;
    let isEligible = false;
    let roundedYears = 0;
    let serviceText = '0.0 Years';
    
    if (!isNaN(doj.getTime()) && !isNaN(lwd.getTime()) && lwd > doj) {
      const diffTime = lwd.getTime() - doj.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      yearsOfService = diffDays / 365.25;
      
      // Calculate display breakdown
      const totalMonths = Math.floor(diffDays / 30.4375);
      const displayYears = Math.floor(totalMonths / 12);
      const displayMonths = totalMonths % 12;
      serviceText = `${displayYears}y ${displayMonths}m (${diffDays} days)`;
      
      // Gratuity Eligibility: 5 continuous years (or 4 years 240 days = 1700 days)
      if (diffDays >= 1700) {
        isEligible = true;
        roundedYears = Math.round(yearsOfService);
      }
    }
    
    // Calculations
    const gratuity = isEligible ? (15 / 26) * (basic + da) * roundedYears : 0;
    const leaveEncashment = ((basic + da) / 30) * leaves;
    
    // Unpaid salary calculation (Prorated days in LWD month)
    let unpaidSalary = 0;
    if (!isNaN(lwd.getTime())) {
      const lastMonthDays = new Date(lwd.getFullYear(), lwd.getMonth() + 1, 0).getDate();
      const daysWorkedInLastMonth = lwd.getDate();
      unpaidSalary = ((basic + da) / lastMonthDays) * daysWorkedInLastMonth;
    }
    
    // Net settlement
    const creditTotal = gratuity + leaveEncashment + unpaidSalary + bonus;
    const netFF = creditTotal - recovery;
    
    // UI Updates
    const ffAmountDisplay = document.getElementById('ff-amount-display');
    ffAmountDisplay.setAttribute('data-value', netFF);
    ffAmountDisplay.textContent = formatIndianCurrency(netFF);
    
    document.getElementById('ff-years-service').textContent = serviceText;
    
    const eligibilityBadge = document.getElementById('ff-gratuity-eligible');
    if (isEligible) {
      eligibilityBadge.textContent = 'YES (Eligible)';
      eligibilityBadge.className = 'status-badge eligible';
    } else {
      eligibilityBadge.textContent = 'NO (Ineligible)';
      eligibilityBadge.className = 'status-badge deduct-text';
    }
    
    document.getElementById('ff-gratuity-display').textContent = formatIndianCurrency(gratuity);
    document.getElementById('ff-leave-encashment-display').textContent = formatIndianCurrency(leaveEncashment);
    document.getElementById('ff-unpaid-salary-display').textContent = formatIndianCurrency(unpaidSalary);
    document.getElementById('ff-bonus-display').textContent = formatIndianCurrency(bonus);
    document.getElementById('ff-recovery-display').textContent = '-' + formatIndianCurrency(recovery);
    
    // Formula math section
    document.getElementById('ff-formula-values').innerHTML = 
      `Gratuity: 15/26 × ${formatIndianCurrency(basic + da)} × ${roundedYears} yrs = ${formatIndianCurrency(gratuity)}<br>` +
      `Leave Encashment: (${formatIndianCurrency(basic + da)} ÷ 30) × ${leaves} days = ${formatIndianCurrency(leaveEncashment)}`;
      
    // Update summary counters
    updateHeroSummary();
  }
  
  // Initial calculation
  calculateFF();
}

/* --- Early Relieving Email Generator Logic --- */
function initEmailGenerator() {
  const nameInput = document.getElementById('email-user-name');
  const mgrInput = document.getElementById('email-manager-name');
  const companyInput = document.getElementById('email-company-name');
  const noticeDaysInput = document.getElementById('email-notice-days');
  const earlyDateInput = document.getElementById('email-early-date');
  const reasonSelect = document.getElementById('email-reason');
  
  const subjectDisplay = document.getElementById('email-subject-display');
  const bodyDisplay = document.getElementById('email-body-display');
  const btnCopy = document.getElementById('btn-copy-email');
  const btnDownload = document.getElementById('btn-download-pdf');
  const toast = document.getElementById('email-toast');
  
  // Hook listeners
  [nameInput, mgrInput, companyInput, noticeDaysInput, earlyDateInput, reasonSelect].forEach(element => {
    element.addEventListener('input', generateEmailTemplate);
  });
  
  // Handle Radio Option selection changes
  document.querySelectorAll('input[name="email-willing"]').forEach(radio => {
    radio.addEventListener('change', generateEmailTemplate);
  });
  
  function generateEmailTemplate() {
    const name = nameInput.value || '[Your Name]';
    const mgr = mgrInput.value || '[Manager/HR Name]';
    const company = companyInput.value || '[Company Name]';
    const noticeDays = noticeDaysInput.value || '90';
    const earlyDate = new Date(earlyDateInput.value);
    const reason = reasonSelect.value;
    const willingOption = document.querySelector('input[name="email-willing"]:checked').value;
    
    let earlyDateStr = '[Date]';
    let daysEarly = '[X]';
    
    if (!isNaN(earlyDate.getTime())) {
      // Format early exit date (e.g. July 15, 2026)
      earlyDateStr = earlyDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
      
      // Calculate days early
      const today = new Date();
      const noticeEnd = new Date();
      noticeEnd.setDate(today.getDate() + parseInt(noticeDays));
      const diffTime = noticeEnd.getTime() - earlyDate.getTime();
      daysEarly = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    }
    
    // Compile subject
    subjectDisplay.textContent = `Request for Early Relieving — ${name} — ${company}`;
    
    // Choose Paragraph blocks
    let reasonPara = '';
    switch(reason) {
      case 'New Opportunity':
        reasonPara = 'This request is due to strict joining timeline constraints set by my upcoming employer. They require me to join their organization early to align with their quarterly orientation program.';
        break;
      case 'Personal Reasons':
        reasonPara = 'This request is due to unexpected personal commitments and urgent family matters that require my physical presence and undivided attention back home.';
        break;
      case 'Medical':
        reasonPara = 'This request is due to pressing health concerns and physical treatment schedules. I need to focus on recovery as advised by my attending physician.';
        break;
      default:
        reasonPara = 'This request is due to personal circumstances that require my immediate attention and exit from work commitments.';
    }
    
    let willingPara = '';
    switch(willingOption) {
      case 'Pay Buyout':
        willingPara = `I am completely willing to pay the notice buyout amount for the unserved portion of ${daysEarly} days, as per the terms in my employment contract, to facilitate this request.`;
        break;
      case 'Complete Handover':
        willingPara = 'To ensure my team does not face any friction, I have already outlined a transition blueprint. I will guarantee a 100% complete and documented handover of all my current project modules before my departure.';
        break;
      case 'Both':
        willingPara = `I am completely willing to pay the notice buyout amount for the unserved portion of ${daysEarly} days. Additionally, I will work diligently to complete a 100% thorough project handover to my team members before my departure date.`;
        break;
      default:
        willingPara = 'I request your support to discuss mutually agreeable release options, including leaf adjustments or buyout solutions, during a brief call at your convenience.';
    }
    
    // Compile email body
    const bodyText = `Dear ${mgr},

I am writing to formally request an early relieving from my role at ${company}. As you are aware, I submitted my resignation and am currently serving my notice period of ${noticeDays} days. 

I request you to kindly release me from my duties on ${earlyDateStr}, which is ${daysEarly} days ahead of my standard notice end date. 

${reasonPara}

${willingPara}

I will coordinate with the team to ensure that all documentation is updated and transition meetings are scheduled. I want to thank you and the company for the growth opportunities during my tenure here.

I hope you will consider my request favorably. Please let me know how we can proceed with this.

Regards,
${name}`;
    
    bodyDisplay.textContent = bodyText;
  }
  
  // Expose print helper to download/print email
  btnDownload.addEventListener('click', () => {
    const name = nameInput.value;
    const company = companyInput.value;
    const subject = subjectDisplay.textContent;
    const body = bodyDisplay.textContent;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Early Relieving Request — ${name}</title>
        <style>
          body { font-family: 'Inter', sans-serif; padding: 40px; color: #0F172A; line-height: 1.6; }
          .header { border-bottom: 2px solid #1A56DB; padding-bottom: 12px; margin-bottom: 24px; }
          .header h1 { margin: 0; font-size: 1.65rem; color: #1A56DB; }
          .header p { margin: 6px 0 0 0; font-size: 0.9rem; color: #64748B; }
          .subject { font-weight: bold; background-color: #F8FAFC; padding: 12px 18px; border-radius: 8px; border: 1px solid #E2E8F0; margin-bottom: 24px; font-size: 1.05rem; }
          .body { white-space: pre-wrap; font-size: 1.05rem; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>SwitchScore.com - Early Relieving Draft</h1>
          <p>Generated for ${name} on ${new Date().toLocaleDateString('en-IN')}</p>
        </div>
        <div class="subject">
          <strong>Subject:</strong> ${subject}
        </div>
        <div class="body">${body}</div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        <\/script>
      </body>
      </html>
    `);
    printWindow.document.close();
  });
  
  // Expose copy helper
  btnCopy.addEventListener('click', () => {
    const subject = subjectDisplay.textContent;
    const body = bodyDisplay.textContent;
    const fullText = `Subject: ${subject}\n\n${body}`;
    
    navigator.clipboard.writeText(fullText).then(() => {
      toast.classList.add('show');
      setTimeout(() => {
        toast.classList.remove('show');
      }, 3000);
    });
  });
  
  // Initial Generation
  generateEmailTemplate();
}

/* --- Document Offboarding Checklist --- */
function initChecklist() {
  const checkboxes = document.querySelectorAll('.checklist-box');
  const btnEmailChecklist = document.getElementById('btn-email-checklist');
  
  // Checkbox save state to localStorage (bonus premium UX detail)
  checkboxes.forEach((cb, index) => {
    const savedState = localStorage.getItem(`checklist-item-${index}`);
    if (savedState === 'checked') {
      cb.checked = true;
    }
    
    cb.addEventListener('change', () => {
      localStorage.setItem(`checklist-item-${index}`, cb.checked ? 'checked' : 'unchecked');
    });
  });
  
  btnEmailChecklist.addEventListener('click', () => {
    let subject = 'My Job Exit Checklist — SwitchScore';
    let body = 'Hi,\n\nHere is your offboarding and switch checklist progress from SwitchScore.com:\n\n';
    
    let currentCategory = '';
    document.querySelectorAll('.checklist-category').forEach(category => {
      const catTitle = category.querySelector('.category-title').textContent;
      body += `\n--- ${catTitle} ---\n`;
      
      category.querySelectorAll('.checklist-item').forEach(item => {
        const checkbox = item.querySelector('.checklist-box');
        const text = item.querySelector('.checklist-text').textContent;
        const status = checkbox.checked ? '[x] DONE: ' : '[ ] TODO: ';
        body += `${status}${text}\n`;
      });
    });
    
    body += '\n\nPlan your switch with confidence. Calculate notices and gratuity free on https://switchscore.com';
    
    const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;
  });
}
