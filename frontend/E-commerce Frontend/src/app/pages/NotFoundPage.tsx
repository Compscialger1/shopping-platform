import EmptyState from '@/app/components/feedback/EmptyState'
import { ButtonLink } from '@/app/components/ui/Button'
import MainContainer from '@/app/components/layout/MainContainer'

export default function NotFoundPage() {
  return (
    <MainContainer className="py-10">
      <EmptyState
        title="Page not found"
        description="The page you're looking for doesn't exist or has moved."
        action={<ButtonLink to="/">Back to home</ButtonLink>}
      />
    </MainContainer>
  )
}
