/**
 * منصة التقويم والقياس
 * تصدير PDF
 */

const PDFExporter = {
    
    async exportStudentReport(studentId) {
        if (typeof jspdf === 'undefined') {
            Utils.showNotification('مكتبة PDF غير متوفرة', 'error');
            return;
        }
        
        const { jsPDF } = jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        doc.setFont('Tajawal', 'normal');
        doc.setR2L(true);
        
        const student = StudentManager.getStudentById(studentId);
        const report = GapReportGenerator.generateReport(studentId);
        
        if (!student || !report) {
            Utils.showNotification('لا توجد بيانات كافية للتصدير', 'error');
            return;
        }
        
        doc.setFontSize(18);
        doc.text('تقرير الفروق الفردية', 105, 20, { align: 'center' });
        
        doc.setFontSize(12);
        doc.text(`الطالب: ${student.name}`, 190, 40, { align: 'right' });
        doc.text(`الصف: ${student.gradeLevel}`, 190, 50, { align: 'right' });
        doc.text(`الفصل: ${student.classNumber}`, 190, 60, { align: 'right' });
        doc.text(`المعدل العام: ${report.overallAverage.toFixed(1)}%`, 190, 70, { align: 'right' });
        
        let yPos = 90;
        
        if (report.strengths.length > 0) {
            doc.setFontSize(14);
            doc.text('نقاط القوة:', 190, yPos, { align: 'right' });
            yPos += 10;
            
            doc.setFontSize(10);
            report.strengths.forEach(s => {
                doc.text(`• ${s.subject} - ${s.skill}: ${s.score}%`, 180, yPos, { align: 'right' });
                yPos += 7;
            });
        }
        
        yPos += 10;
        
        if (report.weaknesses.length > 0) {
            doc.setFontSize(14);
            doc.text('نقاط تحتاج تحسين:', 190, yPos, { align: 'right' });
            yPos += 10;
            
            doc.setFontSize(10);
            report.weaknesses.forEach(w => {
                doc.text(`• ${w.subject} - ${w.skill}: ${w.score}%`, 180, yPos, { align: 'right' });
                yPos += 7;
            });
        }
        
        yPos += 10;
        
        if (report.recommendations.length > 0) {
            doc.setFontSize(14);
            doc.text('التوصيات:', 190, yPos, { align: 'right' });
            yPos += 10;
            
            doc.setFontSize(10);
            report.recommendations.forEach(r => {
                doc.text(`• ${r.text}`, 180, yPos, { align: 'right' });
                yPos += 7;
            });
        }
        
        doc.save(`تقرير_${student.name}.pdf`);
        Utils.showNotification('تم تصدير التقرير بنجاح', 'success');
    },
    
    async exportClassReport() {
        if (typeof jspdf === 'undefined') {
            Utils.showNotification('مكتبة PDF غير متوفرة', 'error');
            return;
        }
        
        const { jsPDF } = jspdf;
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });
        
        doc.setR2L(true);
        
        doc.setFontSize(18);
        doc.text('تقرير الأداء العام للفصل', 105, 20, { align: 'center' });
        
        const distribution = SmartComparison.getClassDistribution();
        const subjectStats = SmartComparison.compareSubjects();
        
        let yPos = 40;
        
        doc.setFontSize(14);
        doc.text('توزيع المستويات:', 190, yPos, { align: 'right' });
        yPos += 10;
        
        doc.setFontSize(10);
        Object.entries(distribution).forEach(([level, count]) => {
            doc.text(`${level}: ${count} طالب`, 180, yPos, { align: 'right' });
            yPos += 7;
        });
        
        yPos += 15;
        
        doc.setFontSize(14);
        doc.text('إحصائيات المواد:', 190, yPos, { align: 'right' });
        yPos += 10;
        
        doc.setFontSize(10);
        Object.entries(subjectStats).forEach(([subject, stats]) => {
            doc.text(`${subject}: المتوسط ${stats.average.toFixed(1)}%`, 180, yPos, { align: 'right' });
            yPos += 7;
        });
        
        doc.save('تقرير_الفصل.pdf');
        Utils.showNotification('تم تصدير تقرير الفصل بنجاح', 'success');
    },
    
    async exportCertificate(studentId, type) {
        const student = StudentManager.getStudentById(studentId);
        if (!student) {
            Utils.showNotification('يرجى اختيار الطالب', 'error');
            return;
        }
        
        const certificateTypes = {
            'excellence': 'التفوق والتميز',
            'improvement': 'التحسن الملحوظ',
            'participation': 'المشاركة الفعالة'
        };
        
        const reason = certificateTypes[type] || 'التميز';
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <title>شهادة تقدير - ${student.name}</title>
                <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet">
                <style>
                    body { font-family: 'Tajawal', sans-serif; padding: 20px; }
                    .certificate {
                        width: 800px;
                        margin: 0 auto;
                        background: linear-gradient(to bottom, #fffdf5, #fff);
                        border: 8px double #D4AF37;
                        padding: 50px;
                        text-align: center;
                    }
                    h1 { color: #0A2E5C; }
                    .title { font-size: 2.5rem; color: #D4AF37; margin: 30px 0; }
                    .student-name { font-size: 2rem; color: #0A2E5C; border-bottom: 3px solid #D4AF37; display: inline-block; padding: 0 30px; }
                </style>
            </head>
            <body>
                <div class="certificate">
                    <h1>المملكة العربية السعودية</h1>
                    <h2>وزارة التعليم – إدارة تعليم جدة</h2>
                    <h2>مدرسة معن بن عدي الابتدائية</h2>
                    <div class="title">🏆 شهادة تقدير</div>
                    <p style="font-size: 1.4rem;">تشهد إدارة المدرسة بأن الطالب</p>
                    <p class="student-name">${student.name}</p>
                    <p style="font-size: 1.4rem; margin-top: 20px;">قد حقق ${reason}</p>
                    <p>للعام الدراسي ${new Date().getFullYear()}م</p>
                </div>
                <script>window.print();</script>
            </body>
            </html>
        `);
        
        Utils.showNotification('تم إنشاء الشهادة', 'success');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const gapReportBtn = document.getElementById('export-gap-report');
    if (gapReportBtn) {
        gapReportBtn.addEventListener('click', () => {
            const studentId = document.getElementById('certificate-student')?.value;
            if (studentId) {
                PDFExporter.exportStudentReport(studentId);
            } else {
                Utils.showNotification('يرجى اختيار الطالب', 'warning');
            }
        });
    }
    
    const performanceBtn = document.getElementById('export-performance-report');
    if (performanceBtn) {
        performanceBtn.addEventListener('click', () => PDFExporter.exportClassReport());
    }
    
    const certificateBtn = document.getElementById('generate-certificate');
    if (certificateBtn) {
        certificateBtn.addEventListener('click', () => {
            const studentId = document.getElementById('certificate-student')?.value;
            const type = document.getElementById('certificate-type')?.value;
            PDFExporter.exportCertificate(studentId, type);
        });
    }
});
