/**
 * منصة التقويم والقياس
 * التحكم في صفحة التحليلات
 */

const AnalysisController = {
    charts: {},
    
    init() {
        this.initTabs();
        this.loadData();
        this.renderDescriptiveAnalysis();
    },
    
    initTabs() {
        const tabsContainer = document.getElementById('analysis-tabs');
        if (!tabsContainer) return;
        
        tabsContainer.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabId = e.target.dataset.tab;
                this.switchTab(tabId);
            });
        });
    },
    
    switchTab(tabId) {
        document.querySelectorAll('#analysis-tabs .tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabId);
        });
        
        document.querySelectorAll('main .tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabId);
        });
        
        switch(tabId) {
            case 'descriptive':
                this.renderDescriptiveAnalysis();
                break;
            case 'diagnostic':
                this.renderDiagnosticAnalysis();
                break;
            case 'predictive':
                this.renderPredictiveAnalysis();
                break;
            case 'comparative':
                this.renderComparativeAnalysis();
                break;
            case 'competency':
                this.renderCompetencyAnalysis();
                break;
            case 'feedback':
                this.renderFeedback();
                break;
            case 'kpis':
                this.renderKPIs();
                break;
        }
    },
    
    loadData() {
        this.students = Storage.load('students', []);
        this.grades = Storage.load('grades', {});
        this.competencies = Storage.load('competencies', {});
    },
    
    getAllScores() {
        const allScores = [];
        Object.values(this.competencies).forEach(studentComps => {
            Object.values(studentComps).forEach(subjectComps => {
                Object.values(subjectComps).forEach(score => {
                    if (typeof score === 'number') {
                        allScores.push(score);
                    }
                });
            });
        });
        return allScores;
    },
    
    getStudentAverages() {
        const averages = [];
        this.students.forEach(student => {
            const studentComps = this.competencies[student.id];
            if (studentComps) {
                const scores = [];
                Object.values(studentComps).forEach(subjectComps => {
                    Object.values(subjectComps).forEach(score => {
                        if (typeof score === 'number') {
                            scores.push(score);
                        }
                    });
                });
                if (scores.length > 0) {
                    averages.push({
                        id: student.id,
                        name: student.name,
                        average: Utils.calculateAverage(scores),
                        scores: scores
                    });
                }
            }
        });
        return averages;
    },
    
    renderDescriptiveAnalysis() {
        const allScores = this.getAllScores();
        
        if (allScores.length === 0) {
            document.getElementById('desc-mean').textContent = '0';
            document.getElementById('desc-median').textContent = '0';
            document.getElementById('desc-std').textContent = '0';
            document.getElementById('desc-range').textContent = '0/0';
            return;
        }
        
        const mean = Utils.calculateAverage(allScores);
        const median = Utils.calculateMedian(allScores);
        const std = Utils.calculateStandardDeviation(allScores);
        const min = Math.min(...allScores);
        const max = Math.max(...allScores);
        
        document.getElementById('desc-mean').textContent = mean.toFixed(1);
        document.getElementById('desc-median').textContent = median.toFixed(1);
        document.getElementById('desc-std').textContent = std.toFixed(1);
        document.getElementById('desc-range').textContent = `${max}/${min}`;
        
        this.renderLevelsChart();
    },
    
    renderLevelsChart() {
        const canvas = document.getElementById('levels-chart');
        if (!canvas) return;
        
        const averages = this.getStudentAverages();
        const distribution = {
            'متفوق (90+)': 0,
            'جيد جداً (75-89)': 0,
            'جيد (60-74)': 0,
            'يحتاج دعم (<60)': 0
        };
        
        averages.forEach(s => {
            if (s.average >= 90) distribution['متفوق (90+)']++;
            else if (s.average >= 75) distribution['جيد جداً (75-89)']++;
            else if (s.average >= 60) distribution['جيد (60-74)']++;
            else distribution['يحتاج دعم (<60)']++;
        });
        
        if (this.charts.levels) {
            this.charts.levels.destroy();
        }
        
        this.charts.levels = new Chart(canvas, {
            type: 'doughnut',
            data: {
                labels: Object.keys(distribution),
                datasets: [{
                    data: Object.values(distribution),
                    backgroundColor: ['#27ae60', '#3498db', '#f39c12', '#e74c3c']
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        rtl: true
                    },
                    title: {
                        display: true,
                        text: 'توزيع مستويات الطلاب'
                    }
                }
            }
        });
    },
    
    renderDiagnosticAnalysis() {
        const weakSkillsContainer = document.getElementById('weak-skills');
        const strongSkillsContainer = document.getElementById('strong-skills');
        
        if (!weakSkillsContainer || !strongSkillsContainer) return;
        
        const skillStats = {};
        
        Object.values(this.competencies).forEach(studentComps => {
            Object.entries(studentComps).forEach(([subject, comps]) => {
                Object.entries(comps).forEach(([skill, score]) => {
                    const key = `${subject} - ${skill.replace('_', ': ')}`;
                    if (!skillStats[key]) {
                        skillStats[key] = [];
                    }
                    skillStats[key].push(score);
                });
            });
        });
        
        const skillAverages = Object.entries(skillStats).map(([skill, scores]) => ({
            skill: skill,
            average: Utils.calculateAverage(scores),
            count: scores.length
        }));
        
        const weakSkills = skillAverages.filter(s => s.average < 60).sort((a, b) => a.average - b.average);
        const strongSkills = skillAverages.filter(s => s.average >= 80).sort((a, b) => b.average - a.average);
        
        if (weakSkills.length === 0) {
            weakSkillsContainer.innerHTML = '<div class="success-card"><p>✅ لا توجد مهارات ضعيفة</p></div>';
        } else {
            weakSkillsContainer.innerHTML = weakSkills.slice(0, 5).map(s => `
                <div class="warning-card">
                    <p><strong>${s.skill}</strong></p>
                    <p>المتوسط: ${s.average.toFixed(1)}%</p>
                </div>
            `).join('');
        }
        
        if (strongSkills.length === 0) {
            strongSkillsContainer.innerHTML = '<div class="info-box"><p>📊 لا توجد بيانات كافية</p></div>';
        } else {
            strongSkillsContainer.innerHTML = strongSkills.slice(0, 5).map(s => `
                <div class="success-card">
                    <p><strong>${s.skill}</strong></p>
                    <p>المتوسط: ${s.average.toFixed(1)}%</p>
                </div>
            `).join('');
        }
    },
    
    renderPredictiveAnalysis() {
        const tbody = document.querySelector('#predictions-table tbody');
        const alertsContainer = document.getElementById('at-risk-alerts');
        
        if (!tbody) return;
        
        const averages = this.getStudentAverages();
        
        if (averages.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align: center;">لا توجد بيانات</td></tr>';
            if (alertsContainer) alertsContainer.innerHTML = '';
            return;
        }
        
        const atRisk = [];
        
        tbody.innerHTML = averages.map(student => {
            const prediction = student.average * 0.9 + 10;
            let riskLevel = 'منخفض';
            let riskClass = 'success-card';
            let riskIcon = '🟢';
            
            if (student.average < 50) {
                riskLevel = 'مرتفع';
                riskClass = 'danger-card';
                riskIcon = '🔴';
                atRisk.push(student);
            } else if (student.average < 65) {
                riskLevel = 'متوسط';
                riskClass = 'warning-card';
                riskIcon = '🟡';
            }
            
            return `
                <tr>
                    <td>${student.name}</td>
                    <td>${student.average.toFixed(1)}%</td>
                    <td>${prediction.toFixed(1)}%</td>
                    <td><span class="${riskClass}" style="padding: 5px 10px; border-radius: 5px;">${riskIcon} ${riskLevel}</span></td>
                </tr>
            `;
        }).join('');
        
        if (alertsContainer) {
            if (atRisk.length > 0) {
                alertsContainer.innerHTML = `
                    <div class="danger-card" style="margin-top: 20px;">
                        <h4>⚠️ تنبيه: طلاب معرضون للخطر</h4>
                        <ul>
                            ${atRisk.map(s => `<li>${s.name} - المعدل: ${s.average.toFixed(1)}%</li>`).join('')}
                        </ul>
                        <p>يُنصح بإعداد خطة علاجية عاجلة لهؤلاء الطلاب</p>
                    </div>
                `;
            } else {
                alertsContainer.innerHTML = '<div class="success-card"><p>✅ لا يوجد طلاب في خطر أكاديمي</p></div>';
            }
        }
    },
    
    renderComparativeAnalysis() {
        const canvas = document.getElementById('subjects-comparison-chart');
        const insightsContainer = document.getElementById('comparison-insights');
        
        if (!canvas) return;
        
        const subjectStats = {};
        
        Object.values(this.competencies).forEach(studentComps => {
            Object.entries(studentComps).forEach(([subject, comps]) => {
                if (!subjectStats[subject]) {
                    subjectStats[subject] = [];
                }
                Object.values(comps).forEach(score => {
                    subjectStats[subject].push(score);
                });
            });
        });
        
        const subjectNames = {
            'quran': 'القرآن الكريم',
            'tawheed': 'التوحيد',
            'hadith': 'الحديث',
            'fiqh': 'الفقه'
        };
        
        const labels = [];
        const data = [];
        
        Object.entries(subjectStats).forEach(([subject, scores]) => {
            labels.push(subjectNames[subject] || subject);
            data.push(Utils.calculateAverage(scores));
        });
        
        if (this.charts.comparison) {
            this.charts.comparison.destroy();
        }
        
        if (labels.length > 0) {
            this.charts.comparison = new Chart(canvas, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'متوسط الدرجات',
                        data: data,
                        backgroundColor: ['#1a5276', '#27ae60', '#8e44ad', '#e67e22']
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100
                        }
                    },
                    plugins: {
                        legend: {
                            display: false
                        },
                        title: {
                            display: true,
                            text: 'مقارنة المواد'
                        }
                    }
                }
            });
            
            if (insightsContainer && data.length > 0) {
                const maxIndex = data.indexOf(Math.max(...data));
                const minIndex = data.indexOf(Math.min(...data));
                
                insightsContainer.innerHTML = `
                    <div class="info-box">
                        <p>📊 <strong>أفضل مادة:</strong> ${labels[maxIndex]} (${data[maxIndex].toFixed(1)}%)</p>
                        <p>📉 <strong>مادة تحتاج اهتمام:</strong> ${labels[minIndex]} (${data[minIndex].toFixed(1)}%)</p>
                    </div>
                `;
            }
        } else {
            canvas.parentElement.innerHTML = '<div class="info-box"><p>📊 لا توجد بيانات للمقارنة</p></div>';
        }
    },
    
    renderCompetencyAnalysis() {
        const container = document.getElementById('competency-analysis');
        if (!container) return;
        
        const averages = this.getStudentAverages();
        
        if (averages.length === 0) {
            container.innerHTML = '<div class="info-box"><p>📊 لا توجد بيانات كفاءات للتحليل</p></div>';
            return;
        }
        
        const distribution = {
            'متقن': averages.filter(s => s.average >= 80).length,
            'متمكن': averages.filter(s => s.average >= 60 && s.average < 80).length,
            'يحتاج تطوير': averages.filter(s => s.average < 60).length
        };
        
        container.innerHTML = `
            <div class="stats-grid">
                <div class="stat-card" style="background: linear-gradient(135deg, #27ae60, #2ecc71);">
                    <span class="stat-number">${distribution['متقن']}</span>
                    <span class="stat-label">متقن (80%+)</span>
                </div>
                <div class="stat-card" style="background: linear-gradient(135deg, #f39c12, #e67e22);">
                    <span class="stat-number">${distribution['متمكن']}</span>
                    <span class="stat-label">متمكن (60-79%)</span>
                </div>
                <div class="stat-card" style="background: linear-gradient(135deg, #e74c3c, #c0392b);">
                    <span class="stat-number">${distribution['يحتاج تطوير']}</span>
                    <span class="stat-label">يحتاج تطوير (<60%)</span>
                </div>
            </div>
            
            <div class="table-container" style="margin-top: 20px;">
                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>الطالب</th>
                            <th>المعدل</th>
                            <th>المستوى</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${averages.sort((a, b) => b.average - a.average).map((s, i) => {
                            const level = s.average >= 80 ? 'متقن' : (s.average >= 60 ? 'متمكن' : 'يحتاج تطوير');
                            const color = s.average >= 80 ? '#27ae60' : (s.average >= 60 ? '#f39c12' : '#e74c3c');
                            return `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td>${s.name}</td>
                                    <td>${s.average.toFixed(1)}%</td>
                                    <td style="color: ${color}; font-weight: bold;">${level}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        `;
    },
    
    renderFeedback() {
        const teacherNotesContainer = document.getElementById('teacher-notes');
        const encouragementContainer = document.getElementById('encouragement-messages');
        
        if (!teacherNotesContainer || !encouragementContainer) return;
        
        const averages = this.getStudentAverages();
        const weakStudents = averages.filter(s => s.average < 60);
        const excellentStudents = averages.filter(s => s.average >= 90);
        
        if (weakStudents.length === 0) {
            teacherNotesContainer.innerHTML = '<div class="success-card"><p>✅ جميع الطلاب في مستوى جيد</p></div>';
        } else {
            teacherNotesContainer.innerHTML = `
                <div class="warning-card">
                    <h4>🎯 توصيات للطلاب الذين يحتاجون دعم (${weakStudents.length} طالب)</h4>
                    <ul>
                        <li>إعداد خطة علاجية فردية لكل طالب</li>
                        <li>التواصل مع أولياء الأمور</li>
                        <li>توفير دروس تقوية إضافية</li>
                        <li>استخدام أساليب تعليمية متنوعة</li>
                        <li>تكثيف المتابعة اليومية</li>
                    </ul>
                </div>
                <div class="info-box">
                    <h4>📋 قائمة الطلاب:</h4>
                    <ul>
                        ${weakStudents.map(s => `<li>${s.name} (${s.average.toFixed(1)}%)</li>`).join('')}
                    </ul>
                </div>
            `;
        }
        
        const messages = [
            'ما شاء الله! أداء متميز يستحق التقدير 🌟',
            'أحسنت! استمر على هذا التفوق الرائع 🏆',
            'بارك الله فيك! أنت قدوة لزملائك ⭐',
            'تهانينا! نتائج مبهرة تعكس جهدك المتواصل 🎉',
            'ممتاز! نفخر بإنجازاتك المتميزة 👏'
        ];
        
        if (excellentStudents.length === 0) {
            encouragementContainer.innerHTML = '<div class="info-box"><p>📊 لا يوجد طلاب متفوقون حالياً (90%+)</p></div>';
        } else {
            encouragementContainer.innerHTML = excellentStudents.map((s, i) => `
                <div class="success-card">
                    <p><strong>🌟 ${s.name}</strong> (${s.average.toFixed(1)}%)</p>
                    <p style="color: #27ae60;">${messages[i % messages.length]}</p>
                </div>
            `).join('');
        }
    },
    
    renderKPIs() {
        const averages = this.getStudentAverages();
        const allScores = this.getAllScores();
        
        const masteryRate = allScores.length > 0 
            ? (allScores.filter(s => s >= 80).length / allScores.length * 100)
            : 0;
        
        const completionRate = this.students.length > 0
            ? (Object.keys(this.competencies).length / this.students.length * 100)
            : 0;
        
        const excellentCount = averages.filter(s => s.average >= 90).length;
        
        document.getElementById('mastery-rate').textContent = masteryRate.toFixed(0) + '%';
        document.getElementById('completion-rate').textContent = completionRate.toFixed(0) + '%';
        document.getElementById('excellent-students').textContent = excellentCount;
        
        this.renderKPIChart();
    },
    
    renderKPIChart() {
        const canvas = document.getElementById('kpi-chart');
        if (!canvas) return;
        
        const averages = this.getStudentAverages();
        
        if (this.charts.kpi) {
            this.charts.kpi.destroy();
        }
        
        if (averages.length > 0) {
            this.charts.kpi = new Chart(canvas, {
                type: 'line',
                data: {
                    labels: averages.map(s => s.name),
                    datasets: [{
                        label: 'معدل الطالب',
                        data: averages.map(s => s.average),
                        borderColor: '#0A2E5C',
                        backgroundColor: 'rgba(10, 46, 92, 0.1)',
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            max: 100
                        }
                    },
                    plugins: {
                        legend: {
                            display: true
                        },
                        title: {
                            display: true,
                            text: 'توزيع معدلات الطلاب'
                        }
                    }
                }
            });
        } else {
            canvas.parentElement.innerHTML = '<div class="info-box"><p>📊 لا توجد بيانات لعرض الرسم البياني</p></div>';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    AnalysisController.init();
});
