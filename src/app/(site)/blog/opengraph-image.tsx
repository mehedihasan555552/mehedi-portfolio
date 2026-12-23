import { shareImage, shareSize } from '@/lib/share-image'

export const alt = 'Writing on AI engineering by Mehedi Hasan'
export const size = shareSize
export const contentType = 'image/png'

export default function Image() {
  return shareImage({
    title: 'Writing on AI engineering',
    note: 'Agents, retrieval, evaluation, guardrails and the Python backends underneath',
    drawing: 'hybrid-rag-knowledge-mesh',
  })
}
