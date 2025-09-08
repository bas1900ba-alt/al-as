// نظام إدارة معلومات المدرسة
class SchoolInfoManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadSchoolInfo();
        this.loadInstructions();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // أزرار التعديل
        const editSchoolInfoBtn = document.getElementById('editSchoolInfoBtn');
        const editInstructionsBtn = document.getElementById('editInstructionsBtn');

        if (editSchoolInfoBtn) {
            editSchoolInfoBtn.addEventListener('click', () => this.showEditMode('schoolInfo'));
        }

        if (editInstructionsBtn) {
            editInstructionsBtn.addEventListener('click', () => this.showEditMode('instructions'));
        }

        // أزرار الإلغاء
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        const cancelInstructionsBtn = document.getElementById('cancelInstructionsBtn');

        if (cancelEditBtn) {
            cancelEditBtn.addEventListener('click', () => this.hideEditMode('schoolInfo'));
        }

        if (cancelInstructionsBtn) {
            cancelInstructionsBtn.addEventListener('click', () => this.hideEditMode('instructions'));
        }

        // نماذج الحفظ
        const schoolInfoForm = document.getElementById('schoolInfoForm');
        const instructionsForm = document.getElementById('instructionsForm');

        if (schoolInfoForm) {
            schoolInfoForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveSchoolInfo();
            });
        }

        if (instructionsForm) {
            instructionsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveInstructions();
            });
        }
    }

    // عرض وضع التعديل
    showEditMode(type) {
        const displayDiv = document.getElementById(`${type}Display`);
        const editDiv = document.getElementById(`${type}Edit`);

        if (displayDiv && editDiv) {
            displayDiv.style.display = 'none';
            editDiv.style.display = 'block';

            // تحميل البيانات الحالية في النموذج
            if (type === 'schoolInfo') {
                const currentInfo = app.loadData('schoolInfo');
                if (currentInfo) {
                    document.getElementById('schoolDescription').value = currentInfo.description || '';
                }
            } else if (type === 'instructions') {
                const currentInstructions = app.loadData('schoolInstructions');
                if (currentInstructions) {
                    document.getElementById('schoolInstructions').value = currentInstructions.instructions || '';
                }
            }
        }
    }

    // إخفاء وضع التعديل
    hideEditMode(type) {
        const displayDiv = document.getElementById(`${type}Display`);
        const editDiv = document.getElementById(`${type}Edit`);

        if (displayDiv && editDiv) {
            displayDiv.style.display = 'block';
            editDiv.style.display = 'none';
        }
    }

    // حفظ معلومات المدرسة
    saveSchoolInfo() {
        const description = document.getElementById('schoolDescription').value.trim();

        if (!description) {
            app.showMessage('يرجى إدخال تعريف المدرسة', 'error');
            return;
        }

        const schoolInfo = {
            description: description,
            updatedAt: new Date().toISOString(),
            updatedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
        };

        if (app.saveData('schoolInfo', schoolInfo)) {
            this.loadSchoolInfo();
            this.hideEditMode('schoolInfo');
            app.showMessage('تم حفظ تعريف المدرسة بنجاح', 'success');
        } else {
            app.showMessage('حدث خطأ في حفظ البيانات', 'error');
        }
    }

    // حفظ تعليمات المدرسة
    saveInstructions() {
        const instructions = document.getElementById('schoolInstructions').value.trim();

        if (!instructions) {
            app.showMessage('يرجى إدخال تعليمات المدرسة', 'error');
            return;
        }

        const schoolInstructions = {
            instructions: instructions,
            updatedAt: new Date().toISOString(),
            updatedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
        };

        if (app.saveData('schoolInstructions', schoolInstructions)) {
            this.loadInstructions();
            this.hideEditMode('instructions');
            app.showMessage('تم حفظ تعليمات المدرسة بنجاح', 'success');
        } else {
            app.showMessage('حدث خطأ في حفظ البيانات', 'error');
        }
    }

    // تحميل معلومات المدرسة
    loadSchoolInfo() {
        const schoolInfo = app.loadData('schoolInfo');
        const displayDiv = document.getElementById('schoolInfoDisplay');

        if (displayDiv) {
            if (schoolInfo && schoolInfo.description) {
                displayDiv.innerHTML = `
                    <div class="school-description">
                        <p class="lead">${this.formatText(schoolInfo.description)}</p>
                        <div class="text-muted mt-3">
                            <small>
                                آخر تحديث: ${app.formatDate(schoolInfo.updatedAt)}
                                ${schoolInfo.updatedBy ? ` | بواسطة: ${schoolInfo.updatedBy}` : ''}
                            </small>
                        </div>
                    </div>
                `;
            } else {
                displayDiv.innerHTML = `
                    <div class="text-muted text-center py-5">
                        <i class="bi bi-info-circle" style="font-size: 3rem;"></i>
                        <p class="mt-3">لم يتم إضافة تعريف للمدرسة بعد</p>
                    </div>
                `;
            }
        }
    }

    // تحميل تعليمات المدرسة
    loadInstructions() {
        const schoolInstructions = app.loadData('schoolInstructions');
        const displayDiv = document.getElementById('instructionsDisplay');

        if (displayDiv) {
            if (schoolInstructions && schoolInstructions.instructions) {
                displayDiv.innerHTML = `
                    <div class="school-instructions">
                        <div class="formatted-text">${this.formatText(schoolInstructions.instructions)}</div>
                        <div class="text-muted mt-3">
                            <small>
                                آخر تحديث: ${app.formatDate(schoolInstructions.updatedAt)}
                                ${schoolInstructions.updatedBy ? ` | بواسطة: ${schoolInstructions.updatedBy}` : ''}
                            </small>
                        </div>
                    </div>
                `;
            } else {
                displayDiv.innerHTML = `
                    <div class="text-muted text-center py-5">
                        <i class="bi bi-list-check" style="font-size: 3rem;"></i>
                        <p class="mt-3">لم يتم إضافة تعليمات للمدرسة بعد</p>
                    </div>
                `;
            }
        }
    }

    // تنسيق النص (تحويل السطور الجديدة إلى فقرات)
    formatText(text) {
        if (!text) return '';

        // تقسيم النص إلى فقرات
        const paragraphs = text.split('\n\n').filter(p => p.trim());

        return paragraphs.map(paragraph => {
            // تنظيف الفقرة وإزالة المسافات الزائدة
            const cleanParagraph = paragraph.trim();

            // التحقق من وجود نقاط في الفقرة
            if (cleanParagraph.includes('•') || cleanParagraph.includes('-')) {
                // تحويل إلى قائمة
                const items = cleanParagraph.split('\n').filter(item => item.trim());
                const listItems = items.map(item => {
                    const cleanItem = item.replace(/^[•\-]\s*/, '').trim();
                    return cleanItem ? `<li>${cleanItem}</li>` : '';
                }).filter(item => item).join('');

                return `<ul class="mb-3">${listItems}</ul>`;
            } else {
                // فقرة عادية
                return `<p class="mb-3">${cleanParagraph}</p>`;
            }
        }).join('');
    }

    // تصدير معلومات المدرسة
    exportSchoolInfo() {
        const schoolInfo = app.loadData('schoolInfo');
        const instructions = app.loadData('schoolInstructions');

        const exportData = {
            exportedAt: new Date().toISOString(),
            schoolInfo: schoolInfo || {},
            instructions: instructions || {}
        };

        app.exportData(exportData, `معلومات_المدرسة_${new Date().toISOString().split('T')[0]}.json`);
    }

    // إعادة تعيين البيانات (للمسؤولين فقط)
    resetData() {
        if (auth.isAdmin()) {
            if (confirm('هل أنت متأكد من إعادة تعيين جميع بيانات المدرسة؟ هذا الإجراء لا يمكن التراجع عنه.')) {
                localStorage.removeItem('schoolInfo');
                localStorage.removeItem('schoolInstructions');

                this.loadSchoolInfo();
                this.loadInstructions();

                app.showMessage('تم إعادة تعيين البيانات بنجاح', 'success');
            }
        } else {
            app.showMessage('غير مصرح لك بتنفيذ هذا الإجراء', 'error');
        }
    }

    // الحصول على إحصائيات التحديثات
    getUpdateStatistics() {
        const schoolInfo = app.loadData('schoolInfo');
        const instructions = app.loadData('schoolInstructions');

        return {
            schoolInfoLastUpdate: schoolInfo ? schoolInfo.updatedAt : null,
            instructionsLastUpdate: instructions ? instructions.updatedAt : null,
            hasSchoolInfo: !!(schoolInfo && schoolInfo.description),
            hasInstructions: !!(instructions && instructions.instructions)
        };
    }
}

// تهيئة مدير معلومات المدرسة
const schoolInfoManager = new SchoolInfoManager();

// دوال مساعدة للاستخدام العام
window.SchoolInfoManager = SchoolInfoManager;
window.schoolInfoManager = schoolInfoManager;