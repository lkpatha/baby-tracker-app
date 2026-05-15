class BabyTrackerApp {
    constructor() {
        this.profile = JSON.parse(localStorage.getItem('babyProfile')) || null;
        this.growthData = JSON.parse(localStorage.getItem('growthData')) || [];
        this.milestoneProgress = JSON.parse(localStorage.getItem('milestoneProgress')) || {};
        this.vaccineProgress = JSON.parse(localStorage.getItem('vaccineProgress')) || {};
        
        this.charts = { weight: null, height: null, hc: null };
        this.currentView = 'dashboard';
        
        this.init();
    }

    init() {
        try {
            this.setupNavigation();
            this.setupProfileForm();
            this.setupGrowthForm();
            
            this.renderMilestones();
            this.renderVaccinations();
            
            this.applyTheme();
            this.updateDashboard();
            this.initDatePickers();
            
            // Initial view
            this.navigateTo('dashboard');
        } catch (error) {
            console.error(error);
            alert("Error loading app: " + error.message + "\nLine: " + error.lineNumber);
        }
    }

    // --- Helpers ---
    initDatePickers() {
        if (typeof flatpickr === 'undefined') return;
        
        flatpickr('.date-picker', {
            altInput: true,
            altFormat: 'custom-date',
            dateFormat: 'Y-m-d', // Standard internal format that parses perfectly
            disableMobile: true,
            formatDate: (date, formatStr, locale) => {
                if (formatStr === 'custom-date') {
                    const day = date.getDate();
                    const s = ["th", "st", "nd", "rd"],
                          v = day % 100;
                    const suffix = day + (s[(v - 20) % 10] || s[v] || s[0]);
                    const monthNames = ["January", "February", "March", "April", "May", "June",
                                        "July", "August", "September", "October", "November", "December"];
                    return `${suffix} ${monthNames[date.getMonth()]} ${date.getFullYear()}`;
                }
                return flatpickr.formatDate(date, formatStr);
            }
        });
    }

    parseDate(dateStr) {
        if (!dateStr) return new Date();
        if (typeof dateStr === 'string' && dateStr.includes('-') && dateStr.length === 10) {
            const parts = dateStr.split('-');
            return new Date(parts[0], parts[1] - 1, parts[2]);
        }
        return new Date(dateStr);
    }

    formatDate(dateStr) {
        if (!dateStr) return '';
        const d = this.parseDate(dateStr);
        
        const day = d.getDate();
        const getOrdinalSuffix = (n) => {
            const s = ["th", "st", "nd", "rd"],
                  v = n % 100;
            return n + (s[(v - 20) % 10] || s[v] || s[0]);
        };
        
        const monthNames = ["January", "February", "March", "April", "May", "June",
                            "July", "August", "September", "October", "November", "December"];
        
        return `${getOrdinalSuffix(day)} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
    }

    getAgeString(dobDate, targetDate) {
        const d1 = this.parseDate(dobDate);
        const d2 = this.parseDate(targetDate);
        d1.setHours(0,0,0,0);
        d2.setHours(0,0,0,0);
        
        const ageDiffTime = d2 - d1;
        // User requested inclusive counting (adding 1 to the raw difference)
        let ageDiffDays = Math.round(ageDiffTime / (1000 * 60 * 60 * 24));
        
        if (ageDiffDays === 0) return 'At Birth';
        if (ageDiffDays < 0) return '';
        
        // Add 1 for inclusive counting of the birth date
        ageDiffDays += 1;
        
        let ageStr = ageDiffDays + ' days';
        if (ageDiffDays >= 30) {
            const months = Math.floor(ageDiffDays / 30.44);
            const remainDays = Math.floor(ageDiffDays % 30.44);
            if (months > 0) {
                ageStr = months + ' mo';
                if (remainDays > 0) ageStr += ` ${remainDays} d`;
            }
        }
        return ageStr;
    }

    // --- Navigation ---
    setupNavigation() {
        const links = document.querySelectorAll('.nav-links li');
        links.forEach(link => {
            link.addEventListener('click', (e) => {
                const target = e.currentTarget.dataset.target;
                this.navigateTo(target);
                
                // Close mobile menu if open
                if (window.innerWidth <= 768) {
                    document.querySelector('.sidebar').classList.remove('open');
                }
            });
        });

        document.getElementById('mobile-menu-btn').addEventListener('click', () => {
            document.querySelector('.sidebar').classList.toggle('open');
        });
    }

    navigateTo(viewId) {
        // Update nav active state
        document.querySelectorAll('.nav-links li').forEach(li => li.classList.remove('active'));
        const activeLink = document.querySelector(`.nav-links li[data-target="${viewId}"]`);
        if(activeLink) activeLink.classList.add('active');

        // Update views
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active-view'));
        document.getElementById(viewId).classList.add('active-view');
        
        // Update title
        const titles = {
            'dashboard': 'Dashboard',
            'profile': 'Baby Profile',
            'growth': 'Growth Tracker',
            'milestones': 'Milestones',
            'vaccinations': 'Vaccinations'
        };
        document.getElementById('page-title').textContent = titles[viewId];
        
        this.currentView = viewId;

        // View specific logic
        if (viewId === 'growth') this.renderCharts();
        if (viewId === 'profile' && this.profile) this.populateProfileForm();
        if (viewId === 'dashboard') this.updateDashboard();
    }

    // --- Profile ---
    setupProfileForm() {
        const form = document.getElementById('profile-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.profile = {
                name: document.getElementById('prof-name').value,
                mrno: document.getElementById('prof-mrno').value,
                dob: document.getElementById('prof-dob').value,
                birthWeight: document.getElementById('prof-birth-weight').value,
                gender: document.getElementById('prof-gender').value,
                length: document.getElementById('prof-length').value,
                motherName: document.getElementById('prof-mother-name').value,
                motherMrno: document.getElementById('prof-mother-mrno').value,
                fatherName: document.getElementById('prof-father-name').value,
                mobile: document.getElementById('prof-mobile').value
            };
            localStorage.setItem('babyProfile', JSON.stringify(this.profile));
            
            // Sync birth weight/length to growth data
            if (this.profile.dob && (this.profile.birthWeight || this.profile.length)) {
                let birthEntryIndex = this.growthData.findIndex(d => d.ageMonths === 0 || d.date === this.profile.dob);
                
                const bWeight = parseFloat(this.profile.birthWeight);
                const bLength = parseFloat(this.profile.length);

                if (birthEntryIndex >= 0) {
                    this.growthData[birthEntryIndex].weight = isNaN(bWeight) ? this.growthData[birthEntryIndex].weight : bWeight;
                    this.growthData[birthEntryIndex].height = isNaN(bLength) ? this.growthData[birthEntryIndex].height : bLength;
                    this.growthData[birthEntryIndex].date = this.profile.dob;
                } else {
                    this.growthData.push({
                        date: this.profile.dob,
                        weight: isNaN(bWeight) ? null : bWeight,
                        height: isNaN(bLength) ? null : bLength,
                        hc: null,
                        ageMonths: 0
                    });
                }
                
                this.growthData.sort((a, b) => this.parseDate(a.date) - this.parseDate(b.date));
                localStorage.setItem('growthData', JSON.stringify(this.growthData));
            }
            
            this.applyTheme();
            alert('Profile saved successfully!');
            this.navigateTo('dashboard');
        });
    }

    populateProfileForm() {
        document.getElementById('prof-name').value = this.profile.name || '';
        document.getElementById('prof-mrno').value = this.profile.mrno || '';
        
        const dobInput = document.getElementById('prof-dob');
        dobInput.value = this.profile.dob || '';
        if (dobInput._flatpickr) dobInput._flatpickr.setDate(this.profile.dob || '');

        document.getElementById('prof-birth-weight').value = this.profile.birthWeight || '';
        document.getElementById('prof-gender').value = this.profile.gender || 'FEMALE';
        document.getElementById('prof-length').value = this.profile.length || '';
        document.getElementById('prof-mother-name').value = this.profile.motherName || '';
        document.getElementById('prof-mother-mrno').value = this.profile.motherMrno || '';
        document.getElementById('prof-father-name').value = this.profile.fatherName || '';
        document.getElementById('prof-mobile').value = this.profile.mobile || '';
    }

    applyTheme() {
        if (this.profile && this.profile.gender === 'MALE') {
            document.body.classList.add('theme-boy');
        } else {
            document.body.classList.remove('theme-boy');
        }
    }

    // --- Growth ---
    setupGrowthForm() {
        // Set today as default
        const today = new Date();
        const offset = today.getTimezoneOffset() * 60000;
        const localISOTime = (new Date(today - offset)).toISOString().slice(0, 10);
        document.getElementById('measure-date').value = localISOTime;
        document.getElementById('growth-form').addEventListener('submit', (e) => {
            e.preventDefault();
            if (!this.profile || !this.profile.dob) {
                alert("Please complete the profile with Date of Birth first.");
                return;
            }

            const dateStr = document.getElementById('measure-date').value;
            const weight = parseFloat(document.getElementById('measure-weight').value);
            const height = parseFloat(document.getElementById('measure-height').value);
            const hc = parseFloat(document.getElementById('measure-hc').value);
            
            // Calculate age in months
            const dob = this.parseDate(this.profile.dob);
            const measureDate = this.parseDate(dateStr);
            const diffTime = Math.abs(measureDate - dob);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            const ageMonths = diffDays / 30.44; // Approx months

            this.growthData.push({
                date: dateStr,
                weight: isNaN(weight) ? null : weight,
                height: isNaN(height) ? null : height,
                hc: isNaN(hc) ? null : hc,
                ageMonths: ageMonths
            });

            this.growthData.sort((a, b) => this.parseDate(a.date) - this.parseDate(b.date));
            localStorage.setItem('growthData', JSON.stringify(this.growthData));
            
            document.getElementById('growth-form').reset();
            const md = document.getElementById('measure-date');
            if (md._flatpickr) {
                md._flatpickr.setDate(new Date());
            } else {
                md.valueAsDate = new Date();
            }
            this.renderCharts();
        });
    }

    renderCharts() {
        if (!this.profile) return;
        const gender = this.profile.gender.toLowerCase() === 'male' ? 'boys' : 'girls';
        const std = appData.growthStandards[gender];
        
        const myData = this.growthData.filter(d => d.ageMonths <= 60);

        this.createChart('weightChart', 'Weight (kg)', std.weight, myData.map(d => ({x: d.ageMonths, y: d.weight})).filter(d => d.y));
        this.createChart('heightChart', 'Height/Length (cm)', std.length, myData.map(d => ({x: d.ageMonths, y: d.height})).filter(d => d.y));
        this.createChart('hcChart', 'Head Circumference (cm)', std.hc, myData.map(d => ({x: d.ageMonths, y: d.hc})).filter(d => d.y));
    }

    createChart(canvasId, yLabel, stdData, babyData) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        if (this.charts[canvasId]) {
            this.charts[canvasId].destroy();
        }

        const commonOpts = { fill: false, tension: 0.4, pointRadius: 0 };
        
        this.charts[canvasId] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: stdData.labels, // Months
                datasets: [
                    { label: '97th', data: stdData.p97, borderColor: 'rgba(255, 99, 132, 0.5)', ...commonOpts },
                    { label: '50th', data: stdData.p50, borderColor: 'rgba(75, 192, 192, 0.5)', ...commonOpts },
                    { label: '3rd', data: stdData.p3, borderColor: 'rgba(255, 99, 132, 0.5)', ...commonOpts },
                    { 
                        label: 'Baby', 
                        data: babyData, 
                        borderColor: '#2D3748', 
                        backgroundColor: '#2D3748',
                        pointRadius: 4, 
                        tension: 0,
                        type: 'scatter'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { type: 'linear', title: { display: true, text: 'Age (Months)' } },
                    y: { title: { display: true, text: yLabel } }
                },
                plugins: { legend: { position: 'bottom' } }
            }
        });
    }

    // --- Milestones ---
    renderMilestones() {
        const select = document.getElementById('milestone-age-filter');
        select.innerHTML = '<option value="all">All Ages</option>';
        appData.milestones.forEach((m, idx) => {
            select.innerHTML += `<option value="${idx}">${m.age}</option>`;
        });

        select.addEventListener('change', () => this.displayMilestones(select.value));
        this.displayMilestones('all');
    }

    displayMilestones(filterIdx) {
        const container = document.getElementById('milestones-container');
        container.innerHTML = '';

        appData.milestones.forEach((m, idx) => {
            if (filterIdx !== 'all' && parseInt(filterIdx) !== idx) return;

            const card = document.createElement('div');
            card.className = 'form-card glassmorphism';
            card.style.marginBottom = '2rem';
            
            let html = `<h2>${m.age}</h2>`;
            
            for (const [category, items] of Object.entries(m.categories)) {
                html += `<div class="milestone-category">
                            <h3>${category}</h3>`;
                items.forEach((item, i) => {
                    const id = `m_${idx}_${category}_${i}`;
                    const checked = this.milestoneProgress[id] ? 'checked' : '';
                    html += `
                        <div class="milestone-item">
                            <input type="checkbox" id="${id}" ${checked} onchange="app.toggleMilestone('${id}')">
                            <label for="${id}">${item}</label>
                        </div>`;
                });
                html += `</div>`;
            }
            card.innerHTML = html;
            container.appendChild(card);
        });
    }

    toggleMilestone(id) {
        this.milestoneProgress[id] = document.getElementById(id).checked;
        localStorage.setItem('milestoneProgress', JSON.stringify(this.milestoneProgress));
        this.updateDashboard();
    }

    // --- Vaccinations ---
    renderVaccinations() {
        const timeline = document.getElementById('vaccine-timeline');
        timeline.innerHTML = '';

        appData.vaccinations.forEach((v, idx) => {
            const item = document.createElement('div');
            item.className = 'timeline-item';
            
            let dueDateHtml = '';
            if (v.daysOffset !== null && this.profile && this.profile.dob) {
                const dob = this.parseDate(this.profile.dob);
                const dueDate = new Date(dob);
                dueDate.setDate(dueDate.getDate() + v.daysOffset);
                dueDateHtml = `<span style="font-size: 0.9rem; color: var(--text-muted); font-weight: normal; margin-left: 10px;">(Expected: ${this.formatDate(dueDate)})</span>`;
            } else if (v.daysOffset !== null && (!this.profile || !this.profile.dob)) {
                dueDateHtml = `<span style="font-size: 0.9rem; color: var(--warning); font-weight: normal; margin-left: 10px;">(Set DOB to see expected date)</span>`;
            }
            
            let html = `
                <div class="timeline-dot"></div>
                <div class="timeline-content glassmorphism">
                    <div class="timeline-age">${v.age} ${dueDateHtml}</div>
                    <ul class="vaccine-list">
            `;
            
            v.vaccines.forEach((vac, i) => {
                const id = `v_${idx}_${i}`;
                const prog = this.vaccineProgress[id] || { given: false, date: '' };
                const checkClass = prog.given ? 'btn-check given' : 'btn-check';
                
                let givenAgeStr = '';
                if (prog.given && prog.date && this.profile && this.profile.dob) {
                    let rawAge = this.getAgeString(this.profile.dob, prog.date);
                    if (rawAge !== 'At Birth') rawAge = `Age: ${rawAge}`;
                    givenAgeStr = ` <span style="color:var(--text-muted); font-size:0.8rem; margin-left: 5px;">(${rawAge})</span>`;
                }
                
                html += `
                    <li class="vaccine-item">
                        <div class="vaccine-info">
                            <span class="vaccine-name">${vac}</span>
                            ${prog.given ? `<span class="vaccine-date">Given on: ${this.formatDate(prog.date)}${givenAgeStr}</span>` : ''}
                        </div>
                        <div class="vaccine-actions">
                            <input type="text" id="date_${id}" class="date-picker" placeholder="Select Date" value="${prog.date}" ${prog.given ? 'disabled' : ''}>
                            ${!prog.given ? `<button class="btn-check" onclick="app.clearDateInput('${id}')" title="Clear Date"><i data-lucide="x" style="width: 20px; height: 20px;"></i></button>` : ''}
                            <button class="${checkClass}" onclick="app.toggleVaccine('${id}')" title="Mark as Given">
                                <i data-lucide="check-circle-2"></i>
                            </button>
                        </div>
                    </li>
                `;
            });
            
            html += `</ul></div>`;
            item.innerHTML = html;
            timeline.appendChild(item);
        });
        
        lucide.createIcons();
        this.initDatePickers();
    }

    clearDateInput(id) {
        const dateInput = document.getElementById(`date_${id}`);
        if (dateInput && dateInput._flatpickr) {
            dateInput._flatpickr.clear();
        }
    }

    toggleVaccine(id) {
        const dateInput = document.getElementById(`date_${id}`);
        const currentProg = this.vaccineProgress[id] || { given: false };
        
        if (!currentProg.given) {
            if (!dateInput.value) {
                alert("Please select a date given");
                return;
            }
            this.vaccineProgress[id] = { given: true, date: dateInput.value };
        } else {
            this.vaccineProgress[id] = { given: false, date: '' };
        }
        
        localStorage.setItem('vaccineProgress', JSON.stringify(this.vaccineProgress));
        this.renderVaccinations();
        this.updateDashboard();
    }

    // --- Dashboard ---
    updateDashboard() {
        if (this.profile) {
            document.getElementById('dash-name').textContent = this.profile.name || 'Baby';
            if (this.profile.dob) {
                let rawAge = this.getAgeString(this.profile.dob, new Date());
                document.getElementById('dash-age').textContent = `Age: ${rawAge}`;
            }
            
            let parentsStr = [];
            if (this.profile.motherName) parentsStr.push(`Mother: ${this.profile.motherName}`);
            if (this.profile.fatherName) parentsStr.push(`Father: ${this.profile.fatherName}`);
            const dashParents = document.getElementById('dash-parents');
            if (dashParents) {
                dashParents.textContent = parentsStr.join(' | ');
            }
        }

        const measurementsEl = document.getElementById('dash-measurements-list');
        if (measurementsEl) {
            if (this.growthData.length > 0) {
                let mHtml = `<ul style="max-height: 150px; overflow-y: auto; padding-right: 5px; list-style: none; padding-left: 0; margin-top: 0; border-top: none;">`;
                
                // Show all measurements from newest to oldest
                const reversedData = [...this.growthData].reverse();
                reversedData.forEach((d, i) => {
                    if (d.weight || d.height || d.hc) {
                        const dateObj = this.parseDate(d.date);
                        
                        let daysDiffHtml = '';
                        if (this.profile && this.profile.dob) {
                            let ageStr = this.getAgeString(this.profile.dob, d.date);
                            if (ageStr) {
                                if (ageStr !== 'At Birth') ageStr = `(Age: ${ageStr})`;
                                else ageStr = `(${ageStr})`;
                                daysDiffHtml = ` <span style="color: var(--text-muted); font-size: 0.8rem; font-weight: normal;">${ageStr}</span>`;
                            }
                        }

                        let details = [];
                        if (d.weight) {
                            let wDiffHtml = '';
                            if (i < reversedData.length - 1 && reversedData[i+1].weight) {
                                const wDiff = (d.weight - reversedData[i+1].weight).toFixed(2);
                                if (wDiff != 0) {
                                    const color = wDiff > 0 ? 'var(--success)' : '#e53e3e';
                                    const sign = wDiff > 0 ? '+' : '';
                                    wDiffHtml = ` <span style="color: ${color}; font-size: 0.8rem;">(${sign}${wDiff} kg)</span>`;
                                }
                            }
                            details.push(`<b>${d.weight} kg</b>${wDiffHtml}`);
                        }
                        if (d.height) details.push(`${d.height} cm`);
                        if (d.hc) details.push(`${d.hc} cm HC`);
                        
                        mHtml += `<li style="margin-bottom: 8px; border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: 8px;">
                            <span style="color: var(--text-main); font-size: 0.85rem; display: block; margin-bottom: 2px;">${this.formatDate(dateObj)}${daysDiffHtml}</span>
                            <span style="color: var(--primary); font-size: 1.1rem;">${details.join(' <span style="color:var(--text-muted);font-size:0.9rem;">|</span> ')}</span>
                        </li>`;
                    }
                });
                mHtml += `</ul>`;
                measurementsEl.innerHTML = mHtml;
                measurementsEl.style.borderTop = "none";
                measurementsEl.style.marginTop = "0";
            } else {
                measurementsEl.innerHTML = "<p style='color: var(--text-main); font-weight: bold;'>No data recorded</p>";
            }
        }

        // Next Milestone naive logic
        let nextM = "All completed!";
        let mDetailsHtml = "";
        for(let idx=0; idx < appData.milestones.length; idx++) {
            const mData = appData.milestones[idx];
            let allGiven = true;
            let incompleteItems = [];
            for (const [category, items] of Object.entries(mData.categories)) {
                items.forEach((item, i) => {
                    if (!this.milestoneProgress[`m_${idx}_${category}_${i}`]) {
                        allGiven = false;
                        incompleteItems.push(`<strong>${category}</strong>: ${item}`);
                    }
                });
            }
            if (!allGiven) {
                nextM = `Next: ${mData.age} milestone`;
                mDetailsHtml = `<ul>${incompleteItems.slice(0, 3).map(i => `<li>${i}</li>`).join('')}`;
                if (incompleteItems.length > 3) mDetailsHtml += `<li><small>+ ${incompleteItems.length - 3} more items...</small></li>`;
                mDetailsHtml += `</ul>`;
                break;
            }
        }
        document.getElementById('dash-milestone-progress').textContent = nextM;
        const mDetailsEl = document.getElementById('dash-milestone-details');
        if (mDetailsEl) mDetailsEl.innerHTML = mDetailsHtml;

        // Next vaccine naive logic
        let nextV = "Up to date!";
        let vDetailsHtml = "";
        for(let idx=0; idx < appData.vaccinations.length; idx++) {
            const vData = appData.vaccinations[idx];
            let allGiven = true;
            let incompleteVaccines = [];
            for(let i=0; i < vData.vaccines.length; i++) {
                if (!this.vaccineProgress[`v_${idx}_${i}`]?.given) {
                    allGiven = false;
                    incompleteVaccines.push(vData.vaccines[i]);
                }
            }
            if (!allGiven) {
                let dueDateStr = '';
                if (vData.daysOffset !== null && this.profile && this.profile.dob) {
                    const dueDate = this.parseDate(this.profile.dob);
                    dueDate.setDate(dueDate.getDate() + vData.daysOffset);
                    dueDateStr = ` (Due: ${this.formatDate(dueDate)})`;
                }
                nextV = `${vData.age}${dueDateStr}`;
                vDetailsHtml = `<ul>${incompleteVaccines.map(v => `<li>${v}</li>`).join('')}</ul>`;
                break;
            }
        }
        document.getElementById('dash-next-vaccine').textContent = nextV;
        const vDetailsEl = document.getElementById('dash-vaccine-details');
        if (vDetailsEl) vDetailsEl.innerHTML = vDetailsHtml;
    }
}

// Init App
const app = new BabyTrackerApp();
