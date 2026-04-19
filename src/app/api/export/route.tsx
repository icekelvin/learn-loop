import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { Page, Text, View, Document, StyleSheet, pdf } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 40, fontSize: 11, fontFamily: "Helvetica" },
  title: { fontSize: 20, textAlign: "center", marginBottom: 20, fontWeight: "bold" },
  question: { fontSize: 12, marginBottom: 6 },
  answer: { fontSize: 11, color: "#16a34a", marginBottom: 6, marginTop: 4 },
  analysis: { fontSize: 11, color: "#2563eb", marginBottom: 12 },
  separator: { borderBottomWidth: 1, borderBottomColor: "#e5e7eb", marginVertical: 10 },
  tagContainer: { flexDirection: "row", gap: 6, marginBottom: 6 },
  tag: { fontSize: 9, paddingHorizontal: 4, paddingVertical: 1, borderRadius: 2 },
  sectionTitle: { fontSize: 14, fontWeight: "bold", marginBottom: 10, marginTop: 16 },
});

export async function POST(req: NextRequest) {
  const { subjectId, difficulty, includeAnswers } = await req.json();

  const where: Record<string, unknown> = {};
  if (subjectId) where.subjectId = subjectId;
  if (difficulty) where.difficulty = difficulty;

  const mistakes = await db.mistake.findMany({
    where,
    include: { subject: true },
    orderBy: { createdAt: "desc" },
  });

  if (mistakes.length === 0) {
    return NextResponse.json({ error: "No mistakes found" }, { status: 400 });
  }

  const doc = (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.title}>错题本 - {mistakes[0].subject.name}</Text>
        {mistakes.map((m, i) => {
          const images: string[] = JSON.parse(m.images || "[]");
          return (
            <View key={m.id}>
              {i > 0 && <View style={styles.separator} />}
              <View style={styles.tagContainer}>
                <Text style={[styles.tag, { backgroundColor: m.subject.color, color: "#fff" }]}>
                  {m.subject.name}
                </Text>
                <Text style={[styles.tag, { backgroundColor: "#f3f4f6" }]}>
                  {m.difficulty === "easy" ? "简单" : m.difficulty === "hard" ? "困难" : "中等"}
                </Text>
                {m.knowledgePoint && (
                  <Text style={[styles.tag, { backgroundColor: "#dbeafe", color: "#2563eb" }]}>
                    {m.knowledgePoint}
                  </Text>
                )}
              </View>
              <Text style={styles.question}>
                {i + 1}. {m.content}
              </Text>
              {includeAnswers && m.answer && <Text style={styles.answer}>答案：{m.answer}</Text>}
              {includeAnswers && m.analysis && <Text style={styles.analysis}>解析：{m.analysis}</Text>}
            </View>
          );
        })}
      </Page>
    </Document>
  );

  const buffer = await pdf(doc).toBuffer();

  return new NextResponse(buffer as unknown as BodyInit, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="mistakes-${Date.now()}.pdf"`,
    },
  });
}
