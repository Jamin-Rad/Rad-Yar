import { currentUser } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { hasCopyAllowedEmail } from '@/lib/copyPermission'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE, safeEqual } from '@/lib/adminAuth'

export async function GET() {
  const user = await currentUser()
  const token = (await cookies()).get(ADMIN_COOKIE)?.value
  const adminSession = !!token && safeEqual(token, process.env.ADMIN_SESSION_SECRET)
  const canCopy = adminSession || hasCopyAllowedEmail(user?.emailAddresses)

  return NextResponse.json({ userId: user?.id ?? null, canCopy, adminSession }, { headers: { 'Cache-Control': 'private, no-store' } })
}
