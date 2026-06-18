import { NextResponse } from "next/server"
import { extractText, getDocumentProxy } from "unpdf"

export const runtime = "nodejs"
export const maxDuration = 60

// Real PDF text extraction endpoint. Accepts a multipart/form-data upload with a
// "file" field, extracts the text from every page using unpdf (a serverless-safe
// PDF.js build), and returns the raw text plus page count for the pipeline to parse.
export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file")

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ success: false, error: "No file provided" }, { status: 400 })
    }

    if (file.type && file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { success: false, error: "Only PDF files can be parsed for text extraction" },
        { status: 415 },
      )
    }

    const buffer = new Uint8Array(await file.arrayBuffer())
    const pdf = await getDocumentProxy(buffer)
    const { text, totalPages } = await extractText(pdf, { mergePages: true })

    const cleanText = (Array.isArray(text) ? text.join("\n") : text).trim()

    return NextResponse.json({
      success: true,
      text: cleanText,
      pages: totalPages,
      characters: cleanText.length,
    })
  } catch (error) {
    console.log("[v0] PDF extraction error:", error instanceof Error ? error.message : error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to extract text from PDF",
      },
      { status: 500 },
    )
  }
}
