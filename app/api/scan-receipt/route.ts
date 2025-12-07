import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { image, isPDF } = await request.json()

    const systemPrompt = isPDF
      ? "You are a financial document analyzer. Extract ALL expenses and income from this PDF document (invoice, bank statement, receipt). Return ONLY a JSON object with an 'expenses' array, where each item has: title (string), amount (number, positive for income, negative for expenses), type (either 'income' or 'expense'), category (string from: Groceries, Dining, Transportation, Entertainment, Shopping, Bills, Health, Travel, Salary, Freelance, Investment, Other). Return ONLY valid JSON, no markdown, no explanation."
      : "You are a receipt scanner. Extract key information from receipts and return ONLY a JSON object with these exact fields: merchant (string), amount (number), category (string from: Groceries, Dining, Transportation, Entertainment, Shopping, Bills, Health, Travel, Other), date (ISO string). Return ONLY valid JSON, no markdown, no explanation."

    const userPrompt = isPDF
      ? "Analyze this PDF document and extract ALL transactions. For each transaction, identify if it's income or expense, the merchant/description, amount, and category. Return as JSON with expenses array."
      : "Analyze this receipt image and extract merchant name, total amount, category, and date. Return only JSON."

    const response = await fetch("https://llm.blackbox.ai/chat/completions", {
      method: "POST",
      headers: {
        customerId: "cus_T6LCeI5XUKRpeo",
        "Content-Type": "application/json",
        Authorization: "Bearer xxx",
      },
      body: JSON.stringify({
        model: "openrouter/claude-sonnet-4",
        messages: [
          {
            role: "system",
            content: systemPrompt,
          },
          {
            role: "user",
            content: isPDF
              ? [
                  {
                    type: "text",
                    text: userPrompt,
                  },
                  {
                    type: "file",
                    file: {
                      filename: "document.pdf",
                      file_data: image,
                    },
                  },
                ]
              : [
                  {
                    type: "text",
                    text: userPrompt,
                  },
                  {
                    type: "image_url",
                    image_url: {
                      url: image,
                    },
                  },
                ],
          },
        ],
        max_tokens: 2000,
      }),
    })

    const data = await response.json()
    console.log("[v0] AI Response:", data)

    if (data.choices?.[0]?.message?.content) {
      let content = data.choices[0].message.content.trim()

      if (content.startsWith("```json")) {
        content = content.replace(/```json\n?/g, "").replace(/```\n?/g, "")
      } else if (content.startsWith("```")) {
        content = content.replace(/```\n?/g, "")
      }

      const parsed = JSON.parse(content)

      if (isPDF && parsed.expenses && Array.isArray(parsed.expenses)) {
        return NextResponse.json({
          success: true,
          expenses: parsed.expenses.map((exp: any) => ({
            title: exp.title || "Unknown",
            amount: Math.abs(exp.amount || 0).toString(),
            type: exp.type || "expense",
            category: exp.category || "Uncategorized",
          })),
        })
      }

      // Single receipt image
      return NextResponse.json({
        success: true,
        merchant: parsed.merchant || "Unknown",
        amount: parsed.amount || 0,
        category: parsed.category || "Uncategorized",
        date: parsed.date || new Date().toISOString(),
      })
    }

    return NextResponse.json({
      success: false,
      error: "Failed to parse document",
    })
  } catch (error) {
    console.error("[v0] Document scan error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    })
  }
}
