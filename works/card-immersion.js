/* Shared-element flight: the source card stays in its original layout slot.
 * The flight is a non-interactive visual duplicate; only the real stage is accessible.
 */
(() => {
  const shell = document.querySelector(".works-shell");
  const stage = document.getElementById("card-stage");
  const detail = document.getElementById("detail-card");
  const close = document.getElementById("card-close");
  let state = "closed", current, source, previousFocus, flight, sequence = 0;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const findSource = id => [...shell.querySelectorAll("[data-work-id]")].find(el => el.dataset.workId === id);
  const inView = rect => rect && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth;
  const cssRect = r => ({left:r.left+"px",top:r.top+"px",width:r.width+"px",height:r.height+"px"});
  const clearFlight = () => { if (flight) { flight.remove(); flight = null; } };
  function stripClone(node) {
    node.removeAttribute("id");
    node.removeAttribute("tabindex");
    node.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"));
    return node;
  }
  function animateFlight(front, from, to, reverse) {
    clearFlight();
    const frame = document.createElement("div");
    frame.className = "card-flight";
    frame.setAttribute("aria-hidden","true");
    frame.inert = true;
    Object.assign(frame.style, cssRect(from));
    const rotor = document.createElement("div");
    rotor.className = "card-flight-rotor";
    const frontFace = document.createElement("div");
    frontFace.className = "flight-face flight-front";
    const copy = stripClone(front.cloneNode(true));
    copy.classList.remove("is-awake","play-motion","is-source");
    frontFace.append(copy);
    const backFace = document.createElement("div");
    backFace.className = "flight-face flight-back";
    backFace.append(stripClone(detail.cloneNode(true)));
    rotor.append(frontFace, backFace);
    frame.append(rotor);
    document.body.append(frame);
    flight = frame;
    const duration = reverse ? 500 : 640;
    const ease = "cubic-bezier(.22,.72,.22,1)";
    const move = frame.animate([cssRect(from), cssRect(to)], {duration,easing:ease,fill:"both"});
    const turn = rotor.animate(
      reverse ? [{transform:"rotateY(180deg)"},{transform:"rotateY(180deg)",offset:.18},{transform:"rotateY(0deg)"}]
              : [{transform:"rotateY(0deg)"},{transform:"rotateY(0deg)",offset:.16},{transform:"rotateY(180deg)"}],
      {duration,easing:ease,fill:"both"}
    );
    return Promise.allSettled([move.finished,turn.finished]);
  }
  function setSource(node) {
    if (source) source.classList.remove("is-source");
    source = node;
    if (source) source.classList.add("is-source");
  }
  function sound(kind, user) {
    if (user && window.WorksSound?.prepare()) window.WorksSound.play(kind,reduced());
  }
  function open({id,render,user=false}) {
    if (current===id && (state==="open" || state==="opening")) return;
    const token = ++sequence;
    clearFlight();
    const wasClosed = state==="closed";
    const node = findSource(id);
    if (wasClosed) previousFocus = document.activeElement === document.body && user && node ? node : document.activeElement;
    document.body.classList.remove("immersion-returning");
    const origin = wasClosed && node ? node.getBoundingClientRect() : null;
    const useFlight = user && !reduced() && inView(origin) && typeof detail.animate==="function";
    current = id;
    state = "opening";
    stage.dataset.state = state;
    stage.hidden = false;
    stage.inert = false;
    stage.removeAttribute("aria-hidden");
    stage.scrollTop = 0;
    detail.replaceChildren(render());
    detail.dataset.workId = id;
    document.body.classList.add("immersion-open");
    close.focus({preventScroll:true});
    shell.inert = true;
    shell.setAttribute("aria-hidden","true");
    setSource(node);
    // Establish layout before measuring. The article remains accessible during the flight.
    const destination = detail.getBoundingClientRect();
    sound("open",user);
    if (!useFlight) {
      stage.classList.remove("is-flying");
      stage.dataset.state = state = "open";
      return;
    }
    stage.classList.add("is-flying");
    animateFlight(node,origin,destination,false).then(()=>{
      if (token!==sequence) return;
      clearFlight();
      stage.classList.remove("is-flying");
      stage.dataset.state = state = "open";
    });
  }
  function closeStage({user=false}={}) {
    if (state==="closed" || state==="closing") return;
    const token = ++sequence;
    clearFlight();
    state = "closing";
    stage.dataset.state = state;
    document.body.classList.add("immersion-returning");
    const target = source?.getBoundingClientRect();
    stage.scrollTop = 0;
    const origin = detail.getBoundingClientRect();
    const useFlight = user && !reduced() && inView(target) && inView(origin) && typeof detail.animate==="function";
    sound("close",user);
    const finish = () => {
      if (token!==sequence) return;
      clearFlight();
      stage.classList.remove("is-flying");
      stage.hidden = true;
      stage.inert = true;
      stage.setAttribute("aria-hidden","true");
      stage.dataset.state = state = "closed";
      detail.replaceChildren();
      delete detail.dataset.workId;
      document.body.classList.remove("immersion-open","immersion-returning");
      shell.inert = false;
      shell.removeAttribute("aria-hidden");
      setSource(null);
      current = null;
      if (previousFocus?.isConnected && previousFocus!==document.body) previousFocus.focus({preventScroll:true});
      else shell.querySelector("[aria-pressed='true']")?.focus({preventScroll:true});
      previousFocus = null;
    };
    if (!useFlight) { finish(); return; }
    stage.classList.add("is-flying");
    animateFlight(source,origin,target,true).then(finish);
  }
  window.CardImmersion = Object.freeze({open,close:closeStage,isOpen:()=>state!=="closed"});
})();
