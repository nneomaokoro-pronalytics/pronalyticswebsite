export default function ClosingCta() {
  return (
    <section className="closing sec">
      <div className="wrap closing-stack rv">
        <h2 className="h2">Reading about it is not the same as being ready for it</h2>
        <p className="lede">
          If something here applies to your business and you are not sure where you stand, we will tell you. Book a
          30-minute compliance readiness review and we will map your current position against what the rules now
          require.
        </p>
        <div className="closing-actions">
          {' '}
          <a className="btn" href="/contact#message">
            Request a Demo{' '}
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>{' '}
          <a className="btn btn-ghost" href="#">
            Explore our products and services
          </a>{' '}
        </div>
      </div>
    </section>
  )
}
