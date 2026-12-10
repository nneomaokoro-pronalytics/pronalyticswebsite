import FormGuard from '@/components/forms/FormGuard'

export default function Newsletter() {
  return (
    <section className="newsletter sec">
      <div className="wrap nl-grid">
        <div className="rv">
          <h2 className="h2">Get the change before it reaches your deadline</h2>
          <p className="lede">
            Regulatory deadlines rarely arrive with warning. We send a short email when something changes that affects
            the organizations we work with: a new mandate, a moved deadline, enforcement that has started. No marketing
            and no filler.
          </p>
        </div>
        <div className="rv">
          <form className="nl-form" id="nl-form" method="post" action="/forms/newsletter" noValidate>
            {' '}
            <label htmlFor="nl-email">Work email</label>{' '}
            <div className="nl-row">
              {' '}
              <input
                id="nl-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={200}
                placeholder="you@company.com"
                required
              />{' '}
              <button className="btn btn-gold" type="submit">
                Subscribe
              </button>{' '}
            </div>{' '}
            <FormGuard />
            <small id="nl-note">We never share your address, and you can unsubscribe at any time.</small>{' '}
          </form>
          <div className="nl-done" id="nl-done" hidden>
            <i>&#10003;</i>
            <p>
              <b>You are subscribed.</b>We will only write when something changes that you need to act on.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
