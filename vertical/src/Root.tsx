import React from 'react';
import {Composition} from 'remotion';
import {Explainer} from './Explainer';
import {DURATION_SECONDS} from './timing';

export const FPS = 24;

export const Root: React.FC = () => (
  <Composition
    id="TutorialExplainer"
    component={Explainer}
    durationInFrames={Math.round(DURATION_SECONDS * FPS)}
    fps={FPS}
    width={1080}
    height={1920}
  />
);
