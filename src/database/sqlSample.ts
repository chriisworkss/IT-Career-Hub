export const sampleSql = `
PRAGMA foreign_keys = ON;
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE);
CREATE TABLE tickets (id INTEGER PRIMARY KEY, department_id INTEGER NOT NULL REFERENCES departments(id), title TEXT NOT NULL, priority INTEGER NOT NULL CHECK(priority BETWEEN 1 AND 4));
INSERT INTO departments VALUES (1,'Support'),(2,'Networking'),(3,'Training');
INSERT INTO tickets VALUES (1,1,'Printer queue stalled',2),(2,1,'New starter request',4),(3,2,'Switch uplink needs review',2),(4,2,'Gateway unavailable',1);
`;
export const sqlExercises = [
  {
    name: "Find urgent tickets",
    prompt:
      "Find all ticket titles with priority 1 or 2. Sort by priority, then by ticket ID.",
    query:
      "SELECT title, priority FROM tickets WHERE priority <= 2 ORDER BY priority, id;",
  },
  {
    name: "Include empty departments",
    prompt:
      "Show the ticket count for every department, including Training, which has no tickets.",
    query:
      "SELECT d.name, COUNT(t.id) AS ticket_count\nFROM departments d LEFT JOIN tickets t ON t.department_id = d.id\nGROUP BY d.id, d.name ORDER BY d.name;",
  },
  {
    name: "Check a constraint",
    prompt:
      "Insert a ticket temporarily, inspect it, and roll the transaction back. Then verify that it is gone.",
    query:
      "BEGIN;\nINSERT INTO tickets VALUES (100,1,'Temporary lab ticket',3);\nSELECT * FROM tickets WHERE id = 100;\nROLLBACK;\nSELECT * FROM tickets WHERE id = 100;",
  },
];
