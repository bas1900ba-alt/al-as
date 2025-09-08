// نظام إدارة المخالفات السلوكية
class ViolationsManager {
    constructor() {
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadViolations();
        this.updateStatistics();
    }

    // إعداد مستمعي الأحداث
    setupEventListeners() {
        // نموذج إضافة مخالفة
        const violationForm = document.getElementById('violationForm');
        if (violationForm) {
            violationForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addViolation();
            });
        }

        // البحث والتصفية
        const searchInput = document.getElementById('searchViolations');
        const filterSelect = document.getElementById('filterClass');

        if (searchInput) {
            searchInput.addEventListener('input', () => this.filterViolations());
        }

        if (filterSelect) {
            filterSelect.addEventListener('change', () => this.filterViolations());
        }
    }

    // إضافة مخالفة جديدة
    addViolation() {
        const studentName = document.getElementById('studentName').value.trim();
        const studentClass = document.getElementById('studentClass').value;
        const violationType = document.getElementById('violationType').value;
        const violationDetails = document.getElementById('violationDetails').value.trim();
        const parentPhone = document.getElementById('parentPhone').value.trim();
        const violationDate = document.getElementById('violationDate').value;

        if (!studentName || !studentClass || !violationType) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        const violation = {
            id: app.generateId(),
            studentName: studentName,
            studentClass: studentClass,
            violationType: violationType,
            violationDetails: violationDetails,
            parentPhone: parentPhone,
            violationDate: violationDate,
            resolved: false,
            createdAt: new Date().toISOString(),
            createdBy: auth.currentUser ? auth.currentUser.username : 'unknown'
        };

        // حفظ المخالفة
        this.saveViolation(violation);

        // تحديث العرض
        this.addViolationToTable(violation);
        this.updateStatistics();

        // إعادة تعيين النموذج
        document.getElementById('violationForm').reset();
        document.getElementById('violationDate').value = new Date().toISOString().split('T')[0];

        app.showMessage('تم إضافة المخالفة بنجاح', 'success');
    }

    // حفظ المخالفة في Local Storage
    saveViolation(violation) {
        const violations = app.loadData('schoolViolations') || [];
        violations.push(violation);
        app.saveData('schoolViolations', violations);
    }

    // تحميل جميع المخالفات
    loadViolations() {
        const violations = app.loadData('schoolViolations') || [];
        const tableBody = document.getElementById('violationsTableBody');
        const noViolationsMessage = document.getElementById('noViolationsMessage');

        if (tableBody) {
            tableBody.innerHTML = '';

            if (violations.length === 0) {
                if (noViolationsMessage) noViolationsMessage.style.display = 'block';
                return;
            }

            if (noViolationsMessage) noViolationsMessage.style.display = 'none';

            // ترتيب المخالفات حسب التاريخ (الأحدث أولاً)
            violations.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            violations.forEach(violation => {
                this.addViolationToTable(violation);
            });
        }
    }

    // إضافة مخالفة إلى الجدول
    addViolationToTable(violation) {
        const tableBody = document.getElementById('violationsTableBody');
        if (!tableBody) return;

        const row = document.createElement('tr');
        row.setAttribute('data-violation-id', violation.id);

        const resolvedClass = violation.resolved ? 'text-decoration-line-through text-muted' : '';
        const resolvedBadge = violation.resolved ? '<span class="badge bg-success ms-2">تم الحل</span>' : '';

        row.innerHTML = `
            <td class="${resolvedClass}">${violation.studentName} ${resolvedBadge}</td>
            <td class="${resolvedClass}">الصف ${violation.studentClass}</td>
            <td class="${resolvedClass}">${violation.violationType}</td>
            <td class="${resolvedClass}">${app.formatDate(violation.violationDate)}</td>
            <td>
                <div class="d-flex gap-1">
                    <button class="action-icon edit-icon" onclick="violationsManager.editViolation('${violation.id}')" title="تعديل">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="action-icon delete-icon" onclick="violationsManager.deleteViolation('${violation.id}')" title="حذف">
                        <i class="bi bi-trash"></i>
                    </button>
                    ${violation.parentPhone ? `
                        <a href="https://wa.me/968${violation.parentPhone.replace(/^968/, '')}?text=مرحباً، نود إبلاغكم بمخالفة ابنتكم ${violation.studentName} في ${violation.violationType}"
                           class="action-icon whatsapp-icon" target="_blank" title="واتساب">
                            <i class="bi bi-whatsapp"></i>
                        </a>
                    ` : ''}
                </div>
            </td>
        `;

        tableBody.appendChild(row);
    }

    // تعديل مخالفة
    editViolation(violationId) {
        const violations = app.loadData('schoolViolations') || [];
        const violation = violations.find(v => v.id === violationId);

        if (violation) {
            // ملء النموذج
            document.getElementById('editViolationId').value = violation.id;
            document.getElementById('editStudentName').value = violation.studentName;
            document.getElementById('editStudentClass').value = violation.studentClass;
            document.getElementById('editViolationType').value = violation.violationType;
            document.getElementById('editViolationDetails').value = violation.violationDetails || '';
            document.getElementById('editParentPhone').value = violation.parentPhone || '';
            document.getElementById('editViolationDate').value = violation.violationDate;
            document.getElementById('editViolationResolved').checked = violation.resolved || false;

            // عرض النافذة المنبثقة
            const modal = new bootstrap.Modal(document.getElementById('editViolationModal'));
            modal.show();
        } else {
            app.showMessage('لم يتم العثور على المخالفة', 'error');
        }
    }

    // حفظ التعديلات
    saveEditedViolation() {
        const violationId = document.getElementById('editViolationId').value;
        const studentName = document.getElementById('editStudentName').value.trim();
        const studentClass = document.getElementById('editStudentClass').value;
        const violationType = document.getElementById('editViolationType').value;
        const violationDetails = document.getElementById('editViolationDetails').value.trim();
        const parentPhone = document.getElementById('editParentPhone').value.trim();
        const violationDate = document.getElementById('editViolationDate').value;
        const resolved = document.getElementById('editViolationResolved').checked;

        if (!studentName || !studentClass || !violationType) {
            app.showMessage('يرجى ملء جميع الحقول المطلوبة', 'error');
            return;
        }

        const violations = app.loadData('schoolViolations') || [];
        const violationIndex = violations.findIndex(v => v.id === violationId);

        if (violationIndex !== -1) {
            violations[violationIndex] = {
                ...violations[violationIndex],
                studentName: studentName,
                studentClass: studentClass,
                violationType: violationType,
                violationDetails: violationDetails,
                parentPhone: parentPhone,
                violationDate: violationDate,
                resolved: resolved,
                updatedAt: new Date().toISOString(),
                updatedBy: auth.currentUser ? auth.currentUser.username : 'unknown'
            };

            app.saveData('schoolViolations', violations);

            // تحديث العرض
            this.loadViolations();
            this.updateStatistics();

            // إغلاق النافذة المنبثقة
            const modal = bootstrap.Modal.getInstance(document.getElementById('editViolationModal'));
            modal.hide();

            app.showMessage('تم حفظ التغييرات بنجاح', 'success');
        } else {
            app.showMessage('حدث خطأ في حفظ التغييرات', 'error');
        }
    }

    // حذف مخالفة
    deleteViolation(violationId) {
        if (confirm('هل أنت متأكد من حذف هذه المخالفة؟')) {
            const violations = app.loadData('schoolViolations') || [];
            const updatedViolations = violations.filter(v => v.id !== violationId);

            if (app.saveData('schoolViolations', updatedViolations)) {
                // إزالة الصف من الجدول
                const row = document.querySelector(`[data-violation-id="${violationId}"]`);
                if (row) {
                    row.remove();
                }

                this.updateStatistics();

                // التحقق من وجود مخالفات
                if (updatedViolations.length === 0) {
                    const noViolationsMessage = document.getElementById('noViolationsMessage');
                    if (noViolationsMessage) noViolationsMessage.style.display = 'block';
                }

                app.showMessage('تم حذف المخالفة بنجاح', 'success');
            } else {
                app.showMessage('حدث خطأ في حذف المخالفة', 'error');
            }
        }
    }

    // تصفية المخالفات
    filterViolations() {
        const searchTerm = document.getElementById('searchViolations').value.toLowerCase();
        const selectedClass = document.getElementById('filterClass').value;
        const rows = document.querySelectorAll('#violationsTableBody tr');

        rows.forEach(row => {
            const studentName = row.cells[0].textContent.toLowerCase();
            const studentClass = row.cells[1].textContent;
            const violationType = row.cells[2].textContent.toLowerCase();

            const matchesSearch = !searchTerm ||
                studentName.includes(searchTerm) ||
                violationType.includes(searchTerm);

            const matchesClass = !selectedClass ||
                studentClass.includes(selectedClass);

            row.style.display = (matchesSearch && matchesClass) ? '' : 'none';
        });
    }

    // تحديث الإحصائيات
    updateStatistics() {
        const violations = app.loadData('schoolViolations') || [];

        // إجمالي المخالفات
        const totalViolations = violations.length;
        document.getElementById('totalViolations').textContent = totalViolations;

        // مخالفات هذا الشهر
        const thisMonth = new Date();
        thisMonth.setDate(1);
        const thisMonthViolations = violations.filter(v =>
            new Date(v.violationDate) >= thisMonth
        ).length;
        document.getElementById('thisMonthViolations').textContent = thisMonthViolations;

        // أكثر المخالفات شيوعاً
        const violationTypes = {};
        violations.forEach(v => {
            violationTypes[v.violationType] = (violationTypes[v.violationType] || 0) + 1;
        });
        const mostCommon = Object.keys(violationTypes).reduce((a, b) =>
            violationTypes[a] > violationTypes[b] ? a : b, ''
        );
        document.getElementById('mostCommonViolation').textContent = mostCommon || 'لا توجد';

        // المخالفات المحلولة
        const resolvedViolations = violations.filter(v => v.resolved).length;
        document.getElementById('resolvedViolations').textContent = resolvedViolations;
    }

    // تصدير المخالفات
    exportViolations() {
        const violations = app.loadData('schoolViolations') || [];

        const exportData = {
            exportedAt: new Date().toISOString(),
            totalViolations: violations.length,
            violations: violations.map(v => ({
                studentName: v.studentName,
                studentClass: v.studentClass,
                violationType: v.violationType,
                violationDetails: v.violationDetails,
                violationDate: v.violationDate,
                resolved: v.resolved,
                parentPhone: v.parentPhone
            }))
        };

        app.exportData(exportData, `المخالفات_السلوكية_${new Date().toISOString().split('T')[0]}.json`);
    }

    // البحث في المخالفات
    searchViolations(query) {
        const violations = app.loadData('schoolViolations') || [];
        return violations.filter(violation =>
            violation.studentName.toLowerCase().includes(query.toLowerCase()) ||
            violation.violationType.toLowerCase().includes(query.toLowerCase()) ||
            violation.violationDetails.toLowerCase().includes(query.toLowerCase())
        );
    }

    // الحصول على إحصائيات مفصلة
    getDetailedStatistics() {
        const violations = app.loadData('schoolViolations') || [];

        const stats = {
            total: violations.length,
            resolved: violations.filter(v => v.resolved).length,
            unresolved: violations.filter(v => !v.resolved).length,
            byClass: {},
            byType: {},
            byMonth: {},
            recentViolations: violations.filter(v => {
                const violationDate = new Date(v.violationDate);
                const weekAgo = new Date();
                weekAgo.setDate(weekAgo.getDate() - 7);
                return violationDate >= weekAgo;
            }).length
        };

        // إحصائيات حسب الصف
        violations.forEach(v => {
            stats.byClass[v.studentClass] = (stats.byClass[v.studentClass] || 0) + 1;
        });

        // إحصائيات حسب نوع المخالفة
        violations.forEach(v => {
            stats.byType[v.violationType] = (stats.byType[v.violationType] || 0) + 1;
        });

        // إحصائيات حسب الشهر
        violations.forEach(v => {
            const month = new Date(v.violationDate).toLocaleDateString('ar-SA', { year: 'numeric', month: 'long' });
            stats.byMonth[month] = (stats.byMonth[month] || 0) + 1;
        });

        return stats;
    }
}

// تهيئة مدير المخالفات
const violationsManager = new ViolationsManager();

// دوال مساعدة للاستخدام العام
window.ViolationsManager = ViolationsManager;
window.violationsManager = violationsManager;