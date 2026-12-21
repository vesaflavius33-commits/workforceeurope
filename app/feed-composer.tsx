"use client";

import { useState } from "react";
import { HOME_UI } from "./home-ui";
import { useLanguage } from "./i18n";
import { JOBS } from "./i18n/jobs";
import { Icon } from "./ui";

export function FeedComposer({ onJob, onPartner, partners }: {
  onJob: () => void;
  onPartner: () => void;
  partners: boolean;
}) {
  const language = useLanguage();
  const copy = HOME_UI[language];
  const jobs = JOBS[language];
  const [expanded, setExpanded] = useState(false);

  function choose(action: () => void) {
    setExpanded(false);
    action();
  }

  return (
    <div className="feed-composer">
      <div className="feed-composer-row">
        <span className="feed-composer-avatar"><Icon name="building" /></span>
        <button type="button" className="feed-composer-trigger" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {copy.publishPrompt}
        </button>
      </div>
      {expanded && (
        <div className="feed-composer-options">
          <p>{copy.publishChoice}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" className="btn btn-company px-3 py-2.5 text-sm" onClick={() => choose(onJob)}>
              + {jobs.publishJob}
            </button>
            {partners && <button type="button" className="btn btn-ghost px-3 py-2.5 text-sm" onClick={() => choose(onPartner)}>
              + {jobs.publishWork}
            </button>}
          </div>
        </div>
      )}
    </div>
  );
}
