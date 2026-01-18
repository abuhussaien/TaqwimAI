/**
 * منصة التقويم والقياس
 * إعدادات الاتجاه RTL
 */

const RTLConfig = {
    direction: 'rtl',
    language: 'ar',
    fontFamily: 'Tajawal, sans-serif',
    
    init() {
        document.documentElement.setAttribute('dir', this.direction);
        document.documentElement.setAttribute('lang', this.language);
        document.body.style.fontFamily = this.fontFamily;
    },
    
    formatNumber(num) {
        return new Intl.NumberFormat('ar-SA').format(num);
    },
    
    formatDate(date) {
        return new Intl.DateTimeFormat('ar-SA', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    },
    
    formatHijriDate(date) {
        return new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(new Date(date));
    }
};

document.addEventListener('DOMContentLoaded', () => {
    RTLConfig.init();
});
