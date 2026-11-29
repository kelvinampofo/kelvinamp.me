import { Metadata } from "next";

import Heading from "../../components/heading/Heading";
import Page from "../../components/page/Page";
import ProseList from "../../components/prose-list/ProseList";
import Separator from "../../components/separator/Separator";

export const metadata: Metadata = {
  alternates: {
    canonical: "/readme",
  },
  title: "README",
  description: "A guide to how I work and how we can do our best work together.",
};

export default function Readme() {
  return (
    <Page backTo="/">
      <Heading>README</Heading>
      <p className="description">
        This is a guide to how I work and how we can do our best work <em>together</em>.
      </p>

      <Separator />

      <Heading as="h2" className="text-secondary">
        How I work
      </Heading>
      <ProseList>
        <li>
          Communication
          <ProseList>
            <li>
              I prefer public channels for shared context. I work async-first, keep subject lines
              clear, and share quick summaries.
            </li>
          </ProseList>
        </li>
        <li>
          Working hours
          <ProseList>
            <li>
              I keep core hours open for sync and protect deep-work blocks most mornings. My
              calendar is the source of truth.
            </li>
          </ProseList>
        </li>
        <li>
          Feedback
          <ProseList>
            <li>I value feedback that is kind, candid, and actionable.</li>
            <li>Public praise, private critique.</li>
          </ProseList>
        </li>
        <li>
          Assume good intent
          <ProseList>
            <li>
              I assume good intent and work to understand the reasons behind decisions. I ask the
              same courtesy in return.
            </li>
          </ProseList>
        </li>
        <li>
          Working with ADHD
          <ProseList>
            <li>
              I have ADHD. Clear, prioritised asks with scope and deadlines help me deliver. Written
              follow-ups make a difference.
            </li>
            <li>If I’m quiet, I’m in deep focus, and I’ll share an update once I surface.</li>
            <li>
              Rapid, actionable feedback helps me with momentum and avoids spirals of uncertainty.
            </li>
            <li>Gentle nudges are welcome—I’ll return the favour.</li>
          </ProseList>
        </li>
      </ProseList>

      <Heading as="h2" className="text-secondary">
        Design
      </Heading>
      <ProseList>
        <li>
          Collaborate closely
          <ProseList>
            <li>
              I prefer close designer/engineer collaboration. Without it, quality risks staying in
              Figma.
            </li>
            <li>Pair early on flows, states (loading, empty, error), motion, and edge cases.</li>
            <li>
              Document intent and constraints <i>(what must be true)</i>, not just pixels, while
              leaving room for pragmatic implementation.
            </li>
          </ProseList>
        </li>
        <li>
          Design intent
          <ProseList>
            <li>
              Optimistic updates: design for perceived latency, smooth transitions, and recovery.
              Define what’s optimistic vs. confirmed.
            </li>
            <li>
              Shape component APIs: converge on clear props, controlled vs. uncontrolled patterns,
              tokens/variants, etc.
            </li>
          </ProseList>
        </li>
      </ProseList>

      <Heading as="h2" className="text-secondary">
        Engineering
      </Heading>
      <ProseList>
        <li>
          Code reviews
          <ProseList>
            <li>
              I review code for <i>correctness</i>, <i>design</i>, and <i>style</i>.
            </li>
            <li>
              I ask clarifying questions before requesting rework and offer diff-ready suggestions
              where possible.
            </li>
            <li>
              I only block a PR if the code isn’t secure or correct—anything else is a nit-pick (but
              usually a valid one).
            </li>
          </ProseList>
        </li>
        <li>
          Pull requests
          <ProseList>
            <li>
              I prefer small, focused PRs with a crisp summary, context, and screenshots or
              recordings for UI changes.
            </li>
            <li>I keep commits atomic and squash fixups before merge unless history matters.</li>
          </ProseList>
        </li>
      </ProseList>
    </Page>
  );
}
