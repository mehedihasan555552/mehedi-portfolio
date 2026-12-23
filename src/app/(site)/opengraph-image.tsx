import { getPortfolio } from '@/lib/content'
import { shareImage, shareSize } from '@/lib/share-image'

export const alt = 'Mehedi Hasan, Senior LLM Engineer'
export const size = shareSize
export const contentType = 'image/png'

export default async function Image() {
  const { profile } = await getPortfolio()
  return shareImage({ title: `${profile.firstName} ${profile.lastName}`, note: profile.aboutQuote })
}
