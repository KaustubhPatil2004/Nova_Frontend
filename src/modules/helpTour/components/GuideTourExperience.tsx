import GuideTourList from './GuideTourList';
import GuideOverlay from './GuideOverlay';

/**
 * The full tour UI (picker dialog + active-tour overlay), bundled together so `GuideTourRoot` can
 * code-split it behind a single lazy import — nothing here ships in the initial bundle.
 */
export default function GuideTourExperience() {
  return (
    <>
      <GuideTourList />
      <GuideOverlay />
    </>
  );
}
