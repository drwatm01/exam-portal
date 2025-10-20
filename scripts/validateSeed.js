// Paste into browser console to validate seeded localStorage keys
(function validate() {
  const keys = ['ep_classes','ep_classArms','ep_teacherExams','ep_scheduledExams','ep_students','ep_results'];
  const missing = keys.filter(k => !localStorage.getItem(k));
  if (missing.length) return console.warn('Missing keys:', missing);

  try {
    const classes = JSON.parse(localStorage.getItem('ep_classes'));
    const classArms = JSON.parse(localStorage.getItem('ep_classArms'));
    const exams = JSON.parse(localStorage.getItem('ep_teacherExams'));
    const scheduled = JSON.parse(localStorage.getItem('ep_scheduledExams'));
    const students = JSON.parse(localStorage.getItem('ep_students'));
    const results = JSON.parse(localStorage.getItem('ep_results'));

    console.log('classes', classes);
    console.log('classArms', classArms);
    console.log('teacherExams', exams.map(e=>({title:e.title, examCode:e.examCode})));
    console.log('scheduledExams', scheduled.map(s=>({title:s.title, examCode:s.examCode, class:s.class, arm:s.arm, start:s.scheduledStart}))); 
    console.log('students', students.map(s=>({name:s.name, code:s.code, class:s.class, arm:s.arm})));
    console.log('results', results);

    // basic validations
    const ok = (
      Array.isArray(classes) &&
      Array.isArray(classArms) &&
      Array.isArray(exams) &&
      Array.isArray(scheduled) &&
      Array.isArray(students)
    );
    console.log('basic shape ok?', ok);

    // check that scheduled exams reference teacher exam codes
    const teacherCodes = new Set(exams.map(e=>e.examCode));
    const mismatches = scheduled.filter(s => !teacherCodes.has(s.examCode));
    console.log('scheduled with missing teacher examCode', mismatches);

  } catch (err) {
    console.error('Validation failed', err);
  }
})();
