import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, message } = body

    // Validate input
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      )
    }

    // Placeholder: In production, you would send an email here
    // For now, we'll just log it and return success
    console.log('Contact form submission:', { name, email, message })

    // Simulate email sending
    // await sendEmail({
    //   to: 'contact@aegis.com',
    //   subject: `Contact Form: ${name}`,
    //   body: `From: ${email}\n\n${message}`,
    // })

    return NextResponse.json(
      { success: true, message: 'Message sent successfully' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    )
  }
}

