/**
 * منصة التقويم والقياس
 * إدارة الطلاب
 */

const StudentManager = {
    students: [],
    
    init() {
        this.students = Storage.load('students', []);
        this.bindEvents();
        this.updateUI();
        this.updateStats();
    },
    
    bindEvents() {
        const addBtn = document.getElementById('add-student-btn');
        if (addBtn) {
            addBtn.addEventListener('click', () => this.addSingleStudent());
        }
        
        const bulkBtn = document.getElementById('add-bulk-btn');
        if (bulkBtn) {
            bulkBtn.addEventListener('click', () => this.addBulkStudents());
        }
        
        const fileInput = document.getElementById('file-input');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        }
        
        const clearBtn = document.getElementById('clear-all-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearAllStudents());
        }
    },
    
    addSingleStudent() {
        const nameInput = document.getElementById('student-name');
        const name = nameInput?.value.trim();
        
        if (!name) {
            Utils.showNotification('يرجى إدخال اسم الطالب', 'error');
            return;
        }
        
        const student = {
            id: Utils.generateId(),
            name: name,
            gradeLevel: document.getElementById('grade-level')?.value || '1',
            classNumber: document.getElementById('class-number')?.value || '1',
            addedDate: Utils.getCurrentDate()
        };
        
        this.students.push(student);
        this.save();
        this.updateUI();
        this.updateStats();
        
        nameInput.value = '';
        Utils.showNotification(`تمت إضافة الطالب: ${name}`, 'success');
    },
    
    addBulkStudents() {
        const textarea = document.getElementById('bulk-students');
        const text = textarea?.value.trim();
        
        if (!text) {
            Utils.showNotification('يرجى إدخال أسماء الطلاب', 'error');
            return;
        }
        
        const names = text.split('\n').map(n => n.trim()).filter(n => n);
        let addedCount = 0;
        
        names.forEach(name => {
            if (name) {
                this.students.push({
                    id: Utils.generateId(),
                    name: name,
                    gradeLevel: document.getElementById('grade-level')?.value || '1',
                    classNumber: document.getElementById('class-number')?.value || '1',
                    addedDate: Utils.getCurrentDate()
                });
                addedCount++;
            }
        });
        
        this.save();
        this.updateUI();
        this.updateStats();
        
        textarea.value = '';
        Utils.showNotification(`تم إضافة ${addedCount} طالب بنجاح`, 'success');
    },
    
    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        
        if (file.name.endsWith('.csv')) {
            reader.onload = (e) => {
                const lines = e.target.result.split('\n');
                let addedCount = 0;
                
                lines.slice(1).forEach(line => {
                    const parts = line.split(',');
                    const name = parts[0]?.trim().replace(/"/g, '');
                    
                    if (name) {
                        this.students.push({
                            id: Utils.generateId(),
                            name: name,
                            gradeLevel: document.getElementById('grade-level')?.value || '1',
                            classNumber: document.getElementById('class-number')?.value || '1',
                            addedDate: Utils.getCurrentDate()
                        });
                        addedCount++;
                    }
                });
                
                this.save();
                this.updateUI();
                this.updateStats();
                Utils.showNotification(`تم استيراد ${addedCount} طالب`, 'success');
            };
            reader.readAsText(file);
        } else {
            Utils.showNotification('يرجى رفع ملف CSV', 'warning');
        }
    },
    
    deleteStudent(id) {
        if (confirm('هل أنت متأكد من حذف هذا الطالب؟')) {
            this.students = this.students.filter(s => s.id !== id);
            this.save();
            this.updateUI();
            this.updateStats();
            Utils.showNotification('تم حذف الطالب', 'success');
        }
    },
    
    clearAllStudents() {
        if (confirm('هل أنت متأكد من حذف جميع الطلاب؟')) {
            this.students = [];
            Storage.remove('grades');
            Storage.remove('competencies');
            this.save();
            this.updateUI();
            this.updateStats();
            Utils.showNotification('تم حذف جميع الطلاب', 'success');
        }
    },
    
    save() {
        Storage.save('students', this.students);
    },
    
    updateUI() {
        const tbody = document.querySelector('#students-table tbody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        this.students.forEach((student, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${student.name}</td>
                <td>الصف ${student.gradeLevel}</td>
                <td>الفصل ${student.classNumber}</td>
                <td>${student.addedDate}</td>
                <td>
                    <button class="btn danger" onclick="StudentManager.deleteStudent('${student.id}')">
                        🗑️ حذف
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        this.updateStudentSelects();
    },
    
    updateStudentSelects() {
        document.querySelectorAll('#student-select, #certificate-student').forEach(select => {
            if (!select) return;
            
            const currentValue = select.value;
            select.innerHTML = '<option value="">-- اختر الطالب --</option>';
            
            this.students.forEach(student => {
                const option = document.createElement('option');
                option.value = student.id;
                option.textContent = student.name;
                select.appendChild(option);
            });
            
            if (currentValue) select.value = currentValue;
        });
    },
    
    updateStats() {
        const studentsCount = document.getElementById('students-count');
        if (studentsCount) {
            studentsCount.textContent = this.students.length;
        }
        
        const grades = Storage.load('grades', {});
        const evaluatedCount = document.getElementById('evaluated-count');
        if (evaluatedCount) {
            evaluatedCount.textContent = Object.keys(grades).length;
        }
    },
    
    getStudentById(id) {
        return this.students.find(s => s.id === id);
    },
    
    getStudentName(id) {
        const student = this.getStudentById(id);
        return student ? student.name : '';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    StudentManager.init();
});
