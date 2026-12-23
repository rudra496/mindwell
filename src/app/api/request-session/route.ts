import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { hasOnlyKeys, isBoundedString, isEmailAddress, isRecord } from '@/lib/api-validation'

/**
 * Session-request endpoint.
 *
 * Sends a REAL email to the MindWell team via Resend and reports the TRUE
 * outcome. Previously this swallowed Resend errors and returned `success`
 * while sending from an unverified sandbox address — so a student (possibly in
 * distress) requesting a psychologist session could be silently dropped. Now
 * mirrors the contact endpoint: honest 503/502, verified-domain sender, and a
 * bounded (non-leaking) best-effort rate limit.
 */
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

const SESSION_TO = process.env.CONTACT_EMAIL || 'contactmindwellorg@gmail.com'
const SESSION_FROM = process.env.RESEND_FROM || 'MindWell <onboarding@resend.dev>'

const MAX_EMAIL = 254
const MAX_NAME = 100
const MAX_UNIVERSITY_NAME = 200
const MAX_MESSAGE = 500
const ALLOWED_FIELDS = [
  'fullName', 'email', 'isBangladeshiStudent', 'universityName',
  'primaryConcern', 'sessionFormat', 'message',
]

// Best-effort, email-keyed rate limit: N requests per window per email.
// NOTE: serverless instances are ephemeral, so this is not a hard guarantee;
// the durable solution is Vercel Firewall / Upstash. The Map is capped to
// avoid unbounded growth across warm requests (the old version leaked).
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX) || 3
const RATE_LIMIT_WINDOW_MS = (Number(process.env.RATE_LIMIT_WINDOW) || 86400) * 1000
const RATE_LIMIT_MAP_MAX_ENTRIES = 1000
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function rateLimitAllowed(key: string): boolean {
  const now = Date.now()
  if (rateLimitMap.size > RATE_LIMIT_MAP_MAX_ENTRIES) rateLimitMap.clear()
  const entry = rateLimitMap.get(key)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    return true
  }
  entry.count += 1
  return entry.count <= RATE_LIMIT_MAX
}

function getClientIp(request: NextRequest): string {
  const ip = request.headers.get('x-real-ip')?.trim()
    || request.headers.get('x-forwarded-for')?.split(',')[0].trim()
  return ip && ip.length <= 64 ? ip : 'unknown'
}

function fail(message: string, status: number) {
  return NextResponse.json({ success: false, error: message }, { status })
}

export async function POST(request: NextRequest) {
  try {
    const contentLengthHeader = request.headers.get('content-length')
    const contentLength = contentLengthHeader ? Number(contentLengthHeader) : 0
    if (!Number.isFinite(contentLength) || contentLength < 0) {
      return fail('Invalid content length.', 400)
    }
    if (contentLength > 64 * 1024) return fail('Request too large.', 413)

    let rawBody: string
    try {
      rawBody = await request.text()
    } catch {
      return fail('Invalid request body.', 400)
    }
    if (new TextEncoder().encode(rawBody).byteLength > 64 * 1024) {
      return fail('Request too large.', 413)
    }

    let body: unknown
    try {
      body = JSON.parse(rawBody)
    } catch {
      return fail('Invalid request body.', 400)
    }

    if (!isRecord(body) || !hasOnlyKeys(body, ALLOWED_FIELDS)) {
      return fail('Invalid request body.', 400)
    }

    const { fullName, email, isBangladeshiStudent, universityName, primaryConcern, sessionFormat, message } = body

    if (!isEmailAddress(email) || !isBoundedString(isBangladeshiStudent, 3)
      || !isBoundedString(primaryConcern, 40) || !isBoundedString(sessionFormat, 20)) {
      return fail('Missing required fields.', 400)
    }
    if (email.length > MAX_EMAIL) {
      return fail('Invalid email address.', 400)
    }
    if (isBangladeshiStudent !== 'yes' && isBangladeshiStudent !== 'no') {
      return fail('Invalid student status.', 400)
    }
    if (typeof primaryConcern !== 'string' || !Object.hasOwn({
      anxiety: true,
      depression: true,
      trauma: true,
      relationship: true,
      academic: true,
      other: true,
    }, primaryConcern)) {
      return fail('Invalid primary concern.', 400)
    }
    if (typeof sessionFormat !== 'string' || !Object.hasOwn({ video: true, audio: true, text: true }, sessionFormat)) {
      return fail('Invalid session format.', 400)
    }
    if (fullName !== undefined && !isBoundedString(fullName, MAX_NAME, true)) {
      return fail('Name is too long or invalid.', 400)
    }
    if (isBangladeshiStudent === 'yes' && !isBoundedString(universityName, MAX_UNIVERSITY_NAME)) {
      return fail('University name is required and must be within the allowed length.', 400)
    }
    if (universityName !== undefined && !isBoundedString(universityName, MAX_UNIVERSITY_NAME, true)) {
      return fail('University name is too long or invalid.', 400)
    }
    if (message !== undefined && !isBoundedString(message, MAX_MESSAGE, true)) {
      return fail('Message is too long.', 400)
    }

    if (!rateLimitAllowed(`email:${email.toLowerCase()}`)
      || !rateLimitAllowed(`ip:${getClientIp(request)}`)) {
      return fail('You have reached the request limit. Please try again later.', 429)
    }

    if (!resend) {
      console.warn('Session request submitted but RESEND_API_KEY is not configured.')
      return NextResponse.json(
        {
          success: false,
          error: `Request delivery is not configured right now. Please email us directly at ${SESSION_TO}.`,
        },
        { status: 503 },
      )
    }

    const concernLabels: Record<string, string> = {
      anxiety: 'Anxiety',
      depression: 'Depression',
      trauma: 'Trauma',
      relationship: 'Relationship Issues',
      academic: 'Academic Stress',
      other: 'Other',
    }
    const formatLabels: Record<string, string> = {
      video: 'Video Call',
      audio: 'Audio Call',
      text: 'Text Chat',
    }

    const subject = '[MindWell] New session request'
    const text = [
      'New Session Request — MindWell Platform',
      '========================================',
      '',
      `Name: ${fullName || 'Not provided'}`,
      `Email: ${email}`,
      '',
      'Student Status:',
      `Bangladeshi University Student: ${isBangladeshiStudent === 'yes' ? 'Yes' : 'No'}`,
      ...(isBangladeshiStudent === 'yes' ? [`University: ${universityName || 'Not provided'}`] : []),
      '',
      'Session Details:',
      `Primary Concern: ${concernLabels[primaryConcern] || primaryConcern}`,
      `Preferred Format: ${formatLabels[sessionFormat] || sessionFormat}`,
      '',
      message ? `Additional Message:\n${message}` : 'No additional message provided.',
      '',
      `Submitted: ${new Date().toISOString()}`,
      '========================================',
      'Please respond to this request within 48 hours.',
    ].join('\n')

    try {
      const { error } = await resend.emails.send({
        from: SESSION_FROM,
        to: SESSION_TO,
        replyTo: email,
        subject,
        text,
      })
      if (error) {
        console.error('Resend rejected session-request email:', error)
        return fail('We could not send your request. Please try again later.', 502)
      }
    } catch (sendError) {
      console.error('Resend send threw for session request:', sendError)
      return fail('We could not send your request. Please try again later.', 502)
    }

    return NextResponse.json(
      { success: true, message: 'Your request has been sent. You will receive a response within 48 hours.' },
      { status: 200 },
    )
  } catch (error) {
    console.error('Error processing session request:', error)
    return NextResponse.json(
      { success: false, error: 'Something went wrong. Please try again later.' },
      { status: 500 },
    )
  }
}
