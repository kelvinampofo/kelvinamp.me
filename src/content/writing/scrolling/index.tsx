import ProseList from "../../../components/prose-list/ProseList";

export default function Scrolling() {
  return (
    <>
      <p>
        Field notes on scroll behaviour and scroll-driven code. Recommended read: Cheng Lou’s{" "}
        <a
          href="https://github.com/chenglou/martian-ui/blob/main/docs/Scrolling.md"
          target="_blank"
          rel="noopener noreferrer"
        >
          scrolling
        </a>{" "}
        document.
      </p>

      <ProseList>
        <li>
          on macOS and iOS, rubber-banding creates an elastic overscroll effect that gently
          communicates the end of content without interrupting input
          <ProseList>
            <li>
              it’s primarily an Apple-platform UI affordance, supported by Safari and Firefox for
              both page-level and container scrolling
              <sup>
                <a href="#sn-scroll-physics">1</a>
              </sup>
              <aside
                id="sn-scroll-physics"
                className="sidenote"
                aria-label="Note 1 about scrolling physics support"
              >
                Support varies by platform: iOS browsers all use WebKit and inherit elastic
                overscroll. On macOS, Chrome and Firefox can adopt OS-level scroll physics, but
                overflow containers still behave differently across engines.
              </aside>
            </li>
            <li>Chrome applies elastic bounce to the page, not to scrollable containers</li>
            <li>
              disabling it with <code>overscroll-behavior: none</code> removes boundary feedback
              (generally not recommended)
            </li>
            <li>
              suppressing elastic overscroll removes an important boundary signal, which can make
              interactions that rely on continuous input (such as scrubbing or drag-based controls)
              feel abruptly clipped
            </li>
          </ProseList>
        </li>

        <li>
          scroll affordances often double as input feedback
          <ProseList>
            <li>
              elastic resistance, momentum decay, and boundary feedback are frequently reused by
              users as cues for fine-grained control, even when the interaction is not strictly
              scrolling
            </li>
          </ProseList>
        </li>

        <li>
          scrolling is often handled <em>off the main thread</em>, on the compositor, so it remains
          smooth even under JavaScript work
        </li>

        <li>
          <a
            href="https://developer.mozilla.org/en-US/docs/Web/API/Document/scroll_event"
            target="_blank"
            rel="noopener noreferrer"
          >
            scroll events
          </a>{" "}
          provide no provenance regarding their source
          <ProseList>
            <li>
              a <code>scroll</code> event does not indicate <em>why</em> scrolling occurred
            </li>
            <li>
              user gestures, keyboard input, drag-based auto-scrolling, and programmatic scrolling
              are effectively indistinguishable at the event level
            </li>
          </ProseList>
        </li>

        <li>
          Apple scrolling physics feel like momentum with gentle decay
          <ProseList>
            <li>most attempts to reproduce this behaviour feel noticeably off</li>
          </ProseList>
        </li>

        <li>
          off-main-thread scrolling preserves perceived smoothness but limits the reliability of
          scroll-driven JavaScript effects
          <ProseList>
            <li>this trade-off is a constraint of current browser engines</li>
            <li>
              <s>should</s> prefer native scrolling over scroll-jacked effects
            </li>
          </ProseList>
        </li>
      </ProseList>
    </>
  );
}
