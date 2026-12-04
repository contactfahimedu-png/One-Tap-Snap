export default function More({ cloudOn, user, sync, onSignIn, onSignOut, inst, onHint, onClear }) {
  return (<div className="gal"><header><h1>More<small>Account and settings</small></h1></header>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>Google account</h3>
      {!cloudOn && <p className="note">Your work is already saved on this phone. Sign-in with Google (backup on all your devices) turns on after the Firebase setup in the README.</p>}
      {cloudOn && !user && <><p className="note">Sign in to back up your edits and open them on any device.</p><button className="p" onClick={onSignIn}>Sign in with Google</button></>}
      {cloudOn && user && <><p>Signed in as <b>{user.name || user.email}</b></p><p className="note">{sync || 'Cloud backup is on.'}</p><button onClick={onSignOut}>Sign out</button></>}
    </section>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>App</h3>
      {inst.canInstall && <button className="p" onClick={inst.install}>Install app</button>}
      {inst.showIosHint && <button onClick={onHint}>How to install on iPhone</button>}
      {!inst.canInstall && !inst.showIosHint && <p className="note">Install it from your browser menu → “Install app” / “Add to Home screen”.</p>}
    </section>
    <section className="panelc"><h3 className="sh" style={{ marginTop: 0 }}>Privacy</h3><p className="note">Photos stay on your device. Only if you sign in, a reduced copy of your projects is saved to your own cloud space. No ads, no watermark.</p>
      <button onClick={onClear}>Remove all saved data from this phone</button></section>
  </div>);
}
