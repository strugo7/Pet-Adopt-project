-- Initial data (moved from the old data/*.js files). Run after schema.sql.
SET NAMES utf8mb4;
USE warmpaws;

INSERT INTO shelters (id, name, city, phone, email) VALUES
  (1, 'מקלט תקווה', 'תל אביב', '03-5551234', 'hope@warmpaws.test'),
  (2, 'בית לחיות חיפה', 'חיפה', '04-5552345', 'haifa@warmpaws.test'),
  (3, 'עמותת לב רחוב', 'ירושלים', '02-5553456', 'lev@warmpaws.test');

INSERT INTO users (id, name, email, phone, city, role) VALUES
  (1, 'דנה כהן', 'dana@warmpaws.test', '050-1112233', 'תל אביב', 'adopter'),
  (2, 'יוסי לוי', 'yossi@warmpaws.test', '052-2223344', 'חיפה', 'adopter'),
  (3, 'מיכל אברהם', 'michal@warmpaws.test', '054-3334455', 'ירושלים', 'adopter'),
  (4, 'אדמין מערכת', 'admin@warmpaws.test', '03-5559999', 'תל אביב', 'admin');

INSERT INTO animals (id, name, species, breed, ageYears, gender, size, status, shelterId, featured) VALUES
  (1, 'לוקי', 'כלב', 'מעורב', 3, 'זכר', 'בינוני', 'available', 1, TRUE),
  (2, 'מיצי', 'חתול', 'חתול רחוב', 1, 'נקבה', 'קטן', 'available', 1, FALSE),
  (3, 'רקס', 'כלב', 'רועה גרמני', 5, 'זכר', 'גדול', 'available', 2, TRUE),
  (4, 'נלה', 'כלב', 'לברדור', 2, 'נקבה', 'גדול', 'adopted', 2, FALSE),
  (5, 'אמציה', 'חתול', 'מעורב', 4, 'זכר', 'קטן', 'available', 3, TRUE),
  (6, 'פלפל', 'ארנב', 'ננסי', 1, 'נקבה', 'קטן', 'available', 3, FALSE);

INSERT INTO adoptionRequests (id, userId, animalId, status, requestDate, message) VALUES
  (1, 1, 1, 'pending', '2026-11-01', 'אשמח לאמץ את לוקי'),
  (2, 2, 3, 'approved', '2026-11-03', 'יש לי חצר גדולה'),
  (3, 3, 4, 'approved', '2026-10-20', 'מחפשת כלבה לילדים'),
  (4, 1, 5, 'rejected', '2026-11-05', 'מעוניינת בחתול');
