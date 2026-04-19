-- CreateTable
CREATE TABLE "AiAnalysis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mistakeId" TEXT NOT NULL,
    "errorAnalysis" TEXT NOT NULL DEFAULT '',
    "knowledgePoints" TEXT NOT NULL DEFAULT '[]',
    "suggestion" TEXT NOT NULL DEFAULT '',
    "similarTopics" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AiAnalysis_mistakeId_fkey" FOREIGN KEY ("mistakeId") REFERENCES "Mistake" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ClozeCard" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mistakeId" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "clozes" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ClozeCard_mistakeId_fkey" FOREIGN KEY ("mistakeId") REFERENCES "Mistake" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ImageOverlay" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mistakeId" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "blocks" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ImageOverlay_mistakeId_fkey" FOREIGN KEY ("mistakeId") REFERENCES "Mistake" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "AiAnalysis_mistakeId_key" ON "AiAnalysis"("mistakeId");
