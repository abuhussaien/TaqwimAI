/**
 * منصة التقويم والقياس
 * مشاركة واتساب
 */

const WhatsAppShare = {
    
    shareStudentReport(studentId) {
        const student = StudentManager.getStudentById(studentId);
        if (!student) {
            Utils.showNotification('يرجى اختيار الطالب', 'warning');
            return;
        }
        
        const report = GapReportGenerator.generateReport(studentId);
        if (!report) {
            Utils.showNotification('لا توجد بيانات كافية', 'warning');
            return;
        }
        
        let message = `📊 تقرير أداء الطالب\n`;
        message += `━━━━━━━━━━━━━━━\n`;
        message += `👤 الاسم: ${student.name}\n`;
        message += `📚 الصف: ${student.gradeLevel}\n`;
        message += `🏫 الفصل: ${student.classNumber}\n`;
        message += `📈 المعدل العام: ${report.overallAverage.toFixed(1)}%\n\n`;
        
        if (report.strengths.length > 0) {
            message += `✅ نقاط القوة:\n`;
            report.strengths.slice(0, 3).forEach(s => {
                message += `  • ${s.subject}: ${s.skill} (${s.score}%)\n`;
            });
            message += `\n`;
        }
        
        if (report.weaknesses.length > 0) {
            message += `⚠️ نقاط تحتاج تحسين:\n`;
            report.weaknesses.slice(0, 3).forEach(w => {
                message += `  • ${w.subject}: ${w.skill} (${w.score}%)\n`;
            });
            message += `\n`;
        }
        
        message += `━━━━━━━━━━━━━━━\n`;
        message += `📌 مدرسة معن بن عدي الابتدائية\n`;
        message += `📅 ${Utils.getCurrentDate()}`;
        
        const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
        
        Utils.showNotification('جاري فتح واتساب...', 'info');
    },
    
    shareClassSummary() {
        const students = StudentManager.students;
        const distribution = SmartComparison.getClassDistribution();
        
        if (students.length === 0) {
            Utils.showNotification('لا توجد بيانات للمشاركة', 'warning');
            return;
        }
        
        let message = `📊 ملخص أداء الفصل\n`;
        message += `━━━━━━━━━━━━━━━\n`;
        message += `👥 عدد الطلاب: ${students.length}\n\n`;
        
        message += `📈 توزيع المستويات:\n`;
        Object.entries(distribution).forEach(([level, count]) => {
            const icon = level === 'متفوق' ? '⭐' : 
                        (level === 'جيد جداً' ? '✅' : 
                        (level === 'جيد' ? '📊' : '⚠️'));
            message += `  ${icon} ${level}: ${count} طالب\n`;
        });
        
        const topPerformers = SmartComparison.getTopPerformers(3);
        if (topPerformers.length > 0) {
            message += `\n🏆 أفضل الطلاب:\n`;
            topPerformers.forEach((p, i) => {
                message += `  ${i + 1}. ${p.name} (${p.average.toFixed(1)}%)\n`;
            });
        }
        
        message += `\n━━━━━━━━━━━━━━━\n`;
        message += `📌 مدرسة معن بن عدي الابتدائية\n`;
        message += `📅 ${Utils.getCurrentDate()}`;
        
        const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
        
        Utils.showNotification('جاري فتح واتساب...', 'info');
    },
    
    shareLink() {
        const url = window.location.href;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(url).then(() => {
                Utils.showNotification('تم نسخ الرابط', 'success');
            }).catch(() => {
                Utils.showNotification('فشل نسخ الرابط', 'error');
            });
        } else {
            const input = document.createElement('input');
            input.value = url;
            document.body.appendChild(input);
            input.select();
            document.execCommand('copy');
            document.body.removeChild(input);
            Utils.showNotification('تم نسخ الرابط', 'success');
        }
    },
    
    shareViaEmail() {
        const students = StudentManager.students;
        const distribution = SmartComparison.getClassDistribution();
        
        let subject = 'تقرير أداء الفصل - مدرسة معن بن عدي الابتدائية';
        
        let body = `السلام عليكم ورحمة الله وبركاته\n\n`;
        body += `نرفق لكم ملخص أداء الفصل:\n\n`;
        body += `عدد الطلاب: ${students.length}\n\n`;
        body += `توزيع المستويات:\n`;
        Object.entries(distribution).forEach(([level, count]) => {
            body += `- ${level}: ${count} طالب\n`;
        });
        body += `\n\nمع تحيات\nمدرسة معن بن عدي الابتدائية`;
        
        const mailtoUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        window.location.href = mailtoUrl;
        
        Utils.showNotification('جاري فتح البريد الإلكتروني...', 'info');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const whatsappBtn = document.getElementById('share-whatsapp');
    if (whatsappBtn) {
        whatsappBtn.addEventListener('click', () => WhatsAppShare.shareClassSummary());
    }
    
    const emailBtn = document.getElementById('share-email');
    if (emailBtn) {
        emailBtn.addEventListener('click', () => WhatsAppShare.shareViaEmail());
    }
    
    const linkBtn = document.getElementById('copy-link');
    if (linkBtn) {
        linkBtn.addEventListener('click', () => WhatsAppShare.shareLink());
    }
});
