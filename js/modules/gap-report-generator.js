/**
 * منصة التقويم والقياس
 * توليد تقارير الفروق الفردية
 */

const GapReportGenerator = {
    
    generateReport(studentId) {
        const student = StudentManager.getStudentById(studentId);
        if (!student) return null;
        
        const grades = Storage.load('grades', {})[studentId] || {};
        const competencies = Storage.load('competencies', {})[studentId] || {};
        
        const report = {
            student: student,
            subjects: {},
            strengths: [],
            weaknesses: [],
            recommendations: [],
            overallAverage: 0
        };
        
        let allScores = [];
        
        Object.entries(grades).forEach(([subject, skills]) => {
            const scores = Object.values(skills);
            if (scores.length > 0) {
                const avg = Utils.calculateAverage(scores);
                allScores.push(...scores);
                
                report.subjects[subject] = {
                    average: avg,
                    skills: skills,
                    classification: Utils.classifyStudent(avg)
                };
                
                Object.entries(skills).forEach(([skill, score]) => {
                    if (score >= 85) {
                        report.strengths.push({
                            subject: subject,
                            skill: skill,
                            score: score
                        });
                    } else if (score < 60) {
                        report.weaknesses.push({
                            subject: subject,
                            skill: skill,
                            score: score
                        });
                    }
                });
            }
        });
        
        if (allScores.length > 0) {
            report.overallAverage = Utils.calculateAverage(allScores);
        }
        
        report.recommendations = this.generateRecommendations(report);
        
        return report;
    },
    
    generateRecommendations(report) {
        const recommendations = [];
        
        if (report.weaknesses.length > 0) {
            const weakSubjects = [...new Set(report.weaknesses.map(w => w.subject))];
            weakSubjects.forEach(subject => {
                recommendations.push({
                    priority: 'high',
                    text: `يحتاج الطالب إلى دعم إضافي في مادة ${subject}`,
                    type: 'remedial'
                });
            });
        }
        
        if (report.strengths.length > 0) {
            recommendations.push({
                priority: 'medium',
                text: 'يُنصح بتكليف الطالب بأنشطة إثرائية للاستفادة من مواطن قوته',
                type: 'enrichment'
            });
        }
        
        if (report.overallAverage < 60) {
            recommendations.push({
                priority: 'high',
                text: 'يُنصح بإعداد خطة علاجية شاملة والتواصل مع ولي الأمر',
                type: 'intervention'
            });
        } else if (report.overallAverage >= 90) {
            recommendations.push({
                priority: 'low',
                text: 'طالب متفوق - يُنصح بتكريمه وإشراكه في الأنشطة القيادية',
                type: 'recognition'
            });
        }
        
        return recommendations;
    },
    
    renderReport(report) {
        if (!report) return '<p>لا توجد بيانات كافية لإنشاء التقرير</p>';
        
        let html = `
            <div class="gap-report">
                <div class="student-info">
                    <h4>بيانات الطالب</h4>
                    <p><strong>الاسم:</strong> ${report.student.name}</p>
                    <p><strong>الصف:</strong> ${report.student.gradeLevel}</p>
                    <p><strong>الفصل:</strong> ${report.student.classNumber}</p>
                    <p><strong>المعدل العام:</strong> ${report.overallAverage.toFixed(1)}%</p>
                </div>
        `;
        
        if (Object.keys(report.subjects).length > 0) {
            html += '<div class="subjects-progress"><h4>نسب الإتقان حسب المادة</h4>';
            Object.entries(report.subjects).forEach(([subject, data]) => {
                const colorClass = Utils.getProgressColor(data.average);
                html += `
                    <div class="progress-item">
                        <div class="progress-label">
                            <span>${subject}</span>
                            <span>${data.average.toFixed(0)}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill ${colorClass}" style="width: ${data.average}%"></div>
                        </div>
                    </div>
                `;
            });
            html += '</div>';
        }
        
        if (report.strengths.length > 0) {
            html += '<div class="strengths success-card"><h4>✅ نقاط القوة</h4><ul>';
            report.strengths.forEach(s => {
                html += `<li>${s.subject} - ${s.skill}: ${s.score}%</li>`;
            });
            html += '</ul></div>';
        }
        
        if (report.weaknesses.length > 0) {
            html += '<div class="weaknesses warning-card"><h4>⚠️ نقاط تحتاج تحسين</h4><ul>';
            report.weaknesses.forEach(w => {
                html += `<li>${w.subject} - ${w.skill}: ${w.score}%</li>`;
            });
            html += '</ul></div>';
        }
        
        if (report.recommendations.length > 0) {
            html += '<div class="recommendations info-box"><h4>💡 التوصيات</h4><ul>';
            report.recommendations.forEach(r => {
                const icon = r.priority === 'high' ? '🔴' : (r.priority === 'medium' ? '🟡' : '🟢');
                html += `<li>${icon} ${r.text}</li>`;
            });
            html += '</ul></div>';
        }
        
        html += '</div>';
        return html;
    },
    
    exportToPDF(studentId) {
        const report = this.generateReport(studentId);
        if (!report) {
            Utils.showNotification('لا توجد بيانات كافية للتصدير', 'error');
            return;
        }
        
        Utils.showNotification('جاري إعداد التقرير...', 'info');
    }
};
