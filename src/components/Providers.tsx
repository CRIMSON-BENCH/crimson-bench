import { ClerkProvider } from '@clerk/nextjs'
import { CLERK_ENABLED } from '@/lib/app'
import ReferralCapture from '@/components/ReferralCapture'

/** Wrap the app in ClerkProvider only when Clerk keys are configured. Without them the
 *  public site still renders (auth UI is hidden), so the build never requires secrets.
 *  ReferralCapture mounts in both paths so inbound ?ref codes are always captured (§3.10). */
export default function Providers({ children }: { children: React.ReactNode }) {
  if (!CLERK_ENABLED)
    return (
      <>
        <ReferralCapture />
        {children}
      </>
    )
  return (
    <ClerkProvider>
      <ReferralCapture />
      {children}
    </ClerkProvider>
  )
}
