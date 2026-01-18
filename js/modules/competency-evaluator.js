/**
 * منصة التقويم والقياس
 * تقييم الكفاءات
 */

const CompetencyEvaluator = {
    curricula: {},
    competencies: {},
    
    async init() {
        this.competencies = Storage.load('competencies', {});
        await this.loadCurricula();
        this.bindEvents();
    },
    
    async loadCurricula() {
        const subjects = ['quran', 'tawheed', 'hadith', 'fiqh'];
        
        for (const subject of subjects) {
            try {
                const response = await fetch(`data/curriculum/${subject}.json`);
                if (response.ok) {
                    this.curricula[subject] = await response.json();
                }
            } catch (e) {
                console.error(`Error loading ${subject} curriculum:`, e);
            }
        }
    },
    
    bindEvents() {
        const subjectSelect = document.getElementById('subject-select');
        if (subjectSelect) {
            subjectSelect.addEventListener('change', () => this.renderCompetencies());
        }
        
        const studentSelect = document.getElementById('student-select');
        if (studentSelect) {
            studentSelect.addEventListener('change', () => this.renderCompetencies());
        }
        
        const saveBtn = document.getElementById('save-competencies-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveCompetencies());
        }
        
        const resetBtn = document.getElementById('reset-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetForm());
        }
    },
    
    renderCompetencies() {
        const container = document.getElementById('competencies-container');
        const studentId = document.getElementById('student-select')?.value;
        const subjectKey = document.getElementById('subject-select')?.value;
        
        if (!container || !studentId || !subjectKey) {
            container.innerHTML = '<div class="no-selection-message"><p>يرجى اختيار الطالب والمادة لعرض الكفاءات</p></div>';
            document.getElementById('save-competencies-btn').disabled = true;
            return;
        }
        
        const curriculum = this.curricula[subjectKey];
        if (!curriculum) {
            container.innerHTML = '<div class="no-selection-message"><p>لم يتم تحميل بيانات المادة</p></div>';
            return;
        }
        
        document.getElementById('save-competencies-btn').disabled = false;
        
        const studentComps = this.competencies[studentId]?.[subjectKey] || {};
        
        let html = `<h3>${curriculum.icon} كفاءات ${curriculum.subject}</h3>`;
        
        curriculum.competencies.forEach(group => {
            html += `
                <div class="competency-group" style="background: #f9f9f9; padding: 15px; margin: 12px 0; border-radius: 8px; border-right: 4px solid ${curriculum.color};">
                    <h4 style="color: ${curriculum.color}; margin-bottom: 15px;">${group.title}</h4>
                    <div class="competency-items" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px;">
            `;
            
            group.items.forEach(item => {
                const key = `${group.id}_${item}`;
                const value = studentComps[key] || 0;
                html += `
                    <div class="competency-item">
                        <label style="display: block; margin-bottom: 5px; font-size: 0.9rem;">${item}</label>
                        <input type="number" 
                               class="competency-input" 
                               data-key="${key}"
                               min="0" 
                               max="100" 
                               value="${value}"
                               style="width: 100%; padding: 8px; border: 2px solid #e0e0e0; border-radius: 8px;">
                    </div>
                `;
            });
            
            html += '</div></div>';
        });
        
        container.innerHTML = html;
        this.updateProgressBars(studentId, subjectKey);
    },
    
    saveCompetencies() {
        const studentId = document.getElementById('student-select')?.value;
        const subjectKey = document.getElementById('subject-select')?.value;
        
        if (!studentId || !subjectKey) {
            Utils.showNotification('يرجى اختيار الطالب والمادة', 'error');
            return;
        }
        
        if (!this.competencies[studentId]) {
            this.competencies[studentId] = {};
        }
        
        if (!this.competencies[studentId][subjectKey]) {
            this.competencies[studentId][subjectKey] = {};
        }
        
        document.querySelectorAll('.competency-input').forEach(input => {
            const key = input.dataset.key;
            const value = parseInt(input.value) || 0;
            this.competencies[studentId][subjectKey][key] = value;
        });
        
        Storage.save('competencies', this.competencies);
        
        const studentName = StudentManager.getStudentName(studentId);
        const curriculum = this.curricula[subjectKey];
        
        Utils.showNotification(`تم حفظ كفاءات ${curriculum.subject} للطالب ${studentName}`, 'success');
        
        this.updateProgressBars(studentId, subjectKey);
    },
    
    updateProgressBars(studentId, subjectKey) {
        const progressContainer = document.getElementById('progress-container');
        const progressBars = document.getElementById('progress-bars');
        
        if (!progressContainer || !progressBars) return;
        
        const studentComps = this.competencies[studentId]?.[subjectKey];
        if (!studentComps || Object.keys(studentComps).length === 0) {
            progressContainer.style.display = 'none';
            return;
        }
        
        const curriculum = this.curricula[subjectKey];
        if (!curriculum) return;
        
        let html = '';
        
        curriculum.competencies.forEach(group => {
            const groupScores = [];
            group.items.forEach(item => {
                const key = `${group.id}_${item}`;
                if (studentComps[key] !== undefined) {
                    groupScores.push(studentComps[key]);
                }
            });
            
            if (groupScores.length > 0) {
                const avg = Utils.calculateAverage(groupScores);
                const colorClass = Utils.getProgressColor(avg);
                
                html += `
                    <div class="progress-item">
                        <div class="progress-label">
                            <span>${group.title}</span>
                            <span>${avg.toFixed(0)}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${colorClass}" style="width: ${avg}%"></div>
                        </div>
                    </div>
                `;
            }
        });
        
        progressBars.innerHTML = html;
        progressContainer.style.display = html ? 'block' : 'none';
    },
    
    resetForm() {
        document.querySelectorAll('.competency-input').forEach(input => {
            input.value = 0;
        });
        Utils.showNotification('تم إعادة تعيين النموذج', 'info');
    },
    
    getStudentCompetencies(studentId) {
        return this.competencies[studentId] || {};
    },
    
    getAllCompetencies() {
        return this.competencies;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    CompetencyEvaluator.init();
});
