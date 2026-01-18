/**
 * منصة التقويم والقياس
 * المقارنة الذكية
 */

const SmartComparison = {
    
    compareStudents(studentIds) {
        const grades = Storage.load('grades', {});
        const results = [];
        
        studentIds.forEach(id => {
            const student = StudentManager.getStudentById(id);
            const studentGrades = grades[id] || {};
            
            if (student) {
                const allScores = [];
                const subjectAverages = {};
                
                Object.entries(studentGrades).forEach(([subject, skills]) => {
                    const scores = Object.values(skills);
                    if (scores.length > 0) {
                        const avg = Utils.calculateAverage(scores);
                        subjectAverages[subject] = avg;
                        allScores.push(...scores);
                    }
                });
                
                results.push({
                    id: id,
                    name: student.name,
                    overallAverage: allScores.length > 0 ? Utils.calculateAverage(allScores) : 0,
                    subjectAverages: subjectAverages,
                    classification: Utils.classifyStudent(
                        allScores.length > 0 ? Utils.calculateAverage(allScores) : 0
                    )
                });
            }
        });
        
        return results.sort((a, b) => b.overallAverage - a.overallAverage);
    },
    
    compareSubjects() {
        const grades = Storage.load('grades', {});
        const subjectScores = {};
        
        Object.values(grades).forEach(studentGrades => {
            Object.entries(studentGrades).forEach(([subject, skills]) => {
                if (!subjectScores[subject]) {
                    subjectScores[subject] = [];
                }
                subjectScores[subject].push(...Object.values(skills));
            });
        });
        
        const results = {};
        Object.entries(subjectScores).forEach(([subject, scores]) => {
            if (scores.length > 0) {
                results[subject] = {
                    average: Utils.calculateAverage(scores),
                    median: Utils.calculateMedian(scores),
                    std: Utils.calculateStandardDeviation(scores),
                    min: Math.min(...scores),
                    max: Math.max(...scores),
                    count: scores.length
                };
            }
        });
        
        return results;
    },
    
    getClassDistribution() {
        const grades = Storage.load('grades', {});
        const distribution = {
            'متفوق': 0,
            'جيد جداً': 0,
            'جيد': 0,
            'يحتاج دعم': 0
        };
        
        Object.entries(grades).forEach(([studentId, studentGrades]) => {
            const allScores = [];
            Object.values(studentGrades).forEach(skills => {
                allScores.push(...Object.values(skills));
            });
            
            if (allScores.length > 0) {
                const avg = Utils.calculateAverage(allScores);
                const classification = Utils.classifyStudent(avg);
                distribution[classification.level]++;
            }
        });
        
        return distribution;
    },
    
    getTopPerformers(limit = 5) {
        const students = StudentManager.students;
        const grades = Storage.load('grades', {});
        const performers = [];
        
        students.forEach(student => {
            const studentGrades = grades[student.id];
            if (studentGrades) {
                const allScores = [];
                Object.values(studentGrades).forEach(skills => {
                    allScores.push(...Object.values(skills));
                });
                
                if (allScores.length > 0) {
                    performers.push({
                        id: student.id,
                        name: student.name,
                        average: Utils.calculateAverage(allScores)
                    });
                }
            }
        });
        
        return performers
            .sort((a, b) => b.average - a.average)
            .slice(0, limit);
    },
    
    getStudentsNeedingSupport() {
        const students = StudentManager.students;
        const grades = Storage.load('grades', {});
        const needSupport = [];
        
        students.forEach(student => {
            const studentGrades = grades[student.id];
            if (studentGrades) {
                const allScores = [];
                Object.values(studentGrades).forEach(skills => {
                    allScores.push(...Object.values(skills));
                });
                
                if (allScores.length > 0) {
                    const avg = Utils.calculateAverage(allScores);
                    if (avg < 60) {
                        needSupport.push({
                            id: student.id,
                            name: student.name,
                            average: avg,
                            classification: Utils.classifyStudent(avg)
                        });
                    }
                }
            }
        });
        
        return needSupport.sort((a, b) => a.average - b.average);
    },
    
    renderComparisonChart(containerId, data) {
        const container = document.getElementById(containerId);
        if (!container || typeof Chart === 'undefined') return;
        
        const ctx = container.getContext('2d');
        
        new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Object.keys(data),
                datasets: [{
                    label: 'المتوسط',
                    data: Object.values(data).map(d => d.average || d),
                    backgroundColor: [
                        '#1a5276',
                        '#27ae60',
                        '#8e44ad',
                        '#e67e22'
                    ]
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100
                    }
                }
            }
        });
    }
};
