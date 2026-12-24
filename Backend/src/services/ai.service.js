const { GoogleGenAI } = require("@google/genai")
const { z } = require("zod")
const puppeteer = require("puppeteer")

const ai = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })

const MODEL_NAME = "gemini-3.5-flash-lite"

const questionSchema = z.object({
    question: z.string().describe("Interview question"),
    intention: z.string().describe("Why the interviewer asks this"),
    answer: z.string().describe("How to answer and what points to cover")
})

const interviewReportSchema = z.object({
    title: z.string().describe("Job title"),
    matchScore: z.number().describe("Profile match score from 0 to 100"),
    technicalQuestions: z.array(questionSchema),
    behavioralQuestions: z.array(questionSchema),
    skillGaps: z.array(z.object({
        skill: z.string(),
        severity: z.enum(["low", "medium", "high"])
    })),
    preparationPlan: z.array(z.object({
        day: z.number().describe("Day number starting from 1"),
        focus: z.string(),
        tasks: z.array(z.string())
    }))
})

const resumePdfSchema = z.object({
    html: z.string().describe("Complete HTML of the resume")
})

async function askAi(prompt, schema) {
    const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: z.toJSONSchema(schema)
        }
    })
    return JSON.parse(response.text)
}

async function generateInterviewReport({ resume, selfDescription, jobDescription }) {
    const prompt = `Generate an interview preparation report for this candidate.
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}`

    return askAi(prompt, interviewReportSchema)
}

async function generateResumePdf({ resume, selfDescription, jobDescription }) {
    const prompt = `Write a simple, professional, ATS friendly resume (1-2 pages) as HTML, tailored to the job.
Use only facts given about the candidate. Do not invent experience, skills or numbers.
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}`

    const { html } = await askAi(prompt, resumePdfSchema)

    const browser = await puppeteer.launch()
    try {
        const page = await browser.newPage()
        await page.setContent(html, { waitUntil: "networkidle0" })
        return await page.pdf({
            format: "A4",
            margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" }
        })
    } finally {
        await browser.close()
    }
}

module.exports = { generateInterviewReport, generateResumePdf }