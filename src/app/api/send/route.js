import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const fromEmail = process.env.FROM_EMAIL;
const toEmail = process.env.TO_EMAIL;

export async function POST(req) {
  const body = await req.json();
  const { name, email, message } = body;

  if (!process.env.RESEND_API_KEY || !fromEmail || !toEmail) {
    return NextResponse.json({ error: 'Email service is not configured' }, { status: 503 });
  }

  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      subject: `Portfolio contact from ${name}`,
      text: `Nombre: ${name}\nCorreo de: ${email}\n\n${message}`,
    });
    // Resend no lanza una excepción cuando rechaza el envío.
    if (error) {
      console.error('Resend rejected the email:', error.name, error.message);
      return NextResponse.json({ error: 'Unable to send email' }, { status: 502 });
    }
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Unable to send email' }, { status: 500 });
  }
}
