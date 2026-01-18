/**
 * منصة التقويم والقياس
 * مساعد المعلم الذكي
 */

const TeacherAssistant = {
    
    generateAlerts() {
        const alerts = [];
        const grades = Storage.load('grades', {});
        const students = StudentManager.students;
        
        const evaluatedCount = Object.keys(grades).length;
        const totalStudents = students.length;
        
        if (totalStudents > 0 && evaluatedCount < totalStudents) {
            const remaining = totalStudents - evaluatedCount;
            alerts.push({
                type: 'warning',
                icon: '⚠️',
                message: `يوجد ${remaining} طالب لم يتم تقييمهم بعد`,
                priority: 'medium'
            });
        }
        
        const needSupport = SmartComparison.getStudentsNeedingSupport();
        if (needSupport.length > 0) {
            alerts.push({
                type: 'danger',
                icon: '🔴',
                message: `يوجد ${needSupport.length} طالب يحتاج إلى دعم إضافي`,
                priority: 'high'
            });
        }
        
        const topPerformers = SmartComparison.getTopPerformers(3);
        const excellent = topPerformers.filter(p => p.average >= 90);
        if (excellent.length > 0) {
            alerts.push({
                type: 'success',
                icon: '⭐',
                message: `يوجد ${excellent.length} طالب متفوق يستحق التكريم`,
                priority: 'low'
            });
        }
        
        return alerts.sort((a, b) => {
            const priorities = { high: 0, medium: 1, low: 2 };
            return priorities[a.priority] - priorities[b.priority];
        });
    },
    
    generateRecommendations() {
        const recommendations = [];
        const subjectComparison = SmartComparison.compareSubjects();
        
        const subjects = Object.entries(subjectComparison);
        if (subjects.length > 0) {
            const weakest = subjects.reduce((min, curr) => 
                curr[1].average < min[1].average ? curr : min
            );
            
            if (weakest[1].average < 70) {
                recommendations.push({
                    priority: 'high',
                    icon: '🔴',
                    text: `مادة ${weakest[0]} تحتاج اهتماماً خاصاً (المتوسط: ${weakest[1].average.toFixed(1)}%)`,
                    action: 'remedial'
                });
            }
        }
        
        const needSupport = SmartComparison.getStudentsNeedingSupport();
        if (needSupport.length >= 3) {
            recommendations.push({
                priority: 'high',
                icon: '📋',
                text: `يُنصح بإعداد خطة علاجية جماعية للطلاب الذين يحتاجون دعم (${needSupport.length} طالب)`,
                action: 'group_intervention'
            });
        }
        
        const students = StudentManager.students;
        const grades = Storage.load('grades', {});
        const completion = Object.keys(grades).length / students.length * 100;
        
        if (completion < 100 && students.length > 0) {
            recommendations.push({
                priority: 'medium',
                icon: '📝',
                text: `أكمل تقييم الطلاب المتبقين (نسبة الإنجاز: ${completion.toFixed(0)}%)`,
                action: 'complete_evaluation'
            });
        }
        
        const topPerformers = SmartComparison.getTopPerformers(5);
        const excellent = topPerformers.filter(p => p.average >= 90);
        if (excellent.length > 0) {
            recommendations.push({
                priority: 'low',
                icon: '🏆',
                text: `يمكنك تكريم ${excellent.length} طالب متفوق لتحفيز بقية الطلاب`,
                action: 'recognition'
            });
        }
        
        return recommendations;
    },
    
    getWeakSkills() {
        const grades = Storage.load('grades', {});
        const skillScores = {};
        
        Object.values(grades).forEach(studentGrades => {
            Object.entries(studentGrades).forEach(([subject, skills]) => {
                Object.entries(skills).forEach(([skill, score]) => {
                    const key = `${subject} - ${skill}`;
                    if (!skillScores[key]) {
                        skillScores[key] = [];
                    }
                    skillScores[key].push(score);
                });
            });
        });
        
        const weakSkills = [];
        Object.entries(skillScores).forEach(([skill, scores]) => {
            const avg = Utils.calculateAverage(scores);
            if (avg < 60) {
                weakSkills.push({
                    skill: skill,
                    average: avg,
                    count: scores.length
                });
            }
        });
        
        return weakSkills.sort((a, b) => a.average - b.average);
    },
    
    getStrongSkills() {
        const grades = Storage.load('grades', {});
        const skillScores = {};
        
        Object.values(grades).forEach(studentGrades => {
            Object.entries(studentGrades).forEach(([subject, skills]) => {
                Object.entries(skills).forEach(([skill, score]) => {
                    const key = `${subject} - ${skill}`;
                    if (!skillScores[key]) {
                        skillScores[key] = [];
                    }
                    skillScores[key].push(score);
                });
            });
        });
        
        const strongSkills = [];
        Object.entries(skillScores).forEach(([skill, scores]) => {
            const avg = Utils.calculateAverage(scores);
            if (avg >= 85) {
                strongSkills.push({
                    skill: skill,
                    average: avg,
                    count: scores.length
                });
            }
        });
        
        return strongSkills.sort((a, b) => b.average - a.average);
    },
    
    getEncouragementMessages() {
        const messages = [
            'أحسنت! استمر على هذا التميز!',
            'عمل رائع! أنت قدوة لزملائك!',
            'ما شاء الله! تفوق ملحوظ!',
            'بارك الله فيك! أداء متميز!',
            'نجاح باهر! واصل التقدم!'
        ];
        
        const topPerformers = SmartComparison.getTopPerformers(5);
        
        return topPerformers
            .filter(p => p.average >= 85)
            .map((student, index) => ({
                studentName: student.name,
                message: messages[index % messages.length],
                average: student.average
            }));
    },
    
    renderAlerts(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const alerts = this.generateAlerts();
        
        if (alerts.length === 0) {
            container.innerHTML = '<div class="success-card"><p>✅ لا توجد تنبيهات حالياً</p></div>';
            return;
        }
        
        let html = '';
        alerts.forEach(alert => {
            const cardClass = alert.type === 'danger' ? 'danger-card' : 
                             (alert.type === 'warning' ? 'warning-card' : 'success-card');
            html += `
                <div class="${cardClass}">
                    <p>${alert.icon} ${alert.message}</p>
                </div>
            `;
        });
        
        container.innerHTML = html;
    },
    
    renderRecommendations(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const recommendations = this.generateRecommendations();
        
        if (recommendations.length === 0) {
            container.innerHTML = '<div class="info-box"><p>لا توجد توصيات حالياً</p></div>';
            return;
        }
        
        let html = '';
        recommendations.forEach(rec => {
            const bgColor = rec.priority === 'high' ? '#ffebee' : 
                           (rec.priority === 'medium' ? '#fff3e0' : '#e8f5e9');
            html += `
                <div style="background: ${bgColor}; padding: 15px; border-radius: 10px; margin: 10px 0;">
                    <p>${rec.icon} ${rec.text}</p>
                </div>
            `;
        });
        
        container.innerHTML = html;
    }
};
