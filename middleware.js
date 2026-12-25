import { clerkClient, clerkMiddleware } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { familyCookiesAllowAccess } from './lib/familySession'
import { canReadEarlyLesson, isEarlyLesson } from './lib/earlyLessonAccess'
import { normalizeLessonPath } from './data/lessonStatus'

const MOBIN_COOKIE = 'mobin_session'

// Der Middleware-Header stellt den aktuellen Pfad für serverseitige
// Lernzugriffs-Gates bereit. Öffentliche Rechner bleiben davon ausgenommen.
// /mobin/* accepts the member session or the authenticated Jaminova owner.
export default clerkMiddleware(async (auth, request) => {
  const { pathname } = request.nextUrl

  if ((pathname === '/mobin' || pathname.startsWith('/mobin/')) && !pathname.startsWith('/mobin/login')) {
    const secret = process.env.MOBIN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET
    const ownerSecret = process.env.ANDARUN_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET

    if (!familyCookiesAllowAccess(request.cookies, MOBIN_COOKIE, secret, ownerSecret)) {
      const loginUrl = new URL('/mobin/login', request.url)
      if (pathname === '/mobin/english/klassenarbeit/16-dezember') loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  const requestHeaders = new Headers(request.headers)
  let path
  try {
    path = normalizeLessonPath(decodeURIComponent(pathname))
  } catch {
    return new NextResponse(null, { status: 400 })
  }
  const early = isEarlyLesson(path)
  requestHeaders.set('x-radyar-pathname', early ? path : pathname)
  // Check every navigation, including RSC requests that reuse a parent layout.
  if (early) {
    const { userId } = await auth()
    const user = userId ? await (await clerkClient()).users.getUser(userId) : null
    const options = { request: { headers: requestHeaders } }
    const locked = request.nextUrl.clone()
    locked.pathname = '/lesson-preview'
    const response = canReadEarlyLesson(user, path)
      ? NextResponse.next(options)
      : NextResponse.rewrite(locked, options)
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('X-Robots-Tag', 'noindex, noarchive')
    return response
  }
  return NextResponse.next({ request: { headers: requestHeaders } })
})

export const config = {
  matcher: [
    // Public standalone tools and self-managed learning pages bypass Clerk middleware entirely.
    // Also skip Next.js internals and all static files.
    '/((?!(?:rechner|prostata-psa|pi-rads|kaiser-score|padua-rechner|fleischner|node-rads|khk-vortestwahrscheinlichkeit|digitda|exam|andarun|mobin/kaenguru)(?:/|$)|api/(?:digitda|personal-calendar|andarun|mobin/kaenguru)(?:/|$)|_next|educational/lung-atlas-v2/(?:lungenatlas\\.pdf|manifest\\.json|(?:labels|model|territories|segments3d-av|arteries)\\.gz)(?:$|\\?)|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|wav|mp3|m4a|ogg|aac|flac|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/api/((?!(?:digitda|personal-calendar|andarun|mobin/kaenguru)(?:/|$)).*)',
    '/trpc(.*)',
  ],
}
