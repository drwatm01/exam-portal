// Seed script for exam-portal localStorage sample data
// Paste the entire content into your browser console on the app page (http://localhost:3000) to seed data.
(function seed() {
  const now = new Date();
  const later = new Date(now.getTime() + 1000 * 60 * 60 * 24); // +1 day

  const classes = ["Form 1", "Form 2"];
  const classArms = [
    { class: "Form 1", arm: "A" },
    { class: "Form 1", arm: "B" },
    { class: "Form 2", arm: "A" }
  ];

  const teacherExams = [
    { id: 1, title: "Math Test", examCode: "EX-1001", class: "Form 1", arms: ["A","B"], questions: [ { id: 11, question: "2+2?", options:["1","2","3","4"], correct:"4" } ] },
    { id: 2, title: "English Test", examCode: "EX-1002", class: "Form 2", arms: ["A"], questions: [] }
  ];

  const scheduledExams = [
    { ...teacherExams[0], class: "Form 1", arm: "A", scheduledStart: now.toISOString().split('T')[0], scheduledEnd: later.toISOString().split('T')[0] }
  ];

  const students = [
    { id: 1001, name: "Alice", class: "Form 1", arm: "A", code: "STU-1001" },
    { id: 1002, name: "Bob", class: "Form 1", arm: "B", code: "STU-1002" }
  ];

  const results = [
    { studentCode: "STU-1001", examCode: "EX-1001", answers: { 11: "4" }, score: 1 }
  ];

  localStorage.setItem('ep_classes', JSON.stringify(classes));
  localStorage.setItem('ep_classArms', JSON.stringify(classArms));
  localStorage.setItem('ep_teacherExams', JSON.stringify(teacherExams));
  localStorage.setItem('ep_scheduledExams', JSON.stringify(scheduledExams));
  localStorage.setItem('ep_students', JSON.stringify(students));
  localStorage.setItem('ep_results', JSON.stringify(results));

  console.log('Seeded exam-portal localStorage sample data');
})();
