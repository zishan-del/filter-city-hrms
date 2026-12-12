(function(){
  'use strict';
  if(window.__fcEmployeeDigitalFile11A) return;
  window.__fcEmployeeDigitalFile11A = true;

  let openEmployeeId = null;

  function isArabic(){
    return document.documentElement.lang === 'ar' || document.documentElement.dir === 'rtl';
  }
  function t(en, ar){ return isArabic() ? ar : en; }
  function safe(v){
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(m){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m];
    });
  }

  const style = document.createElement('style');
  style.id = 'fc-employee-digital-file-11a-style';
  style.textContent = `
    .fc-df-preview{border:1px solid #d7e1ec;border-radius:14px;background:#fff;overflow:hidden}
    .fc-df-banner{margin:16px 18px 0;padding:12px 14px;border:1px solid #f0c36d;background:#fff8e6;border-radius:10px;color:#694500;font-size:13px;font-weight:700}
    .fc-df-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:16px 18px 0}
    .fc-df-summary>div{padding:12px;border:1px solid #e4eaf1;border-radius:10px;background:#f8fafc}
    .fc-df-summary small{display:block;color:#66758a;margin-bottom:4px}
    .fc-df-status{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:999px;font-size:12px;font-weight:700}
    .fc-df-ok{background:#eaf7ef;color:#087443}
    .fc-df-partial{background:#fff4dc;color:#805500}
    .fc-df-pending{background:#f1f4f8;color:#526273}
    .fc-df-actions{display:flex;gap:8px;flex-wrap:wrap}
    .fc-df-disabled{opacity:.55;cursor:not-allowed}
    .fc-df-note{padding:14px 18px 18px;color:#66758a;font-size:13px}
    @media(max-width:850px){.fc-df-summary{grid-template-columns:1fr}.fc-df-preview .table th,.fc-df-preview .table td{white-space:normal;min-width:120px}}
  `;
  document.head.appendChild(style);

  const previousViewEmployees = window.viewEmployees;

  function decorateEmployeeRows(){
    if(window.current !== 'Employees' || window.role !== 'ADMIN' || !window.state || !Array.isArray(window.state.employees)) return;
    const rows = document.querySelectorAll('#content .table tbody tr');
    window.state.employees.forEach(function(emp, index){
      const row = rows[index];
      if(!row || row.querySelector('[data-fc-digital-file]')) return;
      const actions = row.querySelector('td:last-child .actions');
      if(!actions) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'secondary';
      btn.setAttribute('data-fc-digital-file', String(emp.employee_id || ''));
      btn.textContent = t('Digital File', 'الملف الرقمي');
      btn.addEventListener('click', function(){ window.employeeDigitalFile(emp.employee_id); });
      actions.insertBefore(btn, actions.firstChild);
    });
  }

  if(typeof previousViewEmployees === 'function'){
    window.viewEmployees = function(){
      const html = previousViewEmployees.apply(this, arguments);
      setTimeout(decorateEmployeeRows, 0);
      return html;
    };
  }

  function status(kind, en, ar){
    const cls = kind === 'ok' ? 'fc-df-ok' : kind === 'partial' ? 'fc-df-partial' : 'fc-df-pending';
    const icon = kind === 'ok' ? '✓' : kind === 'partial' ? '!' : '•';
    return '<span class="fc-df-status '+cls+'">'+icon+' '+safe(t(en, ar))+'</span>';
  }

  function row(no, titleEn, titleAr, evidence, actionNote){
    return '<tr>'+
      '<td>'+no+'</td>'+
      '<td><b>'+safe(t(titleEn,titleAr))+'</b></td>'+
      '<td>'+evidence+'</td>'+
      '<td><button type="button" class="secondary fc-df-disabled" disabled title="'+safe(t('Enabled in the next storage step','سيتم تفعيله في خطوة التخزين التالية'))+'">'+safe(t('Upload / Manage','رفع / إدارة'))+'</button></td>'+
      '<td>'+safe(actionNote)+'</td>'+
    '</tr>';
  }

  window.employeeDigitalFile = function(employeeId){
    if(window.role !== 'ADMIN') return;
    const emp = (window.state && window.state.employees || []).find(function(e){ return String(e.employee_id) === String(employeeId); });
    if(!emp) return;
    openEmployeeId = emp.employee_id;

    const leaves = (window.state.leaves || []).filter(function(x){ return String(x.employee_id) === String(emp.employee_id); });
    const idEvidence = emp.national_id
      ? status('partial','ID/Iqama recorded; work permit document pending','الهوية/الإقامة مسجلة؛ مستند تصريح العمل قيد الإضافة')
      : status('pending','ID/Iqama and work permit pending','الهوية/الإقامة وتصريح العمل قيد الإضافة');
    const leaveEvidence = leaves.length
      ? status('ok', leaves.length+' leave record(s) available', 'توجد '+leaves.length+' سجلات إجازة')
      : status('pending','No leave record currently found','لا توجد سجلات إجازة حالياً');

    document.getElementById('content').innerHTML =
      '<div class="section fc-df-preview">'+
        '<div class="section-head">'+
          '<div><b>'+safe(t('Employee Digital File — Step 11A','الملف الرقمي للموظف — الخطوة 11A'))+'</b><div class="muted" style="margin-top:4px">'+safe(t('Inspector-ready document checklist preview','معاينة قائمة مستندات جاهزة للتفتيش'))+'</div></div>'+
          '<button class="secondary" type="button" onclick="render(\'Employees\')">'+safe(t('Back','رجوع'))+'</button>'+
        '</div>'+
        '<div class="fc-df-banner">'+safe(t('PREVIEW ONLY — No database writes and no document uploads in this step.','معاينة فقط — لا توجد كتابة في قاعدة البيانات ولا رفع مستندات في هذه الخطوة.'))+'</div>'+
        '<div class="fc-df-summary">'+
          '<div><small>'+safe(t('Employee ID','رقم الموظف'))+'</small><b>'+safe(emp.employee_id)+'</b></div>'+
          '<div><small>'+safe(t('Employee','الموظف'))+'</small><b>'+safe(emp.full_name)+'</b></div>'+
          '<div><small>'+safe(t('Job title','المسمى الوظيفي'))+'</small><b>'+safe(emp.job_title || '—')+'</b></div>'+
        '</div>'+
        '<div class="table-wrap" style="padding:16px 18px 0">'+
          '<table class="table"><thead><tr>'+
            '<th>#</th><th>'+safe(t('Required / Recommended Document','المستند المطلوب / الموصى به'))+'</th>'+
            '<th>'+safe(t('Current Evidence','الدليل الحالي'))+'</th>'+
            '<th>'+safe(t('Document','المستند'))+'</th>'+
            '<th>'+safe(t('Note','ملاحظة'))+'</th>'+
          '</tr></thead><tbody>'+
            row(1,'Verified employment contract','عقد عمل موثق',status('pending','Document upload pending','رفع المستند قيد الإضافة'),t('Keep signed/verified contract copy.','احتفظ بنسخة العقد الموقعة/الموثقة.'))+
            row(2,'ID/Iqama and work permit','الهوية/الإقامة وتصريح العمل',idEvidence,t('Current employee record is checked; document storage comes next.','تم فحص سجل الموظف الحالي؛ تخزين المستندات في الخطوة التالية.'))+
            row(3,'Educational qualification certificates','شهادات المؤهلات التعليمية',status('pending','Document upload pending','رفع المستند قيد الإضافة'),t('Attach certificates relevant to the role.','أرفق الشهادات ذات الصلة بالوظيفة.'))+
            row(4,'Signed job description','الوصف الوظيفي الموقّع',status('pending','Signed document pending','المستند الموقّع قيد الإضافة'),t('Job title exists, but signed JD is separate evidence.','المسمى الوظيفي موجود، لكن الوصف الوظيفي الموقّع دليل مستقل.'))+
            row(5,'Company work policy acknowledgement','إقرار استلام/الاطلاع على سياسة العمل',status('pending','Acknowledgement pending','الإقرار قيد الإضافة'),t('Signed acknowledgement recommended for audit evidence.','يوصى بإقرار موقّع كدليل للتدقيق.'))+
            row(6,'Leave records','سجلات الإجازات',leaveEvidence,t('Existing HRMS leave history is shown automatically.','يتم إظهار سجل الإجازات الموجود في النظام تلقائياً.'))+
            row(7,'Disciplinary action records','سجلات الإجراءات التأديبية',status('pending','Module/document record pending','سجل الوحدة/المستند قيد الإضافة'),t('Keep investigation and disciplinary evidence where applicable.','احتفظ بأدلة التحقيق والإجراءات التأديبية عند انطباقها.'))+
            row(8,'Company assets handover acknowledgement','إقرار استلام عهدة/أصول الشركة',status('pending','Acknowledgement pending','الإقرار قيد الإضافة'),t('Useful for tools, devices, vehicles, keys or other company assets.','مفيد للأدوات والأجهزة والمركبات والمفاتيح أو أصول الشركة الأخرى.'))+
          '</tbody></table>'+
        '</div>'+
        '<div class="fc-df-note">'+safe(t('Next controlled step after your PASS: cloud document storage, upload/view/download, expiry dates for Iqama/work permit, and an inspection-ready employee file print view.','الخطوة التالية بعد اعتمادك: تخزين المستندات سحابياً، رفع/عرض/تنزيل، تواريخ انتهاء الإقامة وتصريح العمل، وعرض ملف الموظف الجاهز للطباعة وقت التفتيش.'))+'</div>'+
      '</div>';
  };

  new MutationObserver(function(mutations){
    const changed = mutations.some(function(m){ return m.attributeName === 'lang' || m.attributeName === 'dir'; });
    if(changed && openEmployeeId && document.querySelector('.fc-df-preview')){
      setTimeout(function(){ window.employeeDigitalFile(openEmployeeId); },0);
    }
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});

  setTimeout(decorateEmployeeRows,0);
})();