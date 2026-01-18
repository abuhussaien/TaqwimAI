/**
 * منصة التقويم والقياس
 * تصدير Excel
 */

const ExcelExporter = {
    
    exportStudentsData() {
        const students = StudentManager.students;
        const grades = Storage.load('grades', {});
        
        if (students.length === 0) {
            Utils.showNotification('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        const data = students.map(student => {
            const row = {
                'اسم الطالب': student.name,
                'الصف': student.gradeLevel,
                'الفصل': student.classNumber,
                'تاريخ الإضافة': student.addedDate
            };
            
            const studentGrades = grades[student.id] || {};
            Object.entries(studentGrades).forEach(([subject, skills]) => {
                Object.entries(skills).forEach(([skill, score]) => {
                    row[`${subject} - ${skill}`] = score;
                });
            });
            
            const allScores = [];
            Object.values(studentGrades).forEach(skills => {
                allScores.push(...Object.values(skills));
            });
            
            row['المعدل العام'] = allScores.length > 0 
                ? Utils.calculateAverage(allScores).toFixed(1) 
                : '-';
            
            return row;
        });
        
        if (typeof XLSX !== 'undefined') {
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'بيانات الطلاب');
            XLSX.writeFile(wb, 'تقرير_الدرجات.xlsx');
            Utils.showNotification('تم تصدير البيانات بنجاح', 'success');
        } else {
            Utils.exportToCSV(data, 'تقرير_الدرجات.csv');
            Utils.showNotification('تم تصدير البيانات كـ CSV', 'success');
        }
    },
    
    exportCompetenciesData() {
        const students = StudentManager.students;
        const competencies = Storage.load('competencies', {});
        
        if (students.length === 0) {
            Utils.showNotification('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        const data = [];
        
        students.forEach(student => {
            const studentComps = competencies[student.id] || {};
            
            Object.entries(studentComps).forEach(([subject, comps]) => {
                Object.entries(comps).forEach(([compKey, score]) => {
                    data.push({
                        'اسم الطالب': student.name,
                        'المادة': subject,
                        'الكفاءة': compKey.replace('_', ' - '),
                        'الدرجة': score
                    });
                });
            });
        });
        
        if (data.length === 0) {
            Utils.showNotification('لا توجد بيانات كفاءات للتصدير', 'warning');
            return;
        }
        
        if (typeof XLSX !== 'undefined') {
            const ws = XLSX.utils.json_to_sheet(data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'الكفاءات');
            XLSX.writeFile(wb, 'تقرير_الكفاءات.xlsx');
            Utils.showNotification('تم تصدير الكفاءات بنجاح', 'success');
        } else {
            Utils.exportToCSV(data, 'تقرير_الكفاءات.csv');
            Utils.showNotification('تم تصدير الكفاءات كـ CSV', 'success');
        }
    },
    
    exportFullReport() {
        const students = StudentManager.students;
        const grades = Storage.load('grades', {});
        const competencies = Storage.load('competencies', {});
        
        if (students.length === 0) {
            Utils.showNotification('لا توجد بيانات للتصدير', 'warning');
            return;
        }
        
        if (typeof XLSX === 'undefined') {
            Utils.showNotification('مكتبة Excel غير متوفرة', 'error');
            return;
        }
        
        const wb = XLSX.utils.book_new();
        
        const studentsData = students.map(s => ({
            'اسم الطالب': s.name,
            'الصف': s.gradeLevel,
            'الفصل': s.classNumber,
            'تاريخ الإضافة': s.addedDate
        }));
        const ws1 = XLSX.utils.json_to_sheet(studentsData);
        XLSX.utils.book_append_sheet(wb, ws1, 'الطلاب');
        
        const gradesData = [];
        students.forEach(student => {
            const studentGrades = grades[student.id] || {};
            Object.entries(studentGrades).forEach(([subject, skills]) => {
                Object.entries(skills).forEach(([skill, score]) => {
                    gradesData.push({
                        'اسم الطالب': student.name,
                        'المادة': subject,
                        'المهارة': skill,
                        'الدرجة': score
                    });
                });
            });
        });
        if (gradesData.length > 0) {
            const ws2 = XLSX.utils.json_to_sheet(gradesData);
            XLSX.utils.book_append_sheet(wb, ws2, 'الدرجات');
        }
        
        const compsData = [];
        students.forEach(student => {
            const studentComps = competencies[student.id] || {};
            Object.entries(studentComps).forEach(([subject, comps]) => {
                Object.entries(comps).forEach(([compKey, score]) => {
                    compsData.push({
                        'اسم الطالب': student.name,
                        'المادة': subject,
                        'الكفاءة': compKey,
                        'الدرجة': score
                    });
                });
            });
        });
        if (compsData.length > 0) {
            const ws3 = XLSX.utils.json_to_sheet(compsData);
            XLSX.utils.book_append_sheet(wb, ws3, 'الكفاءات');
        }
        
        const distribution = SmartComparison.getClassDistribution();
        const statsData = Object.entries(distribution).map(([level, count]) => ({
            'المستوى': level,
            'العدد': count
        }));
        const ws4 = XLSX.utils.json_to_sheet(statsData);
        XLSX.utils.book_append_sheet(wb, ws4, 'الإحصائيات');
        
        XLSX.writeFile(wb, 'التقرير_الشامل.xlsx');
        Utils.showNotification('تم تصدير التقرير الشامل بنجاح', 'success');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const excelBtn = document.getElementById('export-excel');
    if (excelBtn) {
        excelBtn.addEventListener('click', () => ExcelExporter.exportStudentsData());
    }
    
    const csvBtn = document.getElementById('export-csv');
    if (csvBtn) {
        csvBtn.addEventListener('click', () => {
            const students = StudentManager.students;
            const grades = Storage.load('grades', {});
            
            if (students.length === 0) {
                Utils.showNotification('لا توجد بيانات للتصدير', 'warning');
                return;
            }
            
            const data = students.map(student => {
                const allScores = [];
                const studentGrades = grades[student.id] || {};
                Object.values(studentGrades).forEach(skills => {
                    allScores.push(...Object.values(skills));
                });
                
                return {
                    'اسم الطالب': student.name,
                    'الصف': student.gradeLevel,
                    'الفصل': student.classNumber,
                    'المعدل': allScores.length > 0 ? Utils.calculateAverage(allScores).toFixed(1) : '-'
                };
            });
            
            Utils.exportToCSV(data, 'تقرير_الدرجات.csv');
        });
    }
});
