/* Original illustrations, separate from the Works data and interaction controller.
 * All drawings are static and complete at rest. CSS wakes their semantic parts.
 * No external dependencies, random IDs, or image requests for the nine works.
 */
(() => {
  const frame = (color, scene) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" aria-hidden="true" focusable="false"><rect width="160" height="160" fill="${color}"/>${scene}</svg>`;
  const circle = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const shadow = (x=80,y=137,rx=46) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="5" fill="#171b24" opacity=".13"/>`;
  const art = {
    "room-mind": () => frame("#294650", `
      <circle cx="126" cy="25" r="11" fill="#efd6a0"/><circle cx="130" cy="21" r="11" fill="#294650"/>
      <g fill="#eddfc6" opacity=".7">${circle(24,28,1.3,"#eddfc6")}${circle(58,16,1,"#eddfc6")}${circle(141,54,1,"#eddfc6")}</g>
      <path d="M13 76Q20 117 80 146Q140 117 147 76Z" fill="#526c61"/>
      <path d="M34 98L80 146L67 109M104 108L80 146L124 95" fill="#3a5651"/>
      <ellipse cx="80" cy="75" rx="67" ry="32" fill="#a5ba82"/>
      <path d="M27 77Q54 45 92 60T130 81Q108 107 59 92T27 77Z" fill="none" stroke="#e7e2bd" stroke-width="2" stroke-dasharray="3 4"/>
      <g transform="translate(46 70)"><g class="island-left"><circle r="5" fill="#f6d4a2"/><path d="M0 6v11" stroke="#f6d4a2" stroke-width="5" stroke-linecap="round"/></g></g>
      <g transform="translate(112 72)"><g class="island-right"><circle r="5" fill="#efad9b"/><path d="M0 6v11" stroke="#efad9b" stroke-width="5" stroke-linecap="round"/></g></g>
      <path class="island-link" pathLength="1" d="M62 67Q79 46 96 67" fill="none" stroke="#fff5d8" stroke-width="2" stroke-linecap="round"/>
      <g fill="#567a60"><path d="M26 61l7-15 7 15zM118 61l7-16 7 16z"/></g>
    `),
    "a4-life": () => frame("#79977c", `
      ${shadow(82,144,51)}<g transform="rotate(-5 80 80)">
      <rect x="34" y="12" width="90" height="133" rx="2" fill="#d6c8ab"/>
      <rect x="31" y="9" width="90" height="133" rx="2" fill="#fbf4df"/>
      <g stroke="#e3dac2" stroke-width=".7">${[23,37,51,65,79,93,107,121,135].map(y=>`<path d="M38 ${y}H114"/>`).join("")}${[48,62,76,90,104].map(x=>`<path d="M${x} 16V135"/>`).join("")}</g>
      <path class="map-ink" pathLength="1" d="M73 73L48 43L87 28L103 55L73 73L47 100L90 119L104 92L73 73M48 43L47 100M103 55L104 92" stroke="#46674e" fill="none" stroke-width="1.8" stroke-linejoin="round"/>
      <g fill="#46674e">${[[73,73],[48,43],[87,28],[103,55],[47,100],[90,119],[104,92]].map(([x,y])=>circle(x,y,2.5,"#46674e")).join("")}</g>
      </g><g class="map-pen"><path d="M111 111L140 52" stroke="#ce794c" stroke-width="6" stroke-linecap="round"/><path d="M111 111l-4 10 9-8z" fill="#d8bf91"/><path d="M107 121l2-5 3 1z" fill="#30332c"/></g>
    `),
    "word-history": () => frame("#27362f", `
      <path d="M24 130H136" stroke="#77917b" stroke-width="1" opacity=".65"/>
      <ellipse cx="80" cy="129" rx="8" ry="5" fill="#c9a76a" transform="rotate(-20 80 129)"/>
      <g class="word-plant" fill="none" stroke="#f3e8cd" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
      <path pathLength="1" d="M80 129V28M80 87Q45 91 29 56Q62 46 80 87M80 66Q112 73 134 35Q100 29 80 66M80 29Q57 22 63 7Q83 10 80 29"/>
      <path pathLength="1" d="M80 112L55 138L30 148M80 112L106 138L129 148M80 125V150M55 138L51 151M106 138L110 151"/>
      </g><g class="word-nodes" fill="#a6c29a">${circle(80,87,3.6,"#a6c29a")}${circle(80,66,3.1,"#a6c29a")}${circle(80,29,2.8,"#a6c29a")}</g>
      <g fill="#d5cbb2" font-family="Georgia,serif" font-style="italic" font-size="9"><text x="12" y="47">colere</text><text x="101" y="25">cultivate</text></g>
    `),
    "good-things": () => frame("#c9704d", `
      ${shadow(81,137,48)}
      <g transform="rotate(-14 66 81)"><rect x="35" y="33" width="65" height="96" rx="5" fill="#e3bb77"/><path d="M43 41H92V120H43Z" fill="none" stroke="#a96c45" stroke-width="1"/></g>
      <g transform="rotate(5 84 83)"><rect x="51" y="36" width="65" height="96" rx="5" fill="#e8d3ad"/><path d="M59 44H108V124H59Z" fill="none" stroke="#bd8e60" stroke-width="1"/></g>
      <g class="opportunity-card"><g transform="rotate(13 90 76)">
      <rect x="57" y="22" width="65" height="99" rx="5" fill="#f7ecd1" stroke="#a95c40" stroke-width="1"/>
      <rect x="64" y="29" width="51" height="60" rx="2" fill="#395d79"/>
      <path d="M89 36L95 54L113 60L95 66L89 84L83 66L65 60L83 54Z" fill="#efcd78"/>
      <path d="M66 98H106M66 104H94" stroke="#a18e6b" stroke-width="2" stroke-linecap="round"/>
      </g></g>
    `),
    "sense-commons": () => frame("#4867a5", `
      <g fill="none" stroke="#b8cce5" stroke-width="1" opacity=".42"><circle cx="80" cy="80" r="54"/><circle cx="80" cy="80" r="39"/><path d="M12 80H148M80 12V148"/></g>
      <g class="concept-links" fill="none" stroke="#f1e4c7" stroke-width="2" stroke-linecap="round"><path pathLength="1" d="M42 45L80 80L117 44M80 80L119 117M80 80L42 117M42 45L117 44M42 117L119 117"/></g>
      ${[[42,45,"#ebd195","nw"],[117,44,"#e5ad9b","ne"],[42,117,"#bfd7a9","sw"],[119,117,"#dbc9eb","se"]].map(([x,y,c,k])=>`<g transform="translate(${x} ${y})"><g class="concept-${k}"><rect x="-12" y="-12" width="24" height="24" rx="5" fill="${c}"/><path d="M-5 0H5M0-5V5" stroke="#3d5579" stroke-width="1.8" stroke-linecap="round"/></g></g>`).join("")}
      <circle cx="80" cy="80" r="14" fill="#f3ead3"/><circle cx="80" cy="80" r="6" fill="#4867a5"/>
    `),
    "funeral-2063": () => frame("#383f40", `
      <g fill="#e0cba1" opacity=".8">${[[20,25],[137,21],[31,132],[143,120],[74,18]].map(([x,y])=>circle(x,y,1.3,"#e0cba1")).join("")}</g>
      ${shadow(80,127,57)}<g transform="rotate(-7 80 80)">
      <path d="M12 48H148V66Q132 80 148 94V112H12V94Q28 80 12 66Z" fill="#e7d8b5"/>
      <path d="M20 55H140V105H20V95Q32 80 20 65Z" fill="none" stroke="#aa8151" stroke-width="1"/>
      <path d="M111 50V110" stroke="#8c7656" stroke-width="1.3" stroke-dasharray="2 3"/>
      <g fill="#373e3d" font-family="Georgia,serif" text-anchor="middle"><text x="63" y="66" font-size="8" letter-spacing="1.5">ADMIT ONE</text><text x="63" y="92" font-size="27">2063</text><text x="63" y="103" font-size="6" letter-spacing="1">FINAL SCREENING</text></g>
      <g class="ticket-stub"><path d="M113 48H148V66Q132 80 148 94V112H113Z" fill="#e7d8b5"/><path d="M119 59V101M122 59V101M126 59V101M129 59V101M134 59V101" stroke="#766c56" stroke-width="1.5"/><path d="M111 49V111" stroke="#9f8665" stroke-dasharray="2 3"/></g>
      </g>
    `),
    "tree-of-life": () => frame("#b69b54", `
      <rect x="17" y="15" width="126" height="130" rx="63" fill="#d8c48a" stroke="#f1e0b6" stroke-width="1.2"/>
      <g fill="none" stroke="#385943" stroke-linecap="round" stroke-linejoin="round"><path d="M80 115V55" stroke-width="5"/>
      <g class="tree-branches" stroke-width="2.8"><path pathLength="1" d="M80 91L48 65L36 42M48 65L28 73M80 78L111 51L130 43M111 51L116 32M80 63L64 35L67 23M80 65L95 32L93 20"/></g>
      <g class="tree-roots" stroke-width="2.4"><path pathLength="1" d="M80 105L51 125L35 132M80 108L110 127L127 134M80 114V139M51 125L51 139M110 127L108 140"/></g></g>
      <g class="tree-leaves">${[[36,42,9],[28,73,6],[130,43,8],[116,32,8],[64,34,7],[67,23,5],[93,20,6],[95,32,7]].map(([x,y,r],i)=>circle(x,y,r,i%2?"#567b51":"#476b48")).join("")}</g>
    `),
    "physical-base": () => frame("#b98262", `
      ${shadow(80,138,47)}
      <g class="base-home">
        <path d="M35 76L80 32L125 76V118H35Z" fill="#f0d6ac" stroke="#694b3c" stroke-width="2"/>
        <path d="M27 78L80 23L133 78" fill="none" stroke="#713e36" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="46" y="78" width="29" height="24" rx="1" fill="#85a9a1" stroke="#694b3c"/>
        <path d="M60.5 78V102M46 90H75" stroke="#f7e3bd" stroke-width="2"/>
        <rect x="89" y="82" width="23" height="36" fill="#b87950" stroke="#694b3c"/><circle cx="106" cy="101" r="1.8" fill="#e9d7b5"/>
      </g>
      <g class="base-case">
        <rect x="65" y="45" width="30" height="17" rx="4" fill="none" stroke="#6f483a" stroke-width="4"/>
        <rect x="30" y="61" width="100" height="65" rx="8" fill="#e4c294" stroke="#704b39" stroke-width="2"/>
        <path d="M47 62V125M112 62V125" stroke="#9a6848" stroke-width="6"/>
        <path d="M36 69H124V119H36Z" fill="none" stroke="#f0d7b1" stroke-width="1"/>
        <rect x="74" y="65" width="12" height="9" rx="1" fill="#856147"/><circle cx="41" cy="130" r="4" fill="#554940"/><circle cx="119" cy="130" r="4" fill="#554940"/>
      </g>
    `),
    "not-today": () => frame("#8277a5", `
      <g class="battle-top">
        <path d="M16 40L80 16L144 40V114L80 141L16 114Z" fill="#6c8290" stroke="#eee0c8" stroke-width="1.3"/>
        <path d="M16 40L80 68L144 40M80 68V141M16 77L80 104L144 77M48 27L112 54V127M112 27L48 54V127" stroke="#a7bbbd" stroke-width="1" fill="none"/>
        <path d="M28 95L56 83L80 93L114 78L132 85" stroke="#e9c58b" stroke-width="5" fill="none" stroke-linecap="round"/>
        ${[[46,51],[105,52],[108,111]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M-8 0L0-5L8 0V14L0 19L-8 14Z" fill="#d7bf98" stroke="#63576c"/><path d="M-8 0L0 5L8 0M0 5V19" fill="none" stroke="#63576c"/></g>`).join("")}
        <circle cx="55" cy="88" r="4" fill="#e7a383"/><path d="M55 88l12-4" stroke="#ffe6b6" stroke-width="2"/>
      </g>
      <g class="battle-fps">
        <path d="M14 20H146V140H14Z" fill="#605b82"/><path d="M14 20L80 66L146 20V140H14Z" fill="#9b93ba"/>
        <path d="M14 140L80 80L146 140" fill="#536c79"/><path d="M14 20L80 80L14 140M146 20L80 80L146 140" stroke="#ded0bb" stroke-width="1.5" fill="none"/>
        <path d="M58 140L68 108H92L102 140" fill="#343746"/><path d="M76 107V91H84V107" fill="#343746"/>
        <circle cx="80" cy="75" r="10" fill="none" stroke="#f5e3bf" stroke-width="1.5"/><path d="M80 61V68M80 82V89M66 75H73M87 75H94" stroke="#f5e3bf" stroke-width="1.5"/>
      </g>
    `)
  };
  window.WorksArt = Object.freeze(art);
})();
