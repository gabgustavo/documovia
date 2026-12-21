import { connect as connectTcp, type Socket } from 'node:net'
import { connect as connectTls, type TLSSocket } from 'node:tls'

import { authEnvironment, smtpConfigured } from './config'

interface MailMessage {
  to: string
  subject: string
  text: string
}

type Connection = Socket | TLSSocket

const RESPONSE_LIMIT = 64 * 1024

function readReply(socket: Connection): Promise<string> {
  return new Promise((resolve, reject) => {
    let buffer = ''
    const lines: string[] = []

    const cleanup = () => {
      socket.off('data', onData)
      socket.off('error', onError)
      socket.off('timeout', onTimeout)
    }
    const onError = (error: Error) => {
      cleanup()
      reject(error)
    }
    const onTimeout = () => {
      cleanup()
      reject(new Error('SMTP operation timed out'))
    }
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString('utf8')
      if (buffer.length > RESPONSE_LIMIT) {
        cleanup()
        reject(new Error('SMTP response too large'))
        return
      }
      for (;;) {
        const end = buffer.indexOf('\r\n')
        if (end === -1) break
        const line = buffer.slice(0, end)
        buffer = buffer.slice(end + 2)
        lines.push(line)
        if (line[3] !== ' ') continue
        cleanup()
        const code = Number(line.slice(0, 3))
        if (code >= 400) {
          reject(new Error(`SMTP command rejected with status ${code}`))
          return
        }
        resolve(lines.join('\n'))
        return
      }
    }

    socket.on('data', onData)
    socket.once('error', onError)
    socket.once('timeout', onTimeout)
  })
}

async function command(socket: Connection, line: string): Promise<string> {
  socket.write(`${line}\r\n`)
  return readReply(socket)
}

function encodeHeader(value: string): string {
  if (/^[\x20-\x7e]*$/.test(value)) return value
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`
}

/** Builds a `From` header value, adding the display name when configured. */
function formatFrom(fromName: string, from: string): string {
  if (!fromName) return from
  return `${encodeHeader(fromName)} <${from}>`
}

function assertNoHeaderInjection(value: string): void {
  if (/[\r\n]/.test(value)) {
    throw new Error('Invalid newline in SMTP header')
  }
}

/** Minimal SMTP sender using only Node built-ins, used for auth emails. */
export async function sendAuthEmail(message: MailMessage): Promise<void> {
  if (!smtpConfigured) {
    throw new Error('SMTP is not configured')
  }
  const { host, port, user, password, from, fromName } = authEnvironment.smtp
  assertNoHeaderInjection(from)
  assertNoHeaderInjection(fromName)
  assertNoHeaderInjection(message.to)
  assertNoHeaderInjection(message.subject)

  const implicitTls = port === 465
  let socket: Connection = implicitTls
    ? connectTls({ host, port, servername: host })
    : connectTcp({ host, port })
  socket.setTimeout(10_000)

  try {
    await readReply(socket)
    let hello = await command(socket, `EHLO ${host}`)
    if (!implicitTls && hello.includes('STARTTLS')) {
      await command(socket, 'STARTTLS')
      const secure = connectTls({ socket: socket as Socket, servername: host })
      secure.setTimeout(10_000)
      await new Promise<void>((resolve, reject) => {
        secure.once('secureConnect', resolve)
        secure.once('error', reject)
      })
      socket = secure
      hello = await command(socket, `EHLO ${host}`)
    } else if (user && !implicitTls) {
      throw new Error(
        'Refusing to send SMTP credentials over an unencrypted connection',
      )
    }

    if (user && password) {
      const credentials = Buffer.from(
        `\0${user}\0${password}`,
        'utf8',
      ).toString('base64')
      await command(socket, `AUTH PLAIN ${credentials}`)
    }

    await command(socket, `MAIL FROM:<${from}>`)
    await command(socket, `RCPT TO:<${message.to}>`)
    await command(socket, 'DATA')

    const body = message.text.replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..')
    const payload = [
      `From: ${formatFrom(fromName, from)}`,
      `To: ${message.to}`,
      `Subject: ${encodeHeader(message.subject)}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: 8bit',
      '',
      body,
      '.',
    ].join('\r\n')
    socket.write(`${payload}\r\n`)
    await readReply(socket)
    await command(socket, 'QUIT')
  } finally {
    socket.end()
    socket.destroy()
  }
}
