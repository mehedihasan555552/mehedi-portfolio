import { call } from './api'
import { attempt } from './toast'

/** A fresh page load, so nothing of the admin stays behind in memory. */
export async function signOut() {
  if (await attempt(() => call('POST', '/logout'))) location.assign('/admin')
}
