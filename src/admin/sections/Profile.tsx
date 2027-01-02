'use client'
import { EditorFrame } from '../Editor'
import { Area, checkFigures, Figures, Picture, Text } from '../fields'
import { useAdmin } from '../store'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Profile() {
  const { state, saveProfile } = useAdmin()
  return (
    <EditorFrame
      id="profile"
      kind="profile"
      saved={state.content.profile}
      heading={() => 'Profile'}
      page="/"
      check={p => ({
        firstName: p.firstName.trim() ? '' : 'Enter your first name.',
        lastName: p.lastName.trim() ? '' : 'Enter your last name.',
        name: p.name.trim() ? '' : 'Enter your full name.',
        aboutQuote: p.aboutQuote.trim() ? '' : 'This is the first sentence people read. It cannot be empty.',
        currentRole: p.currentRole.trim() ? '' : 'Enter what you do now.',
        aboutTitle: p.aboutTitle.trim() ? '' : 'Give this part a heading.',
        aboutBio1: p.aboutBio1.trim() ? '' : 'Write at least one paragraph about yourself.',
        stats: checkFigures(p.stats),
        heroBio: p.heroBio.trim() ? '' : 'Search engines show this text. It cannot be empty.',
        email: EMAIL.test(p.email.trim()) ? '' : 'Enter a full email address, like name@company.com.',
      })}
      save={saveProfile}
    >
      {({ bind }) => (
        <>
          <section className="group">
            <header>
              <h2>First screen</h2>
              <p>What everybody sees first.</p>
            </header>
            <div className="group-fields">
              <Text {...bind('firstName')} label="First name" autoComplete="given-name" />
              <Text {...bind('lastName')} label="Last name" autoComplete="family-name" />
              <Text {...bind('name')} label="Full name" hint="In the footer and under your articles." autoComplete="name" className="wide" />
              <Area {...bind('aboutQuote')} label="Your sentence" hint="The large text next to your name." rows={2} className="wide" />
              <Picture {...bind('avatarImage')} label="Portrait" hint="Square, with your face in the middle. The site shows it in a round opening." fixed />
            </div>
          </section>

          <section className="group">
            <header>
              <h2>What you do now</h2>
              <p>Under your sentence, and in the facts about you.</p>
            </header>
            <div className="group-fields">
              <Text {...bind('currentRole')} label="Role" autoComplete="organization-title" />
              <Text {...bind('currentCompany')} label="Company" autoComplete="organization" optional />
              <Text {...bind('currentCompanyUrl')} label="Company’s website" type="url" inputMode="url" placeholder="https://" optional />
              <Text {...bind('companyBadge')} label="Also" hint="A second thing you do." optional />
            </div>
          </section>

          <section className="group">
            <header>
              <h2>About you</h2>
              <p>The part below the first screen.</p>
            </header>
            <div className="group-fields">
              <Text {...bind('aboutTitle')} label="Heading" />
              <Text {...bind('aboutHighlight')} label="End of the heading" hint="Follows on the same line." optional />
              <Area {...bind('aboutBio1')} label="First paragraph" hint="In larger letters." rows={4} className="wide" />
              <Area {...bind('aboutBio2')} label="Second paragraph" rows={4} className="wide" optional />
              <Figures {...bind('stats')} label="Figures" hint="In the list of facts, such as years of experience." optional />
            </div>
          </section>

          <section className="group">
            <header>
              <h2>How to reach you</h2>
              <p>Next to the contact form.</p>
            </header>
            <div className="group-fields">
              <Text {...bind('email')} label="Email" type="email" inputMode="email" autoComplete="email" />
              <Text {...bind('location')} label="Based in" optional />
              <Text {...bind('phonePrimary')} label="Phone" hint="Only for you. The site never shows it." type="tel" inputMode="tel" autoComplete="tel" optional />
              <Text {...bind('phoneSecondary')} label="Second phone" hint="Only for you as well." type="tel" inputMode="tel" optional />
              <Text {...bind('address')} label="Address" className="wide" optional />
            </div>
          </section>

          <section className="group">
            <header>
              <h2>Links</h2>
              <p>In the footer. An empty one is left out.</p>
            </header>
            <div className="group-fields">
              <Text {...bind('linkedin')} label="LinkedIn" type="url" inputMode="url" placeholder="https://" optional />
              <Text {...bind('github')} label="GitHub" type="url" inputMode="url" placeholder="https://" optional />
              <Text {...bind('twitter')} label="X" type="url" inputMode="url" placeholder="https://" optional />
              <Text {...bind('facebook')} label="Facebook" type="url" inputMode="url" placeholder="https://" optional />
            </div>
          </section>

          <section className="group">
            <header>
              <h2>Search engines</h2>
              <p>Not on the page itself.</p>
            </header>
            <div className="group-fields">
              <Area {...bind('heroBio')} label="Description" ideal={160} hint="Under the site’s name in search results." rows={3} className="wide" />
            </div>
          </section>
        </>
      )}
    </EditorFrame>
  )
}
