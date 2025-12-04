import admin from "firebase-admin";
import fs from "fs";

const serviceAccount = JSON.parse(fs.readFileSync("./serviceAccountKey.json", "utf8"));
admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
const db = admin.firestore();
const now = admin.firestore.FieldValue.serverTimestamp();

const data = JSON.parse(fs.readFileSync("./seedData.json", "utf8"));

async function seedCollection(name, items, idField = "id") {
  const batch = db.batch();
  items.forEach((item) => {
    const docId = item[idField] || db.collection(name).doc().id;
    const { id, ...rest } = item;
    batch.set(db.collection(name).doc(docId), {
      ...rest,
      createdAt: rest.createdAt || now,
    });
  });
  await batch.commit();
  console.log(`Seeded ${items.length} docs -> ${name}`);
}

(async () => {
  await seedCollection("doctors", data.doctors);
  await seedCollection("patients", data.patients);
  await seedCollection("appointments", data.appointments);
  await seedCollection("reports", data.reports);
  await seedCollection("prescriptions", data.prescriptions);
  await seedCollection("invoices", data.invoices);
  if (data.labRequests && Array.isArray(data.labRequests)) {
    await seedCollection("labRequests", data.labRequests);
  }
  console.log("Seeding complete");
  process.exit(0);
})();
