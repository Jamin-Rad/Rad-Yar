export { generateLessonMetadata as generateMetadata } from '@/lib/lessonMetadata'

import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LearningAccessGate from '@/components/LearningAccessGate'

export default function LowerLimbArteryLayout({ children }) {
  return <><Navbar /><LearningAccessGate>{children}</LearningAccessGate><Footer /></>
}
