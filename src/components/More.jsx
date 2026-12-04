export default function More({ cloudOn, missing, domain, appCheck, authErr, user, sync, onSignIn, onSignOut, inst, onHint, onClear }) {
  return (<div className="gal"><header><h1>More<small>Account and settings</small></h1></header>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>Google account</h3>
      {!cloudOn && <><p className="note">Google sign-in is not switched on in this copy of the app. These Firebase settings are empty: <b>{missing.join(', ')}</b>. Add them (README → “Google sign-in”), then build again.</p>
        <p className="note">On GitHub they must be under <b>Settings → Secrets and variables → Actions → Variables</b> (or Secrets), and the workflow must be run again after adding them.</p></>}
      {cloudOn && !user && <><p className="note">Sign in to back up your edits, open them on any device and use Gemini AI inside the editor.</p><button className="p" onClick={onSignIn}>Sign in with Google</button></>}
      {cloudOn && user && <><p>Signed in as <b>{user.name || user.email}</b></p><p className="note">{sync || 'Cloud backup is on.'}</p><button onClick={onSignOut}>Sign out</button></>}
      {authErr && <p className="aierr">{authErr}</p>}
      {cloudOn && <details className="aikey"><summary>Sign-in details</summary>
        <p className="note">Allowed domain to add in Firebase → Authentication → Settings → Authorized domains: <b>{location.hostname}</b><br />Firebase auth domain: {domain}<br />App Check (needed for Gemini via account): {appCheck ? 'reCAPTCHA key set' : 'not set'}</p></details>}
    </section>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>Gemini AI</h3>
      <p className="note">Open any design, then tap <b>🤖 AI</b> at the bottom of the editor. Edit a photo with ready-made ideas or your own prompt. It works after Google sign-in, or with your own Gemini key.</p></section>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>App</h3>
      {inst.canInstall && <button className="p" onClick={inst.install}>Install app</button>}
      {inst.showIosHint && <button onClick={onHint}>How to install on iPhone</button>}
      {!inst.canInstall && !inst.showIosHint && <p className="note">Install it from your browser menu → “Install app” / “Add to Home screen”.</p>}
    </section>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>Privacy</h3><p className="note">Photos stay on your device. Only if you sign in, a reduced copy of your projects is saved to your own cloud space. If you use Gemini AI, the photo you choose to edit is sent to Google’s Gemini service when you tap Edit. No ads, no watermark.</p>
      <button onClick={onClear}>Remove all saved data from this phone</button></section>
  </div>);
}
