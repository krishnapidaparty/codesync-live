import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(request: NextRequest) {
  try {
    const { message, selectedCode, language, context } = await request.json()

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Build the prompt based on the request
    let systemPrompt = `You are an expert programming assistant helping with ${language} code. Provide clear, helpful, and accurate responses.`

    let userPrompt = message

    if (selectedCode) {
      userPrompt = `${message}\n\nSelected Code:\n\`\`\`${language}\n${selectedCode}\n\`\`\``
    }

    if (context) {
      userPrompt += `\n\nFull Code Context:\n\`\`\`${language}\n${context}\n\`\`\``
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: userPrompt
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    })

    const response = completion.choices[0]?.message?.content || 'No response from AI'

    return NextResponse.json({ response })
  } catch (error) {
    console.error('OpenAI API error:', error)
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    )
  }
}
