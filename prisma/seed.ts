import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // ── Tenants ──────────────────────────────────────────
  const greenhill = await prisma.tenant.upsert({
    where: { slug: "greenhill" },
    update: {},
    create: { slug: "greenhill", name: "Greenhill College" },
  });

  const bayview = await prisma.tenant.upsert({
    where: { slug: "bayview" },
    update: {},
    create: { slug: "bayview", name: "Bayview Academy" },
  });

  const demo = await prisma.tenant.upsert({
    where: { slug: "demo" },
    update: {},
    create: { slug: "demo", name: "Demo College" },
  });

  // ── Users ────────────────────────────────────────────
  const sarahChen = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: greenhill.id, email: "sarah@greenhill.edu.au" } },
    update: {},
    create: { tenantId: greenhill.id, name: "Sarah Chen", email: "sarah@greenhill.edu.au", role: "admin" },
  });

  const jamesWilson = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: greenhill.id, email: "james@greenhill.edu.au" } },
    update: {},
    create: { tenantId: greenhill.id, name: "James Wilson", email: "james@greenhill.edu.au", role: "teacher" },
  });

  const mariaGarcia = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: greenhill.id, email: "maria@greenhill.edu.au" } },
    update: {},
    create: { tenantId: greenhill.id, name: "Maria Garcia", email: "maria@greenhill.edu.au", role: "teacher" },
  });

  const davidKim = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: bayview.id, email: "david@bayview.edu.au" } },
    update: {},
    create: { tenantId: bayview.id, name: "David Kim", email: "david@bayview.edu.au", role: "admin" },
  });

  const lisaPark = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: bayview.id, email: "lisa@bayview.edu.au" } },
    update: {},
    create: { tenantId: bayview.id, name: "Lisa Park", email: "lisa@bayview.edu.au", role: "teacher" },
  });

  const adminUser = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: demo.id, email: "admin@demo.markit.app" } },
    update: {},
    create: { tenantId: demo.id, name: "Admin User", email: "admin@demo.markit.app", role: "admin" },
  });

  const teacherDemo = await prisma.user.upsert({
    where: { tenantId_email: { tenantId: demo.id, email: "teacher@demo.markit.app" } },
    update: {},
    create: { tenantId: demo.id, name: "Teacher Demo", email: "teacher@demo.markit.app", role: "teacher" },
  });

  // ── Students ─────────────────────────────────────────
  const ghStudents = await Promise.all(
    [
      { firstName: "Liam", lastName: "Thompson", email: "liam.t@student.greenhill.edu.au" },
      { firstName: "Emma", lastName: "Nguyen", email: "emma.n@student.greenhill.edu.au" },
      { firstName: "Noah", lastName: "Patel", email: "noah.p@student.greenhill.edu.au" },
      { firstName: "Olivia", lastName: "Smith", email: "olivia.s@student.greenhill.edu.au" },
      { firstName: "Ethan", lastName: "Brown" },
      { firstName: "Ava", lastName: "Davis" },
      { firstName: "Lucas", lastName: "Martinez", email: "lucas.m@student.greenhill.edu.au" },
    ].map((s) =>
      prisma.student.create({
        data: { tenantId: greenhill.id, ...s },
      })
    )
  );

  const bvStudents = await Promise.all(
    [
      { firstName: "Mia", lastName: "Johnson", email: "mia.j@bayview.edu.au" },
      { firstName: "Jack", lastName: "Williams" },
      { firstName: "Charlotte", lastName: "Taylor" },
    ].map((s) =>
      prisma.student.create({
        data: { tenantId: bayview.id, ...s },
      })
    )
  );

  const demoStudents = await Promise.all(
    [
      { firstName: "Alex", lastName: "Demo", email: "alex@demo.markit.app" },
      { firstName: "Jordan", lastName: "Sample" },
      { firstName: "Riley", lastName: "Test" },
    ].map((s) =>
      prisma.student.create({
        data: { tenantId: demo.id, ...s },
      })
    )
  );

  // ── Classes ──────────────────────────────────────────
  const english101 = await prisma.class.create({
    data: {
      tenantId: greenhill.id,
      name: "English 101 — Term 1",
      description: "Introductory English for first-year students",
      teachers: { create: { teacherId: jamesWilson.id } },
    },
  });

  const mathA = await prisma.class.create({
    data: {
      tenantId: greenhill.id,
      name: "Mathematics A",
      description: "Foundation mathematics",
      teachers: { create: { teacherId: mariaGarcia.id } },
    },
  });

  const scienceBasics = await prisma.class.create({
    data: {
      tenantId: greenhill.id,
      name: "Science Basics",
      description: "General science introduction",
      teachers: { create: { teacherId: jamesWilson.id } },
    },
  });

  const artDesign = await prisma.class.create({
    data: {
      tenantId: bayview.id,
      name: "Art & Design",
      teachers: { create: { teacherId: lisaPark.id } },
    },
  });

  const businessStudies = await prisma.class.create({
    data: {
      tenantId: bayview.id,
      name: "Business Studies",
      teachers: { create: { teacherId: lisaPark.id } },
    },
  });

  const demoClass1 = await prisma.class.create({
    data: {
      tenantId: demo.id,
      name: "Demo Class 1",
      description: "A sample class for demonstration",
      teachers: { create: { teacherId: teacherDemo.id } },
    },
  });

  const demoClass2 = await prisma.class.create({
    data: {
      tenantId: demo.id,
      name: "Demo Class 2",
      teachers: { create: { teacherId: teacherDemo.id } },
    },
  });

  // ── Enrolments ───────────────────────────────────────
  const enrolments = [
    // English 101
    ...ghStudents.slice(0, 5).map((s) => ({ classId: english101.id, studentId: s.id })),
    // Mathematics A
    ...[ghStudents[0], ghStudents[2], ghStudents[5], ghStudents[6]].map((s) => ({ classId: mathA.id, studentId: s.id })),
    // Science Basics
    ...[ghStudents[1], ghStudents[3], ghStudents[4], ghStudents[5], ghStudents[6]].map((s) => ({ classId: scienceBasics.id, studentId: s.id })),
    // Art & Design
    ...bvStudents.map((s) => ({ classId: artDesign.id, studentId: s.id })),
    // Business Studies
    ...bvStudents.slice(0, 2).map((s) => ({ classId: businessStudies.id, studentId: s.id })),
    // Demo classes
    ...demoStudents.map((s) => ({ classId: demoClass1.id, studentId: s.id })),
    ...[demoStudents[0], demoStudents[2]].map((s) => ({ classId: demoClass2.id, studentId: s.id })),
  ];

  await prisma.classEnrolment.createMany({
    data: enrolments,
    skipDuplicates: true,
  });

  console.log(
    `Seeded: ${3} tenants, ${7} users, ${ghStudents.length + bvStudents.length + demoStudents.length} students, ${7} classes, ${enrolments.length} enrolments`
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
