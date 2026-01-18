/**
 * منصة التقويم والقياس
 * التحكم في صفحة إدخال الكفاءات
 */

const CompetencyInputController = {
    curricula: {},
    competencies: {},
    
    async init() {
        this.competencies = Storage.load('competencies', {});
        await this.loadCurricula();
        this.loadStudents();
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
                this.curricula[subject] = this.getDefaultCurriculum(subject);
            }
        }
    },
    
    getDefaultCurriculum(subject) {
        const defaults = {
            quran: {
                subject: 'القرآن الكريم',
                icon: '📚',
                color: '#1a5276',
                competencies: [
                    { id: 'memorization', title: 'الحفظ', items: ['حفظ السور المقررة', 'استظهار الآيات', 'ربط الآيات', 'المراجعة الذاتية'] },
                    { id: 'recitation', title: 'التلاوة والتجويد', items: ['صحة النطق', 'أحكام التجويد الأساسية', 'الوقف والابتداء', 'التنغيم والأداء'] },
                    { id: 'comprehension', title: 'الفهم والتفسير', items: ['معاني المفردات', 'المعنى الإجمالي', 'استنباط العبر', 'الربط بالواقع'] }
                ]
            },
            tawheed: {
                subject: 'التوحيد',
                icon: '🕌',
                color: '#27ae60',
                competencies: [
                    { id: 'faith-allah', title: 'الإيمان بالله', items: ['معرفة الله بأسمائه', 'معرفة الله بصفاته', 'توحيد الربوبية', 'توحيد الألوهية'] },
                    { id: 'faith-prophet', title: 'الإيمان بالرسول ﷺ', items: ['محبة النبي ﷺ', 'طاعة النبي ﷺ', 'اتباع سنته', 'الدفاع عنه ﷺ'] },
                    { id: 'pillars', title: 'أركان الإيمان', items: ['الإيمان بالملائكة', 'الإيمان بالكتب', 'الإيمان باليوم الآخر', 'الإيمان بالقدر'] }
                ]
            },
            hadith: {
                subject: 'الحديث',
                icon: '📖',
                color: '#8e44ad',
                competencies: [
                    { id: 'prophet-biography', title: 'سيرة النبي ﷺ', items: ['نسبه ومولده', 'طفولته وشبابه', 'بعثته ودعوته', 'هجرته وجهاده'] },
                    { id: 'hadith-memorization', title: 'حفظ الأحاديث', items: ['حفظ المتن', 'فهم المعنى', 'معرفة الراوي', 'العمل بالحديث'] },
                    { id: 'hadith-behavior', title: 'السلوك المستفاد', items: ['تطبيق الأخلاق', 'الآداب الإسلامية', 'المعاملات', 'العبادات'] }
                ]
            },
            fiqh: {
                subject: 'الفقه',
                icon: '⚖️',
                color: '#e67e22',
                competencies: [
                    { id: 'zakat', title: 'الزكاة', items: ['حكم الزكاة', 'شروط وجوبها', 'أنواعها', 'مصارفها'] },
                    { id: 'fasting', title: 'الصيام', items: ['حكم الصيام', 'أركانه', 'مبطلاته', 'آدابه'] },
                    { id: 'hajj-umrah', title: 'الحج والعمرة', items: ['حكم الحج', 'شروطه', 'أركانه', 'واجباته'] }
                ]
            }
        };
        return defaults[subject] || { subject: subject, icon: '📚', color: '#333', competencies: [] };
    },
    
    loadStudents() {
        const students = Storage.load('students', []);
        const select = document.getElementById('student-select');
        
        if (!select) return;
        
        select.innerHTML = '<option value="">-- اختر الطالب --</option>';
        
        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = student.name;
            select.appendChild(option);
        });
        
        if (students.length === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = '⚠️ لا يوجد طلاب - أضف طلاب من لوحة التحكم';
            option.disabled = true;
            select.appendChild(option);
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
        const saveBtn = document.getElementById('save-competencies-btn');
        const studentId = document.getElementById('student-select')?.value;
        const subjectKey = document.getElementById('subject-select')?.value;
        
        if (!container) return;
        
        if (!studentId || !subjectKey) {
            container.innerHTML = '<div class="no-selection-message"><p>يرجى اختيار الطالب والمادة لعرض الكفاءات</p></div>';
            if (saveBtn) saveBtn.disabled = true;
            return;
        }
        
        let curriculum = this.curricula[subjectKey];
        if (!curriculum) {
            curriculum = this.getDefaultCurriculum(subjectKey);
        }
        
        if (saveBtn) saveBtn.disabled = false;
        
        const studentComps = this.competencies[studentId]?.[subjectKey] || {};
        
        let html = `<h3 style="color: ${curriculum.color}; border-bottom: 2px solid ${curriculum.color}; padding-bottom: 10px;">${curriculum.icon} كفاءات ${curriculum.subject}</h3>`;
        
        curriculum.competencies.forEach(group => {
            html += `
                <div class="competency-group" style="background: #f9f9f9; padding: 20px; margin: 15px 0; border-radius: 10px; border-right: 4px solid ${curriculum.color};">
                    <h4 style="color: ${curriculum.color}; margin-bottom: 15px; font-size: 1.1rem;">${group.title}</h4>
                    <div class="competency-items" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
            `;
            
            group.items.forEach(item => {
                const key = `${group.id}_${item}`;
                const value = studentComps[key] || 0;
                html += `
                    <div class="competency-item" style="background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.05);">
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #333;">${item}</label>
                        <div style="display: flex; align-items: center; gap: 10px;">
                            <input type="range" 
                                   class="competency-input" 
                                   data-key="${key}"
                                   min="0" 
                                   max="100" 
                                   value="${value}"
                                   style="flex: 1; cursor: pointer;"
                                   oninput="this.nextElementSibling.textContent = this.value + '%'">
                            <span style="min-width: 45px; text-align: center; font-weight: bold; color: ${curriculum.color};">${value}%</span>
                        </div>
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
        
        const students = Storage.load('students', []);
        const student = students.find(s => s.id === studentId);
        const studentName = student ? student.name : 'الطالب';
        
        const curriculum = this.curricula[subjectKey] || this.getDefaultCurriculum(subjectKey);
        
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
        
        const curriculum = this.curricula[subjectKey] || this.getDefaultCurriculum(subjectKey);
        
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
                    <div class="progress-item" style="margin: 15px 0;">
                        <div class="progress-label" style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                            <span style="font-weight: 500;">${group.title}</span>
                            <span style="font-weight: bold;">${avg.toFixed(0)}%</span>
                        </div>
                        <div class="progress-bar" style="background: #e0e0e0; border-radius: 10px; height: 25px; overflow: hidden;">
                            <div class="progress-fill ${colorClass}" style="width: ${avg}%; height: 100%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold;"></div>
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
            if (input.nextElementSibling) {
                input.nextElementSibling.textContent = '0%';
            }
        });
        Utils.showNotification('تم إعادة تعيين النموذج', 'info');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    CompetencyInputController.init();
});
