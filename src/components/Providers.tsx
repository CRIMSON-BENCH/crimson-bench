import { ClerkProvider } from '@clerk/nextjs'
import { CLERK_ENABLED } from '@/lib/app'

/** Wrap the app in ClerkProvider only when Clerk keys are configured. Without them the
 *  public site still renders (auth UI is hidden), so the build never requires secrets. */
export default function Providers({ children }: { children: React.ReactNode }) {
  if (!CLERK_ENABLED) return <>{children}</>
  return <ClerkProvider>{children}</ClerkProvider>
}
